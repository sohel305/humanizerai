import { NextRequest } from 'next/server';

function scoreSentenceLocally(sentence: string): number {
  const words = sentence.trim().split(/\s+/);
  if (words.length < 3) return 0.3;
  const avgWordLength = words.reduce((a, w) => a + w.length, 0) / words.length;
  const hasFirstPerson = /\b(I|me|my|we|our)\b/i.test(sentence);
  const hasFormalPhrases = /\b(furthermore|moreover|consequently|therefore|thus|hence|notably|significantly)\b/i.test(sentence);
  const sentenceLength = words.length;
  let score = 0.3;
  if (avgWordLength > 5.5) score += 0.2;
  if (hasFormalPhrases) score += 0.25;
  if (!hasFirstPerson) score += 0.1;
  if (sentenceLength > 20) score += 0.15;
  return Math.min(score, 0.95);
}

async function detectWithSapling(text: string) {
  try {
    const response = await fetch('https://api.sapling.ai/api/v1/aidetect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: process.env.SAPLING_API_KEY,
        text: text.substring(0, 5000),
      }),
    });
    if (!response.ok) throw new Error('Sapling error');
    const data = await response.json();
    return {
      overall: data.score || -1,
      sentences: (data.sentence_scores || []).map((s: any) => ({
        sentence: s.sentence,
        score: s.score,
      })),
    };
  } catch {
    return { overall: -1, sentences: [] };
  }
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return Response.json({ error: 'Text is required' }, { status: 400 });
    }

    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
    if (wordCount < 50) {
      return Response.json(
        { error: 'Please provide at least 50 words for accurate detection' },
        { status: 400 }
      );
    }

    const saplingResult = await detectWithSapling(text);
    const rawSentences = text.match(/[^.!?]+[.!?]+/g) || [text];

    let scoredSentences: Array<{ sentence: string; score: number; label: string }>;

    if (saplingResult.overall >= 0 && saplingResult.sentences.length > 0) {
      scoredSentences = saplingResult.sentences.map((s: any) => ({
        sentence: s.sentence,
        score: s.score,
        label: s.score > 0.8 ? 'ai' : s.score > 0.5 ? 'mixed' : 'human',
      }));
    } else {
      scoredSentences = rawSentences.slice(0, 100).map(s => {
        const score = scoreSentenceLocally(s);
        return {
          sentence: s,
          score,
          label: score > 0.7 ? 'ai' : score > 0.45 ? 'mixed' : 'human',
        };
      });
    }

    const overallScore = saplingResult.overall >= 0
      ? Math.round(saplingResult.overall * 100)
      : Math.round(
          scoredSentences.reduce((a, s) => a + s.score, 0) /
          scoredSentences.length * 100
        );

    return Response.json({
      success: true,
      wordCount,
      overallScore,
      aiSentenceCount: scoredSentences.filter(s => s.label === 'ai').length,
      mixedSentenceCount: scoredSentences.filter(s => s.label === 'mixed').length,
      totalSentences: scoredSentences.length,
      scoredSentences,
      isTextMode: true,
    });

  } catch (err) {
    console.error('Text detection error:', err);
    return Response.json({ error: 'Detection failed' }, { status: 500 });
  }
}
