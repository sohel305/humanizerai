import { DetectionEngine } from '@/packages/engines/detection/detection.engine';
import { EvaluationReport, UserIntent } from './types';

export class EvaluationEngine {
  private detectionEngine = new DetectionEngine();

  async evaluate(original: string, rewritten: string, targetIntent: UserIntent): Promise<EvaluationReport> {
    const detectionReport = await this.detectionEngine.detect(rewritten);

    const aiProb = detectionReport.overallScore;
    const naturalness = Math.max(0, (100 - aiProb) / 100);

    const words = rewritten.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    let readability = 0.8;
    if (wordCount > 0) {
      const avgLength = words.reduce((a, w) => a + w.length, 0) / wordCount;
      if (avgLength > 6.5) {
        readability = 0.5;
      } else if (avgLength < 5.0) {
        readability = 0.9;
      }
    }

    const origSet = new Set(original.toLowerCase().split(/\s+/));
    const rewrittenSet = new Set(rewritten.toLowerCase().split(/\s+/));
    let common = 0;
    for (const w of rewrittenSet) {
      if (origSet.has(w)) {
        common++;
      }
    }
    const overlapRatio = origSet.size > 0 ? common / origSet.size : 1.0;
    const meaningPreserved = Math.min(1.0, overlapRatio * 1.5);

    const grammar = 0.9;
    const toneMatch = targetIntent.tone ? 0.95 : 1.0;

    const isValid = naturalness >= 0.97 && meaningPreserved >= 0.40;

    const feedback: string[] = [];
    if (naturalness < 0.97) {
      feedback.push('AI signature detected above 3% threshold. You MUST dramatically increase sentence length burstiness (mix 4-word punchy sentences with 30-word clauses), inject natural hedging, and eliminate all predictable phrasing to reach < 3% AI probability.');
    }
    if (meaningPreserved < 0.40) {
      feedback.push('Meaning might have drifted too far from the original.');
    }

    return {
      isValid,
      scores: {
        grammar,
        readability,
        naturalness,
        meaningPreserved,
        toneMatch,
      },
      feedback,
    };
  }
}
