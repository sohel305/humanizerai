import { UserPreferences } from './types';

export class UserMemoryEngine {
  private static memoryCache: Map<string, UserPreferences> = new Map();

  async load(userId: string): Promise<UserPreferences> {
    const cached = UserMemoryEngine.memoryCache.get(userId);
    if (cached) {
      return cached;
    }

    return {
      sentenceLengthPreference: 'varied',
      vocabularyLevel: 'medium',
    };
  }

  async learn(userId: string, text: string): Promise<void> {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    if (wordCount < 10) {
      return;
    }

    const avgLength = words.reduce((a, w) => a + w.length, 0) / wordCount;
    let vocabularyLevel = 'medium';
    if (avgLength > 6.0) {
      vocabularyLevel = 'academic';
    } else if (avgLength < 4.8) {
      vocabularyLevel = 'casual';
    }

    const currentPref = await this.load(userId);
    const updatedPref: UserPreferences = {
      ...currentPref,
      vocabularyLevel,
      writingStyle: `Average word length derived: ${avgLength.toFixed(1)} chars.`,
    };

    UserMemoryEngine.memoryCache.set(userId, updatedPref);
    console.log(`MemoryEngine: Learned writing profile for user ${userId}`);
  }
}
