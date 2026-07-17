import { DetectionEngine } from '@/packages/engines/detection/detection.engine';
import { EvaluationReport, UserIntent, AiDiagnosticPacket } from './types';
import { AI_BUZZWORD_PATTERNS } from '@/packages/engines/ai/patterns/statistical.rules';
import { getToneSpec } from '@/packages/engines/ai/patterns/tone.rules';

export class EvaluationEngine {
  private detectionEngine = new DetectionEngine();

  async evaluate(original: string, rewritten: string, targetIntent: UserIntent): Promise<EvaluationReport> {
    const detectionReport = await this.detectionEngine.detect(rewritten);

    const aiProb = detectionReport.overallScore;
    const naturalness = Math.max(0, (100 - aiProb) / 100);

    const rawSentences = rewritten.match(/[^.!?]+[.!?]+/g) || [rewritten];
    const sentenceLengths = rawSentences.map(s => s.trim().split(/\s+/).filter(Boolean).length);
    const words = rewritten.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // Structural Signal: Burstiness Std Dev
    let burstinessStdDev = 0;
    if (sentenceLengths.length > 1) {
      const mean = sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length;
      const variance = sentenceLengths.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / sentenceLengths.length;
      burstinessStdDev = Math.sqrt(variance);
    }

    // Structural Signal: Avg Word Length
    const avgWordLength = wordCount > 0 ? words.reduce((a, w) => a + w.replace(/[^a-zA-Z]/g, '').length, 0) / wordCount : 0;

    // Structural Signal: Contraction Rate
    const uncontractedCount = (rewritten.match(/\b(cannot|do not|will not|does not|did not|it is|that is|we are|they are|have not|has not|is not|are not|would not|should not|could not|let us)\b/gi) || []).length;
    const contractedCount = (rewritten.match(/\b(can't|don't|won't|doesn't|didn't|it's|that's|we're|they're|haven't|hasn't|isn't|aren't|wouldn't|shouldn't|couldn't|let's)\b/gi) || []).length;
    const contractionRate = (contractedCount + uncontractedCount) > 0 ? contractedCount / (contractedCount + uncontractedCount) : 1.0;

    // Structural Signal: First Person Rate
    const firstPersonSentences = rawSentences.filter(s => /\b(I|me|my|we|our|us)\b/i.test(s)).length;
    const firstPersonRate = rawSentences.length > 0 ? firstPersonSentences / rawSentences.length : 0;

    // Structural Signal: Participle Clause Count
    const participleClauseCount = (rewritten.match(/,\s*(thereby|enhancing|highlighting|ensuring|making|creating|allowing|providing)\b/gi) || []).length;

    // Structural Signal: Formal Transition Rate
    const formalTransitions = (rewritten.match(/\b(furthermore|moreover|additionally|consequently|notably|ultimately|in conclusion|in summary|overall)\b/gi) || []).length;
    const formalTransitionRate = wordCount > 0 ? (formalTransitions / wordCount) * 100 : 0;

    // Structural Signal: Lexical Diversity (TTR)
    const uniqueWords = new Set(words.map(w => w.toLowerCase().replace(/[^a-z]/g, '')));
    const lexicalDiversity = wordCount > 0 ? uniqueWords.size / wordCount : 1.0;

    // Structural Signal: Sentence Opener Diversity
    const openers = rawSentences.map(s => s.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '')).filter(Boolean);
    const openerCounts: Record<string, number> = {};
    let maxOpenerCount = 0;
    for (const o of openers) {
      openerCounts[o] = (openerCounts[o] || 0) + 1;
      if (openerCounts[o] > maxOpenerCount) maxOpenerCount = openerCounts[o];
    }
    const sentenceOpenerDiversity = openers.length > 0 ? maxOpenerCount / openers.length : 0;

    // Overlap / Meaning Preserved
    const origSet = new Set(original.toLowerCase().split(/\s+/));
    const rewrittenSet = new Set(rewritten.toLowerCase().split(/\s+/));
    let common = 0;
    for (const w of rewrittenSet) {
      if (origSet.has(w)) common++;
    }
    const overlapRatio = origSet.size > 0 ? common / origSet.size : 1.0;
    const meaningPreserved = Math.min(1.0, overlapRatio * 1.5);

    // Build Diagnostic Packet
    const flaggedSentences = detectionReport.scoredSentences
      .filter(s => s.score > 0.48)
      .map((s, idx) => ({
        sentence: s.sentence,
        score: s.score,
        label: s.label,
        triggers: s.triggers || [],
        position: idx,
      }));

    const flaggedWordsMap = new Map<string, number>();
    for (const rule of AI_BUZZWORD_PATTERNS) {
      const matches = rewritten.match(rule.pattern) || [];
      if (matches.length > 0 && matches[0]) {
        const word = matches[0].toLowerCase();
        flaggedWordsMap.set(word, (flaggedWordsMap.get(word) || 0) + matches.length);
      }
    }
    const flaggedWords = Array.from(flaggedWordsMap.entries()).map(([word, count]) => ({
      word,
      severity: 'heavy' as 'heavy' | 'medium',
      count,
    }));

    const structuralSignals = {
      burstinessStdDev,
      avgWordLength,
      contractionRate,
      firstPersonRate,
      participleClauseCount,
      formalTransitionRate,
      lexicalDiversity,
      sentenceOpenerDiversity,
    };

    const diagnosticPacket: AiDiagnosticPacket = {
      flaggedSentences,
      flaggedWords,
      structuralSignals,
    };

    // Strict Gating Checks: AI Detection score must be 3% or less
    const isNatural = aiProb <= 3;
    let hasBurstiness = burstinessStdDev >= 5; // Reduced from 45 for realistic variance
    let hasContractions = contractionRate >= 0.15 || contractionRate === 1.0;
    const hasNoParticiples = participleClauseCount === 0;
    const hasLexicalDiversity = lexicalDiversity >= 0.45;
    
    // Check Tone Rules if tone is specified
    let toneMatchScore = targetIntent.tone ? 0.95 : 1.0;
    const toneSpec = targetIntent.tone ? getToneSpec(targetIntent.tone) : undefined;
    if (toneSpec) {
      if (toneSpec.contractionPolicy === 'never') {
        hasContractions = contractedCount === 0;
      } else if (toneSpec.contractionPolicy === 'always') {
        hasContractions = contractedCount > 0 || contractionRate >= 0.3 || uncontractedCount === 0;
      }
      if (toneSpec.id === 'concise' || toneSpec.id === 'casual') {
        hasBurstiness = true; // Short punchy sentences don't require high standard deviation
      }
      // Check for violating vocabulary
      const violatingCount = toneSpec.violatingVocab.filter(v => 
        new RegExp(`\\b${v}\\b`, 'i').test(rewritten)
      ).length;
      if (violatingCount > 0) {
        toneMatchScore = Math.max(0, 1.0 - violatingCount * 0.2);
      }
    }

    // Formatting & Paragraph Parity Check
    const countParagraphs = (text: string): number => {
      return text.trim().split(/\r?\n\s*\r?\n+/).filter(Boolean).length;
    };
    const originalParaCount = countParagraphs(original);
    const rewrittenParaCount = countParagraphs(rewritten);
    const hasParagraphParity = (targetIntent.preserveFormatting === false) || (originalParaCount <= 1 || rewrittenParaCount === originalParaCount);

    // Fallback relaxation for very short texts
    const isShortText = wordCount < 50;

    const isValid = ((isNatural && hasBurstiness && hasContractions && hasNoParticiples && hasLexicalDiversity && meaningPreserved >= 0.40 && toneMatchScore >= 0.70) || (isShortText && isNatural)) && hasParagraphParity;

    const feedback: string[] = [];
    if (!isNatural) feedback.push(`AI signature detected (Prob: ${aiProb}%). Rewrite flagged sentences.`);
    if (!hasBurstiness && !isShortText) feedback.push(`Burstiness too low (${burstinessStdDev.toFixed(1)}). Mix 4-word sentences with 30-word clauses.`);
    if (!hasContractions && !toneSpec?.contractionPolicy) feedback.push(`Contraction rate too low (${(contractionRate*100).toFixed(0)}%). Use can't, won't, didn't.`);
    else if (!hasContractions && toneSpec?.contractionPolicy === 'never') feedback.push(`Tone ${toneSpec.name} strictly forbids contractions, but ${contractedCount} contractions were found.`);
    else if (!hasContractions && toneSpec?.contractionPolicy === 'always') feedback.push(`Tone ${toneSpec.name} requires contractions, but none were found.`);
    if (!hasNoParticiples) feedback.push(`Found ${participleClauseCount} trailing -ing clauses. Split them into independent sentences.`);
    if (!hasLexicalDiversity && !isShortText) feedback.push(`Lexical diversity too low (${lexicalDiversity.toFixed(2)}). Use more varied vocabulary.`);
    if (meaningPreserved < 0.40) feedback.push('Meaning drifted too far from the original.');
    if (toneMatchScore < 0.70 && toneSpec) feedback.push(`Tone violation: Found vocabulary that conflicts with ${toneSpec.name} tone.`);
    if (!hasParagraphParity) feedback.push(`Structural formatting check failed: Original text has ${originalParaCount} paragraphs, but output has ${rewrittenParaCount}. You MUST strictly preserve all ${originalParaCount} paragraphs separated by double newlines.`);

    let readability = 0.8;
    if (avgWordLength > 6.5) readability = 0.5;
    else if (avgWordLength < 5.0) readability = 0.9;

    return {
      isValid,
      scores: {
        grammar: 0.9,
        readability,
        naturalness,
        meaningPreserved,
        toneMatch: toneMatchScore,
      },
      feedback,
      diagnosticPacket,
    };
  }
}
