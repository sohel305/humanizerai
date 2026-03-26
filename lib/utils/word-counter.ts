/**
 * Count words, characters, and sentences in text
 */
export function countWords(text: string): number {
  if (!text || text.trim().length === 0) return 0;
  return text.trim().split(/\s+/).length;
}

export function countCharacters(text: string): number {
  return text.length;
}

export function countCharactersWithoutSpaces(text: string): number {
  return text.replace(/\s+/g, '').length;
}

export function countSentences(text: string): number {
  if (!text) return 0;
  const sentences = text.match(/[.!?]+/g);
  return sentences ? sentences.length : 0;
}

export interface TextStats {
  words: number;
  characters: number;
  charactersWithoutSpaces: number;
  sentences: number;
  readingTimeMinutes: number;
  paragraphs: number;
}

export function getTextStats(text: string): TextStats {
  const words = countWords(text);
  const readingTimeMinutes = Math.ceil(words / 200); // Average reading speed: 200 words per minute

  return {
    words,
    characters: countCharacters(text),
    charactersWithoutSpaces: countCharactersWithoutSpaces(text),
    sentences: countSentences(text),
    readingTimeMinutes,
    paragraphs: text.split(/\n\n+/).filter(p => p.trim().length > 0).length,
  };
}

/**
 * Check if user has exceeded their tier's word limit for the month
 */
export function hasExceededLimit(
  wordsUsed: number,
  wordLimit: number,
  additionalWords: number
): boolean {
  return wordsUsed + additionalWords > wordLimit;
}

/**
 * Get remaining words for the month
 */
export function getRemainingWords(
  wordsUsed: number,
  wordLimit: number
): number {
  const remaining = wordLimit - wordsUsed;
  return remaining > 0 ? remaining : 0;
}

/**
 * Get tier limits based on subscription
 */
export const TIER_LIMITS = {
  free: 900,
  pro: 45000,
  business: 450000,
  enterprise: Infinity,
} as const;

export function getTierLimit(tier: 'free' | 'pro' | 'business' | 'enterprise'): number {
  return TIER_LIMITS[tier];
}
