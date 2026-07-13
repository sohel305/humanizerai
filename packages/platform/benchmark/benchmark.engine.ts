import { ExecutionEngine } from '@/packages/orchestrator/execution.engine';
import { CostOptimizer } from '@/packages/orchestrator/cost.optimizer';
import { EvaluationEngine } from '@/packages/orchestrator/evaluation.engine';

export interface BenchmarkResult {
  modelId: string;
  provider: 'nvidia' | 'gemini';
  workflowId: string;
  latencyMs: number;
  tokenUsage: { input: number; output: number };
  costUsd: number;
  qualityScore: number;
  evaluationPass: boolean;
  timestamp: string;
  error?: string;
}

export class ModelBenchmarkEngine {
  private static history: BenchmarkResult[] = [];
  private static executionEngine = new ExecutionEngine();
  private static costOptimizer = new CostOptimizer();
  private static evaluationEngine = new EvaluationEngine();

  private static readonly CANDIDATE_MODELS: Array<{ modelId: string; provider: 'nvidia' | 'gemini' }> = [
    { modelId: 'deepseek-ai/deepseek-v3', provider: 'nvidia' },
    { modelId: 'meta/llama-3.3-70b-instruct', provider: 'nvidia' },
    { modelId: 'gemini-2.0-flash', provider: 'gemini' },
  ];

  static async runBenchmark(
    workflowId: string,
    testText: string,
    systemPrompt: string,
    userPromptTemplate: string
  ): Promise<BenchmarkResult[]> {
    console.log(`[ModelBenchmarkEngine] Starting benchmark run across ${this.CANDIDATE_MODELS.length} candidate models for workflow '${workflowId}'...`);
    const results: BenchmarkResult[] = [];

    const userPrompt = userPromptTemplate.replace('{{text}}', testText);
    const inputTokens = this.costOptimizer.estimateTokens(userPrompt);

    for (const candidate of this.CANDIDATE_MODELS) {
      const start = Date.now();
      try {
        const output = await this.executionEngine.execute(
          {
            modelId: candidate.modelId,
            provider: candidate.provider,
            estimatedCost: 0.0005,
            latencyTier: 'medium',
          },
          systemPrompt,
          userPrompt
        );

        const latencyMs = Date.now() - start;
        const outputTokens = this.costOptimizer.estimateTokens(output);
        const costUsd = this.costOptimizer.estimateCost(candidate.modelId, inputTokens, outputTokens);

        const evalReport = await this.evaluationEngine.evaluate(testText, output, {
          mode: workflowId,
          language: 'English',
          readingLevel: 'medium',
          preserveFormatting: true,
          isDocument: false,
          confidence: 0.95,
        });

        const result: BenchmarkResult = {
          modelId: candidate.modelId,
          provider: candidate.provider,
          workflowId,
          latencyMs,
          tokenUsage: { input: inputTokens, output: outputTokens },
          costUsd,
          qualityScore: Math.round(evalReport.scores.naturalness * 100),
          evaluationPass: evalReport.isValid,
          timestamp: new Date().toISOString(),
        };

        results.push(result);
        this.history.push(result);
      } catch (err: any) {
        const result: BenchmarkResult = {
          modelId: candidate.modelId,
          provider: candidate.provider,
          workflowId,
          latencyMs: Date.now() - start,
          tokenUsage: { input: inputTokens, output: 0 },
          costUsd: 0,
          qualityScore: 0,
          evaluationPass: false,
          timestamp: new Date().toISOString(),
          error: err.message,
        };
        results.push(result);
        this.history.push(result);
      }
    }

    console.log(`[ModelBenchmarkEngine] Benchmark completed for '${workflowId}'.`);
    return results;
  }

  static getBestModelForWorkflow(workflowId: string): { modelId: string; provider: 'nvidia' | 'gemini' } | undefined {
    const workflowResults = this.history.filter(r => r.workflowId === workflowId && r.evaluationPass && !r.error);
    if (workflowResults.length === 0) return undefined;

    // Rank by composite score: (qualityScore * 2) / (latencyMs/1000 + costUsd * 100)
    workflowResults.sort((a, b) => {
      const scoreA = (a.qualityScore * 2) / (Math.max(1, a.latencyMs / 1000) + a.costUsd * 100);
      const scoreB = (b.qualityScore * 2) / (Math.max(1, b.latencyMs / 1000) + b.costUsd * 100);
      return scoreB - scoreA;
    });

    return {
      modelId: workflowResults[0].modelId,
      provider: workflowResults[0].provider,
    };
  }

  static getHistory(workflowId?: string): BenchmarkResult[] {
    if (workflowId) {
      return this.history.filter(r => r.workflowId === workflowId);
    }
    return this.history;
  }
}
