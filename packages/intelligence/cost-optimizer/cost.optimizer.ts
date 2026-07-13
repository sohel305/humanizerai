import { ModelBenchmarkingLab } from '../benchmarks/benchmark.lab';
import { EnterpriseEventBus } from '@/packages/infrastructure/event-bus/event.bus';

export interface PreInferenceSubstitutionCandidate {
  originalModelId: string;
  originalCostPerM: number;
  substituteModelId: string;
  substituteCostPerM: number;
  expectedQualityRatio: number; // e.g. 0.99 for 99% quality retention
  savingsPercent: number;
  substituted: boolean;
  reason: string;
}

export interface MonthlySavingsReport {
  month: string;
  totalRequestsAnalyzed: number;
  substitutionsExecuted: number;
  estimatedTokensProcessed: number;
  originalProjectedCostUsd: number;
  optimizedActualCostUsd: number;
  netSavingsUsd: number;
  savingsPercentage: number;
}

export class CostOptimizationEngine {
  private static totalRequestsAnalyzed = 0;
  private static substitutionsExecuted = 0;
  private static totalTokensProcessed = 0;
  private static originalCostSum = 0;
  private static optimizedCostSum = 0;

  static async evaluatePreInferenceSubstitution(
    workloadCategory: string,
    currentModelId: string,
    estimatedTokens: number,
    minAcceptableQualityRatio = 0.96
  ): Promise<PreInferenceSubstitutionCandidate> {
    this.totalRequestsAnalyzed++;
    this.totalTokensProcessed += estimatedTokens;

    const latestBenchmark = ModelBenchmarkingLab.getLatestReport() || (await ModelBenchmarkingLab.runStandardMatrix(workloadCategory));
    const currentEntry = latestBenchmark.providerScores.find(p => p.modelId === currentModelId);
    const currentCost = currentEntry ? currentEntry.costPerMillionTokensUsd : 1.2;
    const currentQuality = currentEntry ? currentEntry.averageQualityScore : 96.0;

    this.originalCostSum += (estimatedTokens / 1_000_000) * currentCost;

    // Look for a candidate that meets or exceeds minAcceptableQualityRatio * currentQuality while costing less
    const candidates = latestBenchmark.providerScores.filter(
      p => p.modelId !== currentModelId && p.averageQualityScore >= currentQuality * minAcceptableQualityRatio && p.costPerMillionTokensUsd < currentCost
    );

    if (candidates.length === 0) {
      this.optimizedCostSum += (estimatedTokens / 1_000_000) * currentCost;
      return {
        originalModelId: currentModelId,
        originalCostPerM: currentCost,
        substituteModelId: currentModelId,
        substituteCostPerM: currentCost,
        expectedQualityRatio: 1.0,
        savingsPercent: 0,
        substituted: false,
        reason: 'No lower-cost model candidate met the minimum quality preservation threshold.',
      };
    }

    // Pick candidate with lowest cost among acceptable quality candidates
    candidates.sort((a, b) => a.costPerMillionTokensUsd - b.costPerMillionTokensUsd);
    const bestCandidate = candidates[0];

    const qualityRatio = Math.round((bestCandidate.averageQualityScore / Math.max(1, currentQuality)) * 100) / 100;
    const savingsPercent = Math.round(((currentCost - bestCandidate.costPerMillionTokensUsd) / currentCost) * 100);

    this.substitutionsExecuted++;
    this.optimizedCostSum += (estimatedTokens / 1_000_000) * bestCandidate.costPerMillionTokensUsd;

    const result: PreInferenceSubstitutionCandidate = {
      originalModelId: currentModelId,
      originalCostPerM: currentCost,
      substituteModelId: bestCandidate.modelId,
      substituteCostPerM: bestCandidate.costPerMillionTokensUsd,
      expectedQualityRatio: qualityRatio,
      savingsPercent,
      substituted: true,
      reason: `Substituted with '${bestCandidate.modelId}' preserving ${qualityRatio * 100}% benchmark quality while cutting token cost by ${savingsPercent}%.`,
    };

    EnterpriseEventBus.publish('ModelSubstitutedForCost', result).catch(() => {});
    return result;
  }

  static getMonthlyReport(): MonthlySavingsReport {
    const netSavings = Math.round((this.originalCostSum - this.optimizedCostSum) * 100) / 100;
    const savingsPercentage = this.originalCostSum > 0 ? Math.round((netSavings / this.originalCostSum) * 100) : 0;

    return {
      month: new Date().toISOString().substring(0, 7),
      totalRequestsAnalyzed: this.totalRequestsAnalyzed,
      substitutionsExecuted: this.substitutionsExecuted,
      estimatedTokensProcessed: this.totalTokensProcessed,
      originalProjectedCostUsd: Math.round(this.originalCostSum * 100) / 100,
      optimizedActualCostUsd: Math.round(this.optimizedCostSum * 100) / 100,
      netSavingsUsd: netSavings,
      savingsPercentage,
    };
  }
}
