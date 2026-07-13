import { NextRequest, NextResponse } from 'next/server';
import { DetectionEngine } from '@/packages/engines/detection/detection.engine';
import { createClient } from '@supabase/supabase-js';

const detectionEngine = new DetectionEngine();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder'
);

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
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

    const { DocumentEngine } = await import('@/packages/engines/document/document.engine');
    const docEngine = new DocumentEngine();
    const text = await docEngine.parse(buffer, file.type);

    if (text.length < 100) {
      return NextResponse.json(
        { error: 'Document too short or could not extract text' },
        { status: 400 }
      );
    }

    const wordCount = countWords(text);

    const report = await detectionEngine.detect(text);

    const aiSentenceCount = report.scoredSentences.filter(s => s.label === 'ai').length;
    const mixedSentenceCount = report.scoredSentences.filter(s => s.label === 'mixed').length;

    let orderId = 'local_' + Date.now();
    try {
      const { data: order } = await supabase
        .from('document_orders')
        .insert({
          file_name: file.name,
          word_count: wordCount,
          ai_score: report.overallScore,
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
      overallScore: report.overallScore,
      aiSentenceCount,
      mixedSentenceCount,
      totalSentences: report.scoredSentences.length,
      scoredSentences: report.scoredSentences,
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
