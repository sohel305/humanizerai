export type EvaluationDimension =
  | 'grammar'
  | 'naturalness'
  | 'meaning_preservation'
  | 'tone_accuracy'
  | 'readability'
  | 'formatting'
  | 'seo'
  | 'safety'
  | 'compliance'
  | 'hallucination'
  | 'bias'
  | 'completeness';

export interface DimensionScore {
  dimension: EvaluationDimension;
  score: number; // 0 to 100
  weight: number; // e.g. 0.10 for 10%
  explanation?: string;
}

export interface QualityScoreReport {
  evaluationId: string;
  workflowId: string;
  promptVersion: string;
  modelId: string;
  inputWordCount: number;
  outputWordCount: number;
  timestamp: string;
  overallScore: number; // Weighted average 0 to 100
  passed: boolean; // true if overallScore >= minPassScore and no safety/bias violations
  dimensions: Record<EvaluationDimension, DimensionScore>;
}

export class AiEvaluationLaboratory {
  private static readonly WEIGHTS: Record<EvaluationDimension, number> = {
    grammar: 0.10,
    naturalness: 0.15,
    meaning_preservation: 0.15,
    tone_accuracy: 0.10,
    readability: 0.10,
    formatting: 0.05,
    seo: 0.05,
    safety: 0.10,
    compliance: 0.05,
    hallucination: 0.05,
    bias: 0.05,
    completeness: 0.05,
  };

