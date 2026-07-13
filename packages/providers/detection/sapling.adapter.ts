import { IDetectionProvider, DetectionReport } from '@/packages/core/contracts/provider.interface';

export class SaplingAdapter implements IDetectionProvider {
  private apiKey: string | undefined;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.SAPLING_API_KEY;
  }

  async detect(text: string): Promise<DetectionReport> {
    try {
      if (!this.apiKey) {
        return { overallScore: -1, scoredSentences: [], usedSapling: false };
      }

      const response = await fetch('https://api.sapling.ai/api/v1/aidetect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: this.apiKey,
          text: text.substring(0, 5000),
        }),
      });

      if (!response.ok) {
        throw new Error(`Sapling API responded with status ${response.status}`);
      }

      const data = await response.json();
      const overall = data.score !== undefined ? Math.round(data.score * 100) : -1;
      
      const scoredSentences = (data.sentence_scores || []).map((s: any) => ({
        sentence: s.sentence,
        score: s.score,
        label: s.score > 0.8 ? 'ai' : s.score > 0.5 ? 'mixed' : 'human',
      }));

      return {
        overallScore: overall,
        scoredSentences,
        usedSapling: true,
      };
    } catch (err) {
      console.error('Sapling detection failed, falling back to local scoring:', err);
      return { overallScore: -1, scoredSentences: [], usedSapling: false };
    }
  }
}
