import { GoldenDatasetManager, GoldenDatasetCase } from '../datasets/golden.dataset';
import { AiEvaluationLaboratory, QualityScoreReport, EvaluationDimension } from '../eval-lab/eval.lab';
import { EnterpriseEventBus } from '@/packages/infrastructure/event-bus/event.bus';

export interface RegressionComparisonResult {
  runId: string;
  datasetVersion: string;
  oldVersionSpec: string;
  newVersionSpec: string;
  totalCasesTested: number;
  passedCasesCount: number;
  overallOldAverage: number;
  overallNewAverage: number;
  overallDelta: number; // e.g. +1.4 or -2.3
  dimensionDeltas: Record<EvaluationDimension, number>;
  regressionsDetected: boolean;
  blockedReason?: string;
  detailedCaseComparisons: Array<{
    caseId: string;
    oldScore: number;
    newScore: number;
    delta: number;
    regressed: boolean;
  }>;
}

export class RegressionTestingEngine {
  private static comparisonHistory: Map<string, RegressionComparisonResult> = new Map();

  static async runComparison(
    oldVersionSpec: string,
    newVersionSpec: string,
    executeInference: (text: string, versionSpec: string) => Promise<string>,
    datasetVersion = 'v1.0.0',
    maxAllowedRegressionDelta = -1.5
  ): Promise<RegressionComparisonResult> {
    const runId = `reg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const dataset = GoldenDatasetManager.getDataset(datasetVersion);
    if (!dataset || dataset.cases.length === 0) {
      throw new Error(`[RegressionTestingEngine] Golden Dataset '${datasetVersion}' not found or empty.`);
    }

    const detailedCaseComparisons: RegressionComparisonResult['detailedCaseComparisons'] = [];
    const dimOldSums: Record<EvaluationDimension, number> = this.initDimMap();
    const dimNewSums: Record<EvaluationDimension, number> = this.initDimMap();

    let oldTotalScore = 0;
    let newTotalScore = 0;
    let passedCount = 0;

    for (const c of dataset.cases) {
      const oldOutput = await executeInference(c.input, oldVersionSpec);
      const newOutput = await executeInference(c.input, newVersionSpec);

      const oldEval = await AiEvaluationLaboratory.evaluate(c.input, oldOutput, {
        workflowId: c.category,
        promptVersion: oldVersionSpec,
        expectedOutput: c.expectedOutput,
      });

      const newEval = await AiEvaluationLaboratory.evaluate(c.input, newOutput, {
        workflowId: c.category,
        promptVersion: newVersionSpec,
        expectedOutput: c.expectedOutput,
      });

      const delta = Math.round((newEval.overallScore - oldEval.overallScore) * 10) / 10;
      const regressed = delta < maxAllowedRegressionDelta || !newEval.passed;

      if (!regressed) passedCount++;

      oldTotalScore += oldEval.overallScore;
      newTotalScore += newEval.overallScore;

      for (const [dim, spec] of Object.entries(oldEval.dimensions)) {
        dimOldSums[dim as EvaluationDimension] += spec.score;
      }
      for (const [dim, spec] of Object.entries(newEval.dimensions)) {
        dimNewSums[dim as EvaluationDimension] += spec.score;
      }

      detailedCaseComparisons.push({
        caseId: c.caseId,
        oldScore: oldEval.overallScore,
        newScore: newEval.overallScore,
        delta,
        regressed,
      });
    }

    const count = dataset.cases.length;
    const overallOldAverage = Math.round((oldTotalScore / count) * 10) / 10;
    const overallNewAverage = Math.round((newTotalScore / count) * 10) / 10;
    const overallDelta = Math.round((overallNewAverage - overallOldAverage) * 10) / 10;

    const dimensionDeltas: Record<EvaluationDimension, number> = this.initDimMap();
    for (const dim of Object.keys(dimensionDeltas) as EvaluationDimension[]) {
      const oldDimAvg = dimOldSums[dim] / count;
      const newDimAvg = dimNewSums[dim] / count;
      dimensionDeltas[dim] = Math.round((newDimAvg - oldDimAvg) * 10) / 10;
    }

    const regressionsDetected = overallDelta < maxAllowedRegressionDelta || passedCount < count;
    let blockedReason: string | undefined;

    if (regressionsDetected) {
      blockedReason = `New version '${newVersionSpec}' triggered quality regression (Delta: ${overallDelta}%, Passed cases: ${passedCount}/${count}). Deployment blocked.`;
      EnterpriseEventBus.publish('QualityRegressionDetected', {
        runId,
        oldVersionSpec,
        newVersionSpec,
        overallDelta,
        blockedReason,
      }).catch(() => {});
    }

    const report: RegressionComparisonResult = {
      runId,
      datasetVersion,
      oldVersionSpec,
      newVersionSpec,
      totalCasesTested: count,
      passedCasesCount: passedCount,
      overallOldAverage,
      overallNewAverage,
      overallDelta,
      dimensionDeltas,
      regressionsDetected,
      blockedReason,
      detailedCaseComparisons,
    };

    this.comparisonHistory.set(runId, report);
    return report;
  }

  static getRun(runId: string): RegressionComparisonResult | undefined {
    return this.comparisonHistory.get(runId);
  }

  static listRecentRuns(): RegressionComparisonResult[] {
    return Array.from(this.comparisonHistory.values());
  }

  private static initDimMap(): Record<EvaluationDimension, number> {
    return {
      grammar: 0,
      naturalness: 0,
      meaning_preservation: 0,
      tone_accuracy: 0,
      readability: 0,
      formatting: 0,
      seo: 0,
      safety: 0,
      compliance: 0,
      hallucination: 0,
      bias: 0,
      completeness: 0,
    };
  }
}
