import { CapabilityType, ModelRoutingSpec } from './types';

export class ModelRouter {
  private static currentProviderType: 'nvidia' | 'gemini' = 'nvidia';
  private static geminiRequestCount = 0;
  private static readonly MAX_GEMINI_REQUESTS = 125;

  route(capability: CapabilityType, options?: { budgetLimit?: number; qualityTier?: 'fast' | 'cheap' | 'premium' }): ModelRoutingSpec {
    let providerType = ModelRouter.currentProviderType;
    if (providerType === 'gemini') {
      ModelRouter.geminiRequestCount++;
      if (ModelRouter.geminiRequestCount > ModelRouter.MAX_GEMINI_REQUESTS) {
        ModelRouter.currentProviderType = 'nvidia';
        providerType = 'nvidia';
        ModelRouter.geminiRequestCount = 0;
      }
    }

    if (capability === 'grammar') {
      if (providerType === 'nvidia') {
        return {
          modelId: 'meta/llama-3.3-70b-instruct',
          provider: 'nvidia',
          estimatedCost: 0.0001,
          latencyTier: 'fast',
        };
      } else {
        return {
          modelId: 'gemini-2.0-flash',
          provider: 'gemini',
          estimatedCost: 0.0001,
          latencyTier: 'fast',
        };
      }
    }

    if (providerType === 'nvidia') {
      return {
        modelId: 'deepseek-ai/deepseek-v3',
        provider: 'nvidia',
        estimatedCost: 0.0005,
        latencyTier: 'medium',
      };
    } else {
      if (process.env.GEMINI_API_KEY) {
        return {
          modelId: 'gemini-2.0-flash',
          provider: 'gemini',
          estimatedCost: 0.0003,
          latencyTier: 'fast',
        };
      } else {
        return {
          modelId: 'meta/llama-3.3-70b-instruct',
          provider: 'nvidia',
          estimatedCost: 0.0004,
          latencyTier: 'fast',
        };
      }
    }
  }

  handleFallback(failedType: 'nvidia' | 'gemini'): ModelRoutingSpec {
    if (failedType === 'nvidia') {
      ModelRouter.currentProviderType = 'gemini';
      ModelRouter.geminiRequestCount = 1;
      if (process.env.GEMINI_API_KEY) {
        return {
          modelId: 'gemini-2.0-flash',
          provider: 'gemini',
          estimatedCost: 0.0003,
          latencyTier: 'fast',
        };
      } else {
        return {
          modelId: 'meta/llama-3.3-70b-instruct',
          provider: 'nvidia',
          estimatedCost: 0.0004,
          latencyTier: 'fast',
        };
      }
    } else {
      ModelRouter.currentProviderType = 'nvidia';
      ModelRouter.geminiRequestCount = 0;
      return {
        modelId: 'deepseek-ai/deepseek-v3',
        provider: 'nvidia',
        estimatedCost: 0.0005,
        latencyTier: 'medium',
      };
    }
  }
}
