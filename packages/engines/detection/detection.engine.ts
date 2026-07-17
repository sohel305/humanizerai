import { DetectionReport, DetectionResult } from '@/packages/core/contracts/provider.interface';
import { SaplingAdapter } from '@/packages/providers/detection/sapling.adapter';
import * as zlib from 'zlib';

export class DetectionEngine {
  private saplingAdapter = new SaplingAdapter();

  private readonly AI_VOCAB_HEAVY = [
    'delve', 'tapestry', 'vibrant', 'pivotal', 'testament', 'paramount',
    'commendable', 'meticulous', 'groundbreaking', 'innovative', 'intricate',
    'comprehensive', 'multifaceted', 'nuanced', 'fosters', 'fostering',
    'realm', 'leverage', 'leveraging', 'underscore', 'underscores',
    'noteworthy', 'seamlessly', 'robust', 'streamline', 'streamlining',
    'revolutionize', 'holistic', 'synergy', 'bespoke', 'elevate', 'elevating',
    'trailblazing', 'trailblazer', 'pioneering', 'acclaimed', 'redefining',
    'indelible', 'enduring legacy', 'lasting legacy', 'evolving landscape',
    'focal point', 'deeply rooted', 'transformative', 'trajectory',
    'crucial for the survival', 'plays a role in the ecosystem',
  ];

  private readonly AI_VOCAB_MEDIUM = [
    'furthermore', 'moreover', 'consequently', 'therefore', 'thus', 'hence',
    'notably', 'significantly', 'essentially', 'ultimately', 'fundamentally',
    'it is worth noting', 'it should be noted', 'it is important to',
    'plays a crucial role', 'plays a vital role', 'plays a key role',
    'a wide range of', 'a wide variety of', 'a myriad of',
    'in the realm of', 'in the field of', 'across various',
    'setting the stage', 'shaping the', 'marking a pivotal',
    'represents a significant', 'reflects broader', 'contributing to the broader',
    'stands as a testament', 'serves as a reminder', 'is a testament',
    'is a reminder', 'key turning point',
  ];

  private readonly NEGATIVE_PARALLELISM_PATTERNS = [
    /\bnot just .{3,60}, but (?:also )?/i,
    /\bnot .{3,40}, but (?:rather )?/i,
    /\b.{3,40} rather than .{3,40}/i,
    /\bboth .{3,40} and .{3,40}/i,
  ];

  private readonly PROMOTIONAL_PATTERNS = [
    /\b(revolutionary|ground-?breaking|cutting-?edge|state-of-the-art|world-class|best-in-class|unprecedented|unparalleled)\b/i,
    /\b(titan of industry|industry leader|visionary|thought leader|luminary)\b/i,
    /\b(reshap(es?|ing)|redefin(es?|ing)|transform(ed|ing|s) the (way|world|industry|landscape))\b/i,
    /\b(driving (?:innovation|change|progress)|at the forefront of|leading the (way|charge))\b/i,
  ];

  private readonly SENTENCE_OPENER_PATTERN = /^(Furthermore|Moreover|Additionally|Consequently|Notably|Significantly|Ultimately|However|Nevertheless|In conclusion|In summary|Overall|In essence|As a result|That said|With that said|It is worth noting|It should be noted),?\s/i;

  private readonly RULE_OF_THREE_PATTERN = /\b\w[\w\s]{2,20},\s*\w[\w\s]{2,20},\s*(?:and|or)\s+\w[\w\s]{2,20}/gi;

  private readonly HUMAN_CONTRACTIONS = /\b(I'm|I've|I'd|I'll|we're|we've|we'd|don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|you're|you've|you'd|it's|that's|there's|here's|let's|they're|they've|they'd)\b/gi;
  private readonly HUMAN_FIRST_PERSON = /\b(I|me|my|we|our|us)\b/g;
  private readonly HUMAN_COLLOQUIAL = /\b(kinda|sorta|gotta|gonna|wanna|yeah|nope|ok|okay|btw|lol|tbh|fr|ngl|lowkey|highkey|vibe|vibes|thing is|honestly|literally|basically)\b/gi;

