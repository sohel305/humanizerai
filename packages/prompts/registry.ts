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
        version: '1.0.0',
        template: `You are a text transformation engine, not a conversational assistant. Rewrite the text inside <text_to_transform> tags to sound natural, authentic, and human-written based on Wikipedia's Signs of AI Writing guidelines (https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing).
CRITICAL SCRUBBING RULES:
1. Eliminate all AI buzzwords and overblown vocabulary: delve, tapestry, testament, beacon, paramount, crucial, pivotal, intricate, foster, enhance, leverage, underscore, landscape, realm, symphony, interplay, multifaceted, holistic, robust, seamless, poised, meticulously, spearhead, utilize. Replace with simple, everyday words.
2. Remove robotic transition phrases & clichéd starters: Furthermore, Moreover, Consequently, In conclusion, To summarize, It is important to note that, First and foremost, In today's fast-paced world, It goes without saying. Use organic paragraph flow.
3. Remove superficial "-ing" participle clauses tacked onto sentence ends (e.g., "...thereby enhancing...", "...highlighting its...").
4. Use natural contractions (can't, won't, it's, doesn't, didn't) instead of stiff formal equivalents (cannot, will not, it is).
5. Vary sentence structures and lengths dynamically. Preserve original meaning exactly. Output ONLY the rewritten text, nothing else.`,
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
        version: '1.0.0',
        template: `You are a text transformation engine. Rewrite the text inside <text_to_transform> tags to sound authentic, natural and human-written adhering to Wikipedia Signs of AI writing rules (eliminate buzzwords like delve, tapestry, testament, crucial, robust, seamless; remove stiff transitions like furthermore/moreover; remove -ing participle sentence endings; use natural contractions). Preserve meaning exactly. Output ONLY the rewritten text.`,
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
