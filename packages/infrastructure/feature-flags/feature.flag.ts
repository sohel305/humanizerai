export interface FeatureFlagSpec {
  flagId: string;
  name: string;
  description: string;
  status: 'enabled' | 'disabled' | 'canary' | 'percentage' | 'beta_only' | 'enterprise_only';
  rolloutPercentage?: number; // 0 - 100
  betaUsers?: string[];
  allowedWorkspaces?: string[];
  updatedAt: string;
}

export class FeatureFlagEngine {
  private static flags: Map<string, FeatureFlagSpec> = new Map([
    [
      'ff_semantic_caching',
      {
        flagId: 'ff_semantic_caching',
        name: 'Enterprise Semantic Prompt Caching',
        description: 'Zero-latency cached responses for duplicate prompts via hash matching.',
        status: 'enabled',
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'ff_prompt_ab_testing',
      {
        flagId: 'ff_prompt_ab_testing',
        name: 'Weighted A/B Prompt Testing',
        description: 'Splits production traffic between active prompt variants.',
        status: 'percentage',
        rolloutPercentage: 50,
        updatedAt: new Date().toISOString(),
      },
    ],
    [
      'ff_canary_deepseek_v3',
      {
        flagId: 'ff_canary_deepseek_v3',
        name: 'Canary Rollout of DeepSeek V3 as Default Medium Engine',
        description: 'Routes 25% of medium-tier generation requests to DeepSeek v3 for quality verification.',
        status: 'canary',
        rolloutPercentage: 25,
        updatedAt: new Date().toISOString(),
      },
    ],
  ]);

  static isEnabled(flagId: string, context?: { userId?: string; workspaceId?: string; plan?: string }): boolean {
    const flag = this.flags.get(flagId);
    if (!flag) return false;

    if (flag.status === 'enabled') return true;
    if (flag.status === 'disabled') return false;

    if (flag.status === 'enterprise_only') {
      return context?.plan === 'enterprise_scale';
    }

    if (flag.status === 'beta_only') {
      if (!context?.userId) return false;
      return (flag.betaUsers || []).includes(context.userId);
    }

    if (flag.status === 'canary' || flag.status === 'percentage') {
      if (context?.workspaceId && (flag.allowedWorkspaces || []).includes(context.workspaceId)) {
        return true;
      }
      const pct = flag.rolloutPercentage || 0;
      if (pct <= 0) return false;
      if (pct >= 100) return true;

      // Deterministic hash based evaluation so the same user gets consistent routing
      const seed = `${flagId}_${context?.userId || context?.workspaceId || 'anon'}`;
      let hash = 0;
      for (let i = 0; i < seed.length; i++) {
        hash = (hash << 5) - hash + seed.charCodeAt(i);
        hash |= 0;
      }
      return Math.abs(hash) % 100 < pct;
    }

    return false;
  }

  static registerFlag(spec: FeatureFlagSpec): void {
    this.flags.set(spec.flagId, spec);
  }

  static listFlags(): FeatureFlagSpec[] {
    return Array.from(this.flags.values());
  }
}