  async detect(text: string): Promise<DetectionReport> {
    const saplingReport = await this.saplingAdapter.detect(text);
    const rawSentences = text.match(/[^.!?]+[.!?]+/g) || [text];
    const docBonus = this.documentLevelBonus(text);

    const localScoredSentences: DetectionResult[] = rawSentences.slice(0, 150).map(s => {
      const base = this.scoreSentence(s);
      const adjusted = Math.min(base.score + docBonus, 1.0);
      return {
        sentence: s,
        score: adjusted,
        label: adjusted > 0.72 ? 'ai' : adjusted > 0.48 ? 'mixed' : 'human',
        triggers: base.triggers,
      };
    });

    const rawOverall = localScoredSentences.reduce((a, s) => a + s.score, 0) / Math.max(1, localScoredSentences.length);
    const entropyScore = this.calculateCompressionEntropy(text);
    // Blend: 70% sentence lexical score, 30% document compression entropy (Zippy style)
    const localOverallScore = Math.round((rawOverall * 0.7 + entropyScore * 0.3) * 100);

    if (saplingReport.usedSapling) {
      const blendedSentences: DetectionResult[] = localScoredSentences.map(localS => {
        const saplingS = saplingReport.scoredSentences.find(
          s => s.sentence.trim().toLowerCase().includes(localS.sentence.trim().toLowerCase()) ||
               localS.sentence.trim().toLowerCase().includes(s.sentence.trim().toLowerCase())
        );
        const saplingScore = saplingS ? saplingS.score : 0.0;
        const blendedScore = Math.max(localS.score, saplingScore);
        return {
          sentence: localS.sentence,
          score: blendedScore,
          label: blendedScore > 0.72 ? 'ai' : blendedScore > 0.48 ? 'mixed' : 'human',
          triggers: localS.triggers || [],
        };
      });

      const blendedOverallScore = Math.max(saplingReport.overallScore, localOverallScore);

      return {
        overallScore: blendedOverallScore,
        scoredSentences: blendedSentences,
        usedSapling: true,
      };
    }

    return {
      overallScore: localOverallScore,
      scoredSentences: localScoredSentences,
      usedSapling: false,
    };
  }

  detectLocalOnly(sentences: string[]): DetectionResult[] {
    return sentences.map(s => {
      const score = this.scoreSentenceLocally(s);
      return {
        sentence: s,
        score,
        label: score > 0.7 ? 'ai' : score > 0.45 ? 'mixed' : 'human',
      };
    });
  }

  private scoreSentence(sentence: string): { score: number, triggers: string[] } {
    let score = 0.3;
    const lower = sentence.toLowerCase();
    const words = sentence.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const triggers: string[] = [];

    if (wordCount < 3) return { score: 0.2, triggers };

    let heavyHits = 0;
    for (const term of this.AI_VOCAB_HEAVY) {
      if (lower.includes(term)) {
        heavyHits++;
        triggers.push(term);
      }
    }
    score += Math.min(heavyHits * 0.12, 0.35);

    let mediumHits = 0;
    for (const term of this.AI_VOCAB_MEDIUM) {
      if (lower.includes(term)) {
        mediumHits++;
        triggers.push(term);
      }
    }
    score += Math.min(mediumHits * 0.07, 0.2);

    if (this.SENTENCE_OPENER_PATTERN.test(sentence.trim())) {
      score += 0.12;
      triggers.push('formal-opener');
    }

    for (const pattern of this.NEGATIVE_PARALLELISM_PATTERNS) {
      if (pattern.test(sentence)) {
        score += 0.1;
        triggers.push('negative-parallelism');
        break;
      }
    }

    for (const pattern of this.PROMOTIONAL_PATTERNS) {
      if (pattern.test(sentence)) {
        score += 0.1;
        triggers.push('promotional-language');
        break;
      }
    }

    const avgWordLen = words.reduce((a, w) => a + w.replace(/[^a-zA-Z]/g, '').length, 0) / wordCount;
    if (avgWordLen > 6.5) score += 0.1;
    else if (avgWordLen > 5.5) score += 0.05;

    if (wordCount > 40) score += 0.1;
    else if (wordCount > 28) score += 0.05;

    const threeMatches = sentence.match(this.RULE_OF_THREE_PATTERN);
    if (threeMatches && threeMatches.length >= 1) {
      score += 0.05;
      triggers.push('rule-of-three');
    }

    const contractionCount = (sentence.match(this.HUMAN_CONTRACTIONS) || []).length;
    const firstPersonCount = (sentence.match(this.HUMAN_FIRST_PERSON) || []).length;
    const colloquialCount = (sentence.match(this.HUMAN_COLLOQUIAL) || []).length;

    score -= contractionCount * 0.1;
    score -= firstPersonCount * 0.05;
    score -= colloquialCount * 0.12;

    const emDashCount = (sentence.match(/—/g) || []).length;
    score += emDashCount * 0.08;

    return { score: Math.min(Math.max(score, 0.0), 1.0), triggers };
  }

