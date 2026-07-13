import { UserIntent } from './types';

export class IntentEngine {
  async classify(text: string, options?: { mode?: string; tone?: string; language?: string }): Promise<UserIntent> {
    const rawMode = options?.mode || 'humanize';
    const rawTone = options?.tone;
    const lang = options?.language || 'English';

    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    let readingLevel: 'easy' | 'medium' | 'academic' = 'medium';
    
    if (wordCount > 0) {
      const avgLength = words.reduce((sum, w) => sum + w.length, 0) / wordCount;
      if (avgLength > 6.2) {
        readingLevel = 'academic';
      } else if (avgLength < 4.8) {
        readingLevel = 'easy';
      }
    }

    const hasParagraphs = text.includes('\n');
    const isDocument = text.length > 3000 || hasParagraphs;

    return {
      mode: rawMode,
      tone: rawTone,
      language: lang,
      readingLevel,
      preserveFormatting: true,
      isDocument,
      confidence: 0.95,
    };
  }
}
