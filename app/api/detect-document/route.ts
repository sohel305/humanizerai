import { NextRequest, NextResponse } from 'next/server';
import { countWords, countSentences } from '@/lib/doc-pricing';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
);

// Trained on https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing
function scoreSentenceLocally(sentence: string): number {
  const words = sentence.trim().split(/\s+/);
  if (words.length < 3) return 0.2;

  // 1. Wikipedia AI Buzzwords & overblown vocabulary
  const hasAiBuzzwords = /\b(delve|tapestry|testament|beacon|paramount|crucial|pivotal|intricate|foster|enhance|leverage|underscore|landscape|realm|symphony|interplay|multifaceted|holistic|robust|seamless|poised|meticulously|spearhead|utilize)\b/i.test(sentence);

  // 2. Wikipedia Robotic transitions & formal sentence starters
  const hasFormalTransitions = /\b(furthermore|moreover|consequently|therefore|thus|hence|notably|significantly|in conclusion|to summarize|first and foremost|in today's fast-paced world|in an era of|it is important to note|it is worth noting|it goes without saying)\b/i.test(sentence);

  // 3. Wikipedia Superficial "-ing" / participle endings at comma boundaries
  const hasIngEnding = /,\s*(thereby\s+)?(enhancing|highlighting|reflecting|underscoring|fostering|ensuring|demanding|showcasing|symbolizing)\b/i.test(sentence);

  // 4. Lack of natural contractions / formal stiffness
  const hasStiffGrammar = /\b(cannot|do not|it is|that is|does not|will not)\b/i.test(sentence);

  const avgWordLength = words.reduce((a, w) => a + w.length, 0) / words.length;
  const hasFirstPerson = /\b(I|me|my|we|our)\b/i.test(sentence);

  let score = 0.25;
  if (hasAiBuzzwords) score += 0.35;
  if (hasFormalTransitions) score += 0.35;
  if (hasIngEnding) score += 0.30;
  if (hasStiffGrammar) score += 0.15;
  if (avgWordLength > 5.5) score += 0.15;
  if (!hasFirstPerson && words.length > 15) score += 0.10;

  return Math.min(Math.max(score, 0.05), 0.98);
}

async function detectWithSapling(text: string): Promise<{
  overall: number;
  sentences: Array<{ sentence: string; score: number }>;
}> {
  try {
    const SAPLING_KEY = process.env.SAPLING_API_KEY;
    if (!SAPLING_KEY) throw new Error('No Sapling key');

    const response = await fetch('https://api.sapling.ai/api/v1/aidetect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: SAPLING_KEY,
        text: text.substring(0, 5000), // Sapling free tier limit
      }),
    });

    if (!response.ok) throw new Error('Sapling API error');

    const data = await response.json();
    return {
      overall: data.score || 0.5,
      sentences: (data.sentence_scores || []).map((s: any) => ({
        sentence: s.sentence,
        score: s.score,
      })),
    };
  } catch (err) {
    console.error('Sapling fallback to local scoring:', err);
    return { overall: -1, sentences: [] };
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only PDF, DOCX, and TXT files are supported' },
        { status: 400 }
      );
    }

    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 4MB.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    let text = '';

    if (file.type === 'application/pdf') {
      const pdfParseModule = await import('pdf-parse');
      const pdfParse: any = (pdfParseModule as any).default || pdfParseModule;
      const parsed = await pdfParse(buffer);
      text = parsed.text;
    } else if (file.type.includes('wordprocessingml')) {
      const mammothModule = await import('mammoth');
      const mammoth: any = (mammothModule as any).default || mammothModule;
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      text = buffer.toString('utf-8');
    }

    text = text.replace(/\s+/g, ' ').trim();

    if (text.length < 100) {
      return NextResponse.json(
        { error: 'Document too short or could not extract text' },
        { status: 400 }
      );
    }

    const wordCount = countWords(text);

    // Run detection
    const saplingResult = await detectWithSapling(text);

    let sentences = countSentences(text);
    let scoredSentences: Array<{ sentence: string; score: number; label: string }>;

    if (saplingResult.overall >= 0 && saplingResult.sentences.length > 0) {
      // Use Sapling sentence scores
      scoredSentences = saplingResult.sentences.map(s => ({
        sentence: s.sentence,
        score: s.score,
        label: s.score > 0.8 ? 'ai' : s.score > 0.5 ? 'mixed' : 'human',
      }));
    } else {
      // Fallback to local scoring
      scoredSentences = sentences.slice(0, 100).map(s => {
        const score = scoreSentenceLocally(s);
        return {
          sentence: s,
          score,
          label: score > 0.7 ? 'ai' : score > 0.45 ? 'mixed' : 'human',
        };
      });
    }

    // Calculate overall score
    const overallScore = saplingResult.overall >= 0
      ? Math.round(saplingResult.overall * 100)
      : Math.round(
          scoredSentences.reduce((a, s) => a + s.score, 0) /
          Math.max(1, scoredSentences.length) * 100
        );

    const aiSentenceCount = scoredSentences.filter(s => s.label === 'ai').length;
    const mixedSentenceCount = scoredSentences.filter(s => s.label === 'mixed').length;

    // Store detection record
    let orderId = 'local_' + Date.now();
    try {
      const { data: order } = await supabase
        .from('document_orders')
        .insert({
          file_name: file.name,
          word_count: wordCount,
          ai_score: overallScore,
          status: 'detected',
          payment_status: 'unpaid',
        })
        .select()
        .single();
      if (order?.id) orderId = order.id;
    } catch (dbErr) {
      console.warn('Supabase document_orders insert fallback:', dbErr);
    }

    return NextResponse.json({
      success: true,
      orderId,
      wordCount,
      overallScore,
      aiSentenceCount,
      mixedSentenceCount,
      totalSentences: scoredSentences.length,
      scoredSentences,
      fileName: file.name,
      fileType: file.type,
      fullText: text,
    });

  } catch (err: any) {
    console.error('Detection error:', err);
    return NextResponse.json(
      { error: 'Failed to process document' },
      { status: 500 }
    );
  }
}
