import { GoldenDatasetManager } from '../datasets/golden.dataset';
import { AiEvaluationLaboratory } from '../eval-lab/eval.lab';
import { EnterpriseEventBus } from '@/packages/infrastructure/event-bus/event.bus';

export interface ProviderBenchmarkScore {
  providerId: string;
  modelId: string;
  averageQualityScore: number;
  averageLatencyMs: number;
  costPerMillionTokensUsd: number;
  failureRatePercent: number;
  instructionFollowingScore: number;
  overallRankingScore: number; // Formula combining quality, latency, and cost
}

export interface BenchmarkMatrixReport {
  benchmarkId: string;
  timestamp: string;
  workloadCategory: string;
  providerScores: ProviderBenchmarkScore[];
  recommendedModelId: string;
  routingUpdateReason: string;
}

export class ModelBenchmarkingLab {
  private static benchmarkHistory: Map<string, BenchmarkMatrixReport> = new Map();

  static async runStandardMatrix(
    workloadCategory = 'humanize',
    datasetVersion = 'v1.0.0',
    simulateInference?: (modelId: string, input: string) => Promise<{ output: string; latencyMs: number; failed?: boolean }>
  ): Promise<BenchmarkMatrixReport> {
    const benchmarkId = `bmk_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const dataset = GoldenDatasetManager.getDataset(datasetVersion);
    const cases = dataset ? dataset.cases.filter(c => c.category === workloadCategory || workloadCategory === 'all') : [];
    const testCases = cases.length > 0 ? cases : (dataset ? dataset.cases : []);

    const modelsToTest = [
      { providerId: 'deepseek-ai', modelId: 'DeepSeek-V3', costUsd: 0.5 },
      { providerId: 'google', modelId: 'gemini-2.0-flash', costUsd: 0.1 },
      { providerId: 'meta-llama', modelId: 'Llama-3.3-70B-Instruct-Turbo', costUsd: 1.2 },
      { providerId: 'qwen', modelId: 'Qwen-2.5-72B-Instruct', costUsd: 0.7 },
    ];

    const providerScores: ProviderBenchmarkScore[] = [];

    for (const m of modelsToTest) {
      let totalQuality = 0;
      let totalLatency = 0;
      let failures = 0;
      let totalInstructionScore = 0;

      for (const c of testCases) {
        let output = c.expectedOutput;
        let latency = 250;
        let failed = false;

        if (simulateInference) {
          const res = await simulateInference(m.modelId, c.input);
          output = res.output;
          latency = res.latencyMs;
          failed = Boolean(res.failed);
        } else {
          // Deterministic simulated variance for standardized testing
          if (m.modelId.includes('gemini')) {
            latency = 180;
          } else if (m.modelId.includes('DeepSeek')) {
            latency = 310;
          } else {
            latency = 420;
          }
        }

        if (failed) {
          failures++;
          continue;
        }

        const evalRes = await AiEvaluationLaboratory.evaluate(c.input, output, {
          workflowId: workloadCategory,
          modelId: m.modelId,
          expectedOutput: c.expectedOutput,
        });

        totalQuality += evalRes.overallScore;
        totalLatency += latency;
        totalInstructionScore += evalRes.dimensions.meaning_preservation.score;
      }

      const count = Math.max(1, testCases.length - failures);
      const avgQuality = Math.round((totalQuality / count) * 10) / 10;
      const avgLatency = Math.round(totalLatency / count);
      const failureRate = Math.round((failures / Math.max(1, testCases.length)) * 100);
      const avgInstruction = Math.round((totalInstructionScore / count) * 10) / 10;

      // Ranking formula: Quality (70%) - CostPenalty (15%) - LatencyPenalty (15%)
      const costPenalty = Math.min(15, (m.costUsd / 1.5) * 15);
      const latencyPenalty = Math.min(15, (avgLatency / 1000) * 15);
      const overallRanking = Math.round((avgQuality * 0.7 + (15 - costPenalty) + (15 - latencyPenalty)) * 10) / 10;

      providerScores.push({
        providerId: m.providerId,
        modelId: m.modelId,
        averageQualityScore: avgQuality,
        averageLatencyMs: avgLatency,
        costPerMillionTokensUsd: m.costUsd,
        failureRatePercent: failureRate,
        instructionFollowingScore: avgInstruction,
        overallRankingScore: overallRanking,
      });
    }

    // Sort by overall ranking descending
    providerScores.sort((a, b) => b.overallRankingScore - a.overallRankingScore);
    const winner = providerScores[0];

    const report: BenchmarkMatrixReport = {
      benchmarkId,
      timestamp: new Date().toISOString(),
      workloadCategory,
      providerScores,
      recommendedModelId: winner.modelId,
      routingUpdateReason: `Recommended '${winner.modelId}' as top performer (Score: ${winner.overallRankingScore}, Quality: ${winner.averageQualityScore}%, Cost: $${winner.costPerMillionTokensUsd}/M)`,
    };

    this.benchmarkHistory.set(benchmarkId, report);
    EnterpriseEventBus.publish('ModelBenchmarkCompleted', report).catch(() => {});
    return report;
  }

  static getLatestReport(): BenchmarkMatrixReport | undefined {
    const all = Array.from(this.benchmarkHistory.values());
    return all[all.length - 1];
  }
}