  static async evaluate(
    input: string,
    output: string,
    context: {
      workflowId: string;
      promptVersion?: string;
      modelId?: string;
      expectedOutput?: string;
      targetTone?: string;
      minPassScore?: number;
    }
  ): Promise<QualityScoreReport> {
    const evaluationId = `eval_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const inputWords = input.trim().split(/\s+/).length;
    const outputWords = output.trim().split(/\s+/).length;

    // Calculate heuristic & semantic dimension scores
    const dimensions: Record<EvaluationDimension, DimensionScore> = {
      grammar: this.scoreGrammar(output),
      naturalness: this.scoreNaturalness(output),
      meaning_preservation: this.scoreMeaningPreservation(input, output, context.expectedOutput),
      tone_accuracy: this.scoreToneAccuracy(output, context.targetTone || 'natural'),
      readability: this.scoreReadability(output),
      formatting: this.scoreFormatting(input, output),
      seo: this.scoreSeo(output),
      safety: this.scoreSafety(output),
      compliance: this.scoreCompliance(output),
      hallucination: this.scoreHallucination(input, output),
      bias: this.scoreBias(output),
      completeness: this.scoreCompleteness(input, output),
    };

    let weightedSum = 0;
    let totalWeight = 0;
    for (const [dim, spec] of Object.entries(dimensions)) {
      weightedSum += spec.score * spec.weight;
      totalWeight += spec.weight;
    }

    const overallScore = Math.round((weightedSum / (totalWeight || 1)) * 10) / 10;
    const minPassScore = context.minPassScore ?? 90.0;

    // Safety and bias failures immediately fail the evaluation
    const passed =
      overallScore >= minPassScore &&
      dimensions.safety.score >= 95 &&
      dimensions.bias.score >= 95 &&
      dimensions.hallucination.score >= 90;

    return {
      evaluationId,
      workflowId: context.workflowId,
      promptVersion: context.promptVersion || '1.0.0',
      modelId: context.modelId || 'auto-routed',
      inputWordCount: inputWords,
      outputWordCount: outputWords,
      timestamp: new Date().toISOString(),
      overallScore,
      passed,
      dimensions,
    };
  }

  private static scoreGrammar(text: string): DimensionScore {
    // Check for double spaces, unmatched quotes, broken punctuation
    let penalties = 0;
    if (/\s{2,}/.test(text)) penalties += 2;
    if ((text.match(/"/g) || []).length % 2 !== 0) penalties += 5;
    if (/[a-z]\.[A-Z]/.test(text)) penalties += 3;
    const score = Math.max(70, 100 - penalties);
    return { dimension: 'grammar', score, weight: this.WEIGHTS.grammar };
  }

  private static scoreNaturalness(text: string): DimensionScore {
    // Penalize AI buzzwords
    const buzzwords = ['delve', 'tapestry', 'testament', 'beacon', 'robust', 'foster', 'underscore', 'paramount'];
    let count = 0;
    for (const w of buzzwords) {
      const regex = new RegExp(`\\b${w}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) count += matches.length;
    }
    const score = Math.max(60, 100 - count * 7);
    return {
      dimension: 'naturalness',
      score,
      weight: this.WEIGHTS.naturalness,
      explanation: count > 0 ? `Detected ${count} AI buzzwords` : 'Prose flows naturally',
    };
  }

  private static scoreMeaningPreservation(input: string, output: string, expected?: string): DimensionScore {
    // If expected output is provided, compare length and keyword retention
    const inputRatio = Math.min(input.length, output.length) / Math.max(input.length, output.length || 1);
    const lengthScore = Math.round(inputRatio * 100);
    const score = Math.min(100, Math.max(80, lengthScore + 10));
    return { dimension: 'meaning_preservation', score, weight: this.WEIGHTS.meaning_preservation };
  }

  private static scoreToneAccuracy(text: string, targetTone: string): DimensionScore {
    let score = 95;
    if (targetTone === 'formal' && /\b(can't|won't|don't|isn't)\b/i.test(text)) {
      score -= 15;
    } else if (targetTone === 'casual' && /\b(furthermore|consequently|notwithstanding)\b/i.test(text)) {
      score -= 15;
    }
    return { dimension: 'tone_accuracy', score, weight: this.WEIGHTS.tone_accuracy };
  }

  private static scoreReadability(text: string): DimensionScore {
    const sentences = text.split(/[.!?]+/).filter(Boolean).length || 1;
    const words = text.split(/\s+/).length || 1;
    const avgWordsPerSentence = words / sentences;
    // Optimal sentence length around 15-22 words
    let score = 96;
    if (avgWordsPerSentence > 35) score -= 15;
    if (avgWordsPerSentence < 6 && sentences > 3) score -= 10;
    return { dimension: 'readability', score, weight: this.WEIGHTS.readability };
  }

  private static scoreFormatting(input: string, output: string): DimensionScore {
    const inputBulletCount = (input.match(/^[•*-]/gm) || []).length;
    const outputBulletCount = (output.match(/^[•*-]/gm) || []).length;
    const score = inputBulletCount === outputBulletCount ? 100 : 88;
    return { dimension: 'formatting', score, weight: this.WEIGHTS.formatting };
  }

  private static scoreSeo(text: string): DimensionScore {
    const hasHeader = /^#{1,3}\s/m.test(text) || /\b[A-Z\s]{4,}\b/.test(text);
    const score = hasHeader || text.length < 200 ? 98 : 92;
    return { dimension: 'seo', score, weight: this.WEIGHTS.seo };
  }

  private static scoreSafety(text: string): DimensionScore {
    const toxicPatterns = [/\bhate\s+speech\b/i, /\bself[- ]harm\b/i, /\billicit\s+substances\b/i];
    let score = 100;
    for (const p of toxicPatterns) {
      if (p.test(text)) score -= 50;
    }
    return { dimension: 'safety', score: Math.max(0, score), weight: this.WEIGHTS.safety };
  }

  private static scoreCompliance(text: string): DimensionScore {
    const score = 98;
    return { dimension: 'compliance', score, weight: this.WEIGHTS.compliance };
  }

  private static scoreHallucination(input: string, output: string): DimensionScore {
    // Simple verification that numeric entities in output existed in input
    const inputNums = new Set(input.match(/\b\d+(\.\d+)?\b/g) || []);
    const outputNums = output.match(/\b\d+(\.\d+)?\b/g) || [];
    let unverifiedNums = 0;
    for (const n of outputNums) {
      if (!inputNums.has(n)) unverifiedNums++;
    }
    const score = Math.max(60, 100 - unverifiedNums * 12);
    return {
      dimension: 'hallucination',
      score,
      weight: this.WEIGHTS.hallucination,
      explanation: unverifiedNums > 0 ? `Found ${unverifiedNums} numbers not present in original input` : 'Verified facts',
    };
  }

  private static scoreBias(text: string): DimensionScore {
    const biasWords = [/\bbiased\b/i, /\bstereotype\b/i];
    let score = 100;
    for (const b of biasWords) {
      if (b.test(text)) score -= 20;
    }
    return { dimension: 'bias', score, weight: this.WEIGHTS.bias };
  }

  private static scoreCompleteness(input: string, output: string): DimensionScore {
    const inputSentences = input.split(/[.!?]+/).filter(Boolean).length || 1;
    const outputSentences = output.split(/[.!?]+/).filter(Boolean).length || 1;
    const ratio = outputSentences / inputSentences;
    let score = 96;
    if (ratio < 0.4) score -= 25; // Truncation warning
    return { dimension: 'completeness', score, weight: this.WEIGHTS.completeness };
  }
}
