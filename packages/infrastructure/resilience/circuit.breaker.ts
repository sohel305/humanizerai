import { EnterpriseEventBus } from '../event-bus/event.bus';

export type BreakerState = 'CLOSED' | 'OPEN' | 'HALF_OPEN';

export interface CircuitBreakerConfig {
  failureThreshold: number; // Consecutive errors before tripping to OPEN
  resetTimeoutMs: number; // Time before transitioning to HALF_OPEN
  fallbackModelId: string;
}

export class CircuitBreaker {
  private static breakers: Map<
    string,
    {
      state: BreakerState;
      consecutiveFailures: number;
      lastFailureTime: number;
      config: CircuitBreakerConfig;
    }
  > = new Map();

  static getConfig(providerOrModel: string): { state: BreakerState; consecutiveFailures: number } {
    const entry = this.breakers.get(providerOrModel);
    return entry
      ? { state: entry.state, consecutiveFailures: entry.consecutiveFailures }
      : { state: 'CLOSED', consecutiveFailures: 0 };
  }

  static async execute<T>(
    providerOrModel: string,
    action: () => Promise<T>,
    fallbackAction?: () => Promise<T>,
    customConfig?: Partial<CircuitBreakerConfig>
  ): Promise<T> {
    const config: CircuitBreakerConfig = {
      failureThreshold: customConfig?.failureThreshold || 3,
      resetTimeoutMs: customConfig?.resetTimeoutMs || 30000,
      fallbackModelId: customConfig?.fallbackModelId || 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
    };

    let entry = this.breakers.get(providerOrModel);
    if (!entry) {
      entry = {
        state: 'CLOSED',
        consecutiveFailures: 0,
        lastFailureTime: 0,
        config,
      };
      this.breakers.set(providerOrModel, entry);
    }

    const now = Date.now();
    if (entry.state === 'OPEN') {
      if (now - entry.lastFailureTime > entry.config.resetTimeoutMs) {
        entry.state = 'HALF_OPEN';
      } else {
        // Circuit is still OPEN -> execute fallback
        if (fallbackAction) {
          return fallbackAction();
        }
        throw new Error(`[CircuitBreaker] Provider '${providerOrModel}' is OPEN (unavailable). Try again later.`);
      }
    }

    try {
      const result = await action();
      if (entry.state === 'HALF_OPEN') {
        entry.state = 'CLOSED';
        entry.consecutiveFailures = 0;
      }
      return result;
    } catch (err: any) {
      entry.consecutiveFailures++;
      entry.lastFailureTime = Date.now();

      if (entry.consecutiveFailures >= entry.config.failureThreshold || entry.state === 'HALF_OPEN') {
        entry.state = 'OPEN';
        EnterpriseEventBus.publish('ProviderUnavailable', {
          providerOrModel,
          consecutiveFailures: entry.consecutiveFailures,
          error: err.message,
        }).catch(() => {});
      }

      if (fallbackAction) {
        return fallbackAction();
      }
      throw err;
    }
  }
}
