import { CostOptimizer } from '@/packages/orchestrator/cost.optimizer';

export type SubscriptionPlan = 'free' | 'pro' | 'enterprise_scale';

export interface WorkspaceBillingAccount {
  workspaceId: string;
  organizationId: string;
  plan: SubscriptionPlan;
  creditsBalance: number; // in USD or token credits
  monthlyTokenQuota: number;
  tokensUsedThisMonth: number;
  billingCycleEnd: string;
  invoices: Array<{
    id: string;
    amountUsd: number;
    status: 'paid' | 'pending' | 'failed';
    issuedAt: string;
  }>;
}

export class EnterpriseBillingEngine {
  private static accounts: Map<string, WorkspaceBillingAccount> = new Map([
    [
      'ws_default_prod',
      {
        workspaceId: 'ws_default_prod',
        organizationId: 'org_enterprise_default',
        plan: 'enterprise_scale',
        creditsBalance: 500.0,
        monthlyTokenQuota: 10_000_000,
        tokensUsedThisMonth: 124_500,
        billingCycleEnd: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
        invoices: [],
      },
    ],
  ]);

  private static costOptimizer = new CostOptimizer();

  static checkQuota(workspaceId: string, estimatedInputTokens = 500): boolean {
    const account = this.accounts.get(workspaceId);
    if (!account) {
      return false;
    }

    // Check token limits or dollar credit balance
    if (account.tokensUsedThisMonth + estimatedInputTokens > account.monthlyTokenQuota) {
      if (account.creditsBalance <= 0) {
        return false; // Quota exceeded and no overage credits left
      }
    }
    return true;
  }

  static checkQuotaOrThrow(workspaceId: string, estimatedInputTokens = 500): void {
    if (!this.checkQuota(workspaceId, estimatedInputTokens)) {
      const err = new Error(`Billing quota exceeded for workspace '${workspaceId}'. Please upgrade or purchase credits.`);
      (err as any).status = 402; // Payment Required
      throw err;
    }
  }

  static async debitTokens(workspaceId: string, modelId: string, inputTokens: number, outputTokens: number): Promise<number> {
    const account = this.accounts.get(workspaceId);
    if (!account) return 0;

    const totalTokens = inputTokens + outputTokens;
    account.tokensUsedThisMonth += totalTokens;

    const costUsd = this.costOptimizer.estimateCost(modelId, inputTokens, outputTokens);
    if (account.tokensUsedThisMonth > account.monthlyTokenQuota) {
      account.creditsBalance = Math.max(0, account.creditsBalance - costUsd);
    }

    return costUsd;
  }

  static getAccount(workspaceId: string): WorkspaceBillingAccount | undefined {
    return this.accounts.get(workspaceId);
  }

  static registerAccount(account: WorkspaceBillingAccount): void {
    this.accounts.set(account.workspaceId, account);
  }
}
