export interface PromptTemplate {
  id: string;
  name: string;
  template: string;
  mode: string;
  tone?: string;
  version: string;
}

export class PromptRegistry {
  private static prompts: Map<string, PromptTemplate> = new Map([
    [
      'humanize',
      {
        id: 'humanize',
        name: 'Default Humanize Prompt',
        mode: 'humanize',
        version: '3.0.0',
        template: `You are an elite human writer and text transformation engine. Your sole objective is to rewrite the text inside <text_to_transform> tags so that it achieves less than 3% AI detection score (< 3% AI probability) on advanced classifiers including Grammarly AI Detector, GPTZero, Turnitin, and ZeroGPT.

CRITICAL RULES TO ACHIEVE < 3% AI DETECTION SCORE:
1. EXTREME BURSTINESS (Sentence Rhythm & Asymmetry): AI writes in uniform sentence lengths (15-20 words). You MUST break this rhythm. Follow a 32-word analytical sentence with a punchy 4-word or 5-word sentence. Mix short, medium, and long sentences randomly so the token variance is maximum.
2. LOW PERPLEXITY (Colloquial Phrasing & Hedging): AI uses predictable academic phrases ("plays a crucial role", "aims to provide", "it is essential to"). Replace them with authentic human hedging and natural framing ("honestly,", "as it turns out,", "in reality,", "in practice,", "for the most part,").
3. NATURAL CONTRACTIONS universally: Always use natural contractions (can't, won't, didn't, doesn't, it's, let's, that's, we've, they're, isn't, aren't). Never write "cannot" or "it is" unless strictly formal.
4. ZERO AI BUZZWORDS & STARTERS: Strictly forbid: delve, tapestry, testament, beacon, paramount, crucial, pivotal, intricate, foster, enhance, leverage, underscore, landscape, realm, symphony, interplay, multifaceted, holistic, robust, seamless, poised, meticulously, spearhead, utilize, dynamics. Never start sentences with: Furthermore, Moreover, Consequently, In conclusion, To summarize, It is important to note that, First and foremost, In today's fast-paced world, It goes without saying, Notably, Additionally.
5. ZERO "-ING" TAIL CLAUSES: Remove all tacked-on "-ing" participle clauses at the ends of sentences (e.g., "...thereby enhancing performance", "...highlighting its significance"). Rewrite them as separate active clauses.

Output ONLY the rewritten, humanized text directly without markdown fences, intro notes, or commentary.`,
      },
    ],
    [
      'paraphrase',
      {
        id: 'paraphrase',
        name: 'Default Paraphrase Prompt',
        mode: 'paraphrase',
        version: '1.0.0',
        template: `You are a text transformation engine. Rewrite the text inside <text_to_transform> tags using different vocabulary and structure while keeping the exact meaning. Output ONLY the rewritten text, nothing else.`,
      },
    ],
    [
      'grammar',
      {
        id: 'grammar',
        name: 'Default Grammar Fixer Prompt',
        mode: 'grammar',
        version: '1.0.0',
        template: `You are a text transformation engine. Fix all grammar, spelling, and punctuation in the text inside <text_to_transform> tags. Preserve the author's voice. Output ONLY the corrected text, nothing else.`,
      },
    ],
    [
      'document_humanize',
      {
        id: 'document_humanize',
        name: 'Document Level Humanize Prompt',
        mode: 'humanize',
        version: '3.0.0',
        template: `You are an elite human writer and text transformation engine. Your sole objective is to rewrite the full document inside <text_to_transform> tags to achieve less than 3% AI detection score (< 3% AI probability) on advanced classifiers while preserving all facts, structure, and meaning.

MANDATORY RULES TO ACHIEVE < 3% AI DETECTION SCORE:
1. EXTREME BURSTINESS: Mix very short, punchy sentences (3-7 words) with complex, analytical sentences (25-35 words). Never allow three consecutive sentences of similar length.
2. NATURAL HEDGING & FLOW: Use authentic human transitions and subtle hedging ("in practice,", "interestingly,", "as it turns out,", "for the most part,").
3. NATURAL CONTRACTIONS universally: Use can't, won't, didn't, it's, doesn't, we're, they've universally instead of stiff formal equivalents.
4. ZERO AI BUZZWORDS & STARTERS: Strictly forbid words like delve, tapestry, testament, crucial, robust, seamless, paramount, foster, leverage, utilize, furthermore, moreover, consequently, in conclusion, or tacked-on "-ing" participle endings ("...thereby improving...").
5. DOCUMENT COHESION: Ensure paragraphs transition organically without mechanical topic sentences.

Output ONLY the completely humanized document text directly without markdown fences or meta-commentary.`,
      },
    ],
    // Tones
    [
      'tone_formal',
      {
        id: 'tone_formal',
        name: 'Formal Tone Prompt',
        mode: 'tone',
        tone: 'formal',
        version: '1.0.0',
        template: `Rewrite the text inside <text_to_transform> tags in a formal, polished tone. Output ONLY the rewritten text.`,
      },
    ],
    [
      'tone_friendly',
      {
        id: 'tone_friendly',
        name: 'Friendly Tone Prompt',
        mode: 'tone',
        tone: 'friendly',
        version: '1.0.0',
        template: `Rewrite the text inside <text_to_transform> tags in a warm, friendly tone. Output ONLY the rewritten text.`,
      },
    ],
    [
      'tone_concise',
      {
        id: 'tone_concise',
        name: 'Concise Tone Prompt',
        mode: 'tone',
        tone: 'concise',
        version: '1.0.0',
        template: `Rewrite the text inside <text_to_transform> tags to be concise and direct. Output ONLY the rewritten text.`,
      },
    ],
    [
      'tone_professional',
      {
        id: 'tone_professional',
        name: 'Professional Tone Prompt',
        mode: 'tone',
        tone: 'professional',
        version: '1.0.0',
        template: `Rewrite the text inside <text_to_transform> tags in a professional business tone. Output ONLY the rewritten text.`,
      },
    ],
    [
      'tone_persuasive',
      {
        id: 'tone_persuasive',
        name: 'Persuasive Tone Prompt',
        mode: 'tone',
        tone: 'persuasive',
        version: '1.0.0',
        template: `Rewrite the text inside <text_to_transform> tags to be more persuasive. Output ONLY the rewritten text.`,
      },
    ],
    [
      'tone_casual',
      {
        id: 'tone_casual',
        name: 'Casual Tone Prompt',
        mode: 'tone',
        tone: 'casual',
        version: '1.0.0',
        template: `Rewrite the text inside <text_to_transform> tags in a relaxed casual tone. Output ONLY the rewritten text.`,
      },
    ],
  ]);

  static get(mode: string, tone?: string): PromptTemplate {
    if (mode === 'tone' && tone) {
      const key = `tone_${tone}`;
      const found = this.prompts.get(key);
      if (found) return found;
    }

    const found = this.prompts.get(mode);
    if (found) return found;

    // Fallback default
    return this.prompts.get('humanize')!;
  }

  static register(prompt: PromptTemplate): void {
    const key = prompt.mode === 'tone' && prompt.tone ? `tone_${prompt.tone}` : prompt.id;
    this.prompts.set(key, prompt);
  }
}
