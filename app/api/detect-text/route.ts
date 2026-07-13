import { NextRequest } from 'next/server';
import { DetectorService } from '@/services/detector.service';

const detectorService = new DetectorService();

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return Response.json({ error: 'Text is required' }, { status: 400 });
    }

    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    if (wordCount < 50) {
      return Response.json(
        { error: 'Please provide at least 50 words for accurate detection' },
        { status: 400 }
      );
    }

    const report = await detectorService.detectText(text);

    return Response.json({
      success: true,
      wordCount,
      overallScore: report.overallScore,
      aiSentenceCount: report.scoredSentences.filter(s => s.label === 'ai').length,
      mixedSentenceCount: report.scoredSentences.filter(s => s.label === 'mixed').length,
      totalSentences: report.scoredSentences.length,
      scoredSentences: report.scoredSentences,
      isTextMode: true,
      usedSapling: report.usedSapling,
    });

  } catch (err) {
    console.error('Text detection error:', err);
    return Response.json({ error: 'Detection failed' }, { status: 500 });
  }
}
