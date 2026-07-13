export class CostOptimizer {
  private static readonly COST_MATRIX: Record<string, { input: number; output: number }> = {
    'deepseek-ai/deepseek-v3': { input: 0.14, output: 0.28 },
    'meta/llama-3.3-70b-instruct': { input: 0.07, output: 0.07 },
    'gemini-2.0-flash': { input: 0.075, output: 0.30 },
  };

  estimateTokens(text: string): number {
    const words = text.trim().split(/\s+/).filter(Boolean).length;
    return Math.ceil(words * 1.35);
  }

  estimateCost(modelId: string, inputTokens: number, outputTokens: number): number {
    const rates = CostOptimizer.COST_MATRIX[modelId] || { input: 0.1, output: 0.2 };
    const inputCost = (inputTokens / 1_000_000) * rates.input;
    const outputCost = (outputTokens / 1_000_000) * rates.output;
    return inputCost + outputCost;
  }
}
