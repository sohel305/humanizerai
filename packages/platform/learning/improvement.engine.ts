export interface WorkflowOutcomeRecord {
  id: string;
  workflowId: string;
  promptVersion: string;
  provider: string;
  modelId: string;
  isRegeneration: boolean;
  satisfaction: 'thumbs_up' | 'thumbs_down' | 'neutral';
  evaluationPass: boolean;
  latencyMs: number;
  providerError?: string;
  timestamp: string;
}

export interface OptimizationRecommendation {
  id: string;
  targetType: 'prompt' | 'workflow' | 'model_routing';
  targetId: string;
  priority: 'high' | 'medium' | 'low';
  issueSummary: string;
  recommendedAction: string;
  evidence: {
    failureRate?: number;
    regenerationRate?: number;
    avgLatencyMs?: number;
    sampleSize: number;
  };
}

export class ContinuousImprovementEngine {
  private static telemetryLog: WorkflowOutcomeRecord[] = [];

  static recordOutcome(outcome: Omit<WorkflowOutcomeRecord, 'id' | 'timestamp'>): void {
    const record: WorkflowOutcomeRecord = {
      ...outcome,
      id: `out_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
    };
    this.telemetryLog.push(record);

    if (!record.evaluationPass || record.isRegeneration || record.satisfaction === 'thumbs_down') {
      console.log(`[ContinuousImprovementEngine] Recorded improvement signal for workflow '${record.workflowId}' (Regen: ${record.isRegeneration}, Pass: ${record.evaluationPass})`);
    }
  }

  static generateRecommendations(): OptimizationRecommendation[] {
    const recommendations: OptimizationRecommendation[] = [];
    const workflowGroups = new Map<string, WorkflowOutcomeRecord[]>();

    for (const item of this.telemetryLog) {
      if (!workflowGroups.has(item.workflowId)) {
        workflowGroups.set(item.workflowId, []);
      }
      workflowGroups.get(item.workflowId)!.push(item);
    }

    for (const [workflowId, records] of workflowGroups.entries()) {
      const sampleSize = records.length;
      if (sampleSize < 3) continue; // Need minimum sample size for meaningful stats

      const failures = records.filter(r => !r.evaluationPass || r.providerError).length;
      const regenerations = records.filter(r => r.isRegeneration || r.satisfaction === 'thumbs_down').length;
      const avgLatency = records.reduce((sum, r) => sum + r.latencyMs, 0) / sampleSize;

      const failureRate = failures / sampleSize;
      const regenRate = regenerations / sampleSize;

      if (failureRate > 0.25) {
        recommendations.push({
          id: `rec_fail_${workflowId}`,
          targetType: 'workflow',
          targetId: workflowId,
          priority: failureRate > 0.5 ? 'high' : 'medium',
          issueSummary: `High evaluation failure or error rate (${(failureRate * 100).toFixed(1)}%) across ${sampleSize} runs.`,
          recommendedAction: `Inspect prompt constraints in step prompts and consider increasing retry limit or adding a simplification step before evaluation.`,
          evidence: { failureRate, sampleSize, avgLatencyMs: avgLatency },
        });
      }

      if (regenRate > 0.3) {
        recommendations.push({
          id: `rec_regen_${workflowId}`,
          targetType: 'prompt',
          targetId: records[0].promptVersion || workflowId,
          priority: regenRate > 0.5 ? 'high' : 'medium',
          issueSummary: `High user regeneration or dissatisfaction rate (${(regenRate * 100).toFixed(1)}%) across ${sampleSize} runs.`,
          recommendedAction: `Perform A/B testing with a clearer system prompt or stricter vocabulary bounds to reduce user friction.`,
          evidence: { regenerationRate: regenRate, sampleSize, avgLatencyMs: avgLatency },
        });
      }

      if (avgLatency > 15000) {
        recommendations.push({
          id: `rec_lat_${workflowId}`,
          targetType: 'model_routing',
          targetId: workflowId,
          priority: 'medium',
          issueSummary: `Elevated average latency (${Math.round(avgLatency)}ms) across ${sampleSize} executions.`,
          recommendedAction: `Switch default model routing tier from slow/premium to fast (e.g., Llama 3.3 70B or Gemini Flash) for the primary generation step.`,
          evidence: { avgLatencyMs: avgLatency, sampleSize },
        });
      }
    }

    return recommendations;
  }

  static getTelemetryLog(limit = 100): WorkflowOutcomeRecord[] {
    return this.telemetryLog.slice(-limit);
  }
}