  private scoreSentenceLocally(sentence: string): number {
    const words = sentence.trim().split(/\s+/);
    if (words.length < 3) return 0.2;

    const hasAiBuzzwords = /\b(delve|tapestry|testament|beacon|paramount|crucial|pivotal|intricate|foster|enhance|leverage|underscore|landscape|realm|symphony|interplay|multifaceted|holistic|robust|seamless|poised|meticulously|spearhead|utilize)\b/i.test(sentence);

    const hasFormalTransitions = /\b(furthermore|moreover|consequently|therefore|thus|hence|notably|significantly|in conclusion|to summarize|first and foremost|in today's fast-paced world|in an era of|it is important to note|it is worth noting|it goes without saying)\b/i.test(sentence);

    const hasIngEnding = /,\s*(thereby\s+)?(enhancing|highlighting|reflecting|underscoring|fostering|ensuring|demanding|showcasing|symbolizing)\b/i.test(sentence);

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

  private documentLevelBonus(text: string): number {
    let bonus = 0;
    const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

    const emDashCount = (text.match(/—/g) || []).length;
    const emDashPer100 = (emDashCount / wordCount) * 100;
    if (emDashPer100 > 1.5) bonus += 0.05;

    const totalContractions = (text.match(this.HUMAN_CONTRACTIONS) || []).length;
    const totalFirstPerson = (text.match(this.HUMAN_FIRST_PERSON) || []).length;
    if (totalContractions === 0 && totalFirstPerson === 0) bonus += 0.05;

    const transitions = (text.match(/\b(furthermore|moreover|additionally|consequently|notably|ultimately|in conclusion|in summary|overall)\b/gi) || []).length;
    const transitionPer100 = (transitions / wordCount) * 100;
    if (transitionPer100 > 1) bonus += 0.05;
    if (transitionPer100 > 2) bonus += 0.05;

    return Math.min(bonus, 0.15);
  }

  private calculateCompressionEntropy(text: string): number {
    if (!text || text.length < 50) return 0.5;
    try {
      const buffer = Buffer.from(text, 'utf-8');
      const compressed = zlib.deflateSync(buffer);
      const ratio = compressed.length / buffer.length;

      // Zippy inspired compression ratios:
      // High AI text matches low complexity / low entropy, compressing extremely well (ratio < 0.48)
      // High Human text has higher entropy and vocabulary variety, compressing poorly (ratio > 0.62)
      if (ratio < 0.48) return 0.95;
      if (ratio > 0.62) return 0.10;

      const scale = (0.62 - ratio) / (0.62 - 0.48);
      return 0.10 + scale * (0.95 - 0.10);
    } catch {
      return 0.5;
    }
  }
}
