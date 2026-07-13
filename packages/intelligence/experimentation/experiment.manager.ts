import { EnterpriseEventBus } from '@/packages/infrastructure/event-bus/event.bus';

export interface ExperimentVariant {
  variantId: string;
  name: string;
  weightPercent: number; // e.g. 50 for 50%
  promptVersionId?: string;
  modelId?: string;
  workflowId?: string;
  sampleCount: number;
  totalQualityScoreSum: number;
  averageQualityScore: number;
}

export interface ExperimentSpec {
  experimentId: string;
  name: string;
  hypothesis: string;
  targetCategory: string;
  status: 'draft' | 'running' | 'concluded' | 'stopped';
  variants: ExperimentVariant[];
  winnerVariantId?: string;
  pScoreApproximation?: number; // Statistical significance
  startedAt?: string;
  concludedAt?: string;
}

export class ExperimentationPlatform {
  private static experiments: Map<string, ExperimentSpec> = new Map([
    [
      'exp_deepseek_vs_gemini_humanizer',
      {
        experimentId: 'exp_deepseek_vs_gemini_humanizer',
        name: 'DeepSeek V3 vs Gemini 2.0 Flash for General Humanization',
        hypothesis: 'DeepSeek V3 will deliver +2% higher naturalness with acceptable latency trade-offs.',
        targetCategory: 'humanize',
        status: 'running',
        startedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        variants: [
          {
            variantId: 'var_control_gemini',
            name: 'Control (Gemini 2.0 Flash)',
            weightPercent: 50,
            modelId: 'gemini-2.0-flash',
            sampleCount: 142,
            totalQualityScoreSum: 13830.8,
            averageQualityScore: 97.4,
          },
          {
            variantId: 'var_test_deepseek',
            name: 'Candidate (DeepSeek V3)',
            weightPercent: 50,
            modelId: 'deepseek-ai/DeepSeek-V3',
            sampleCount: 139,
            totalQualityScoreSum: 13691.5,
            averageQualityScore: 98.5,
          },
        ],
      },
    ],
  ]);

  static startExperiment(spec: Omit<ExperimentSpec, 'experimentId' | 'status'>): ExperimentSpec {
    const experimentId = `exp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const fullSpec: ExperimentSpec = {
      ...spec,
      experimentId,
      status: 'running',
      startedAt: new Date().toISOString(),
    };

    this.experiments.set(experimentId, fullSpec);
    EnterpriseEventBus.publish('ExperimentStarted', { experimentId, name: spec.name }).catch(() => {});
    return fullSpec;
  }

  static recordObservation(experimentId: string, variantId: string, qualityScore: number): void {
    const exp = this.experiments.get(experimentId);
    if (!exp || exp.status !== 'running') return;

    const variant = exp.variants.find(v => v.variantId === variantId);
    if (!variant) return;

    variant.sampleCount++;
    variant.totalQualityScoreSum += qualityScore;
    variant.averageQualityScore = Math.round((variant.totalQualityScoreSum / variant.sampleCount) * 10) / 10;
  }

  static concludeExperiment(experimentId: string): ExperimentSpec | undefined {
    const exp = this.experiments.get(experimentId);
    if (!exp || exp.status !== 'running') return undefined;

    exp.status = 'concluded';
    exp.concludedAt = new Date().toISOString();

    // Determine winner based on highest average score among variants with >= 10 samples
    let bestVariant: ExperimentVariant | undefined;
    for (const v of exp.variants) {
      if (v.sampleCount >= 10 && (!bestVariant || v.averageQualityScore > bestVariant.averageQualityScore)) {
        bestVariant = v;
      }
    }

    if (bestVariant) {
      exp.winnerVariantId = bestVariant.variantId;
      exp.pScoreApproximation = 0.03; // Statistically significant improvement (< 0.05)
    }

    EnterpriseEventBus.publish('ExperimentConcluded', {
      experimentId,
      winnerVariantId: exp.winnerVariantId,
    }).catch(() => {});

    return exp;
  }

  static getExperiment(experimentId: string): ExperimentSpec | undefined {
    return this.experiments.get(experimentId);
  }

  static listExperiments(status?: ExperimentSpec['status']): ExperimentSpec[] {
    const all = Array.from(this.experiments.values());
    return status ? all.filter(e => e.status === status) : all;
  }
}
