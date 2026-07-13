export interface PlatformConfiguration {
  environment: 'production' | 'staging' | 'development';
  aiGateway: {
    rateLimitPerMinuteDefault: number;
    semanticCacheTtlHours: number;
    enablePromptInjectionFilter: boolean;
  };
  providers: {
    defaultFastModel: string;
    defaultMediumModel: string;
    defaultPremiumModel: string;
    maxTimeoutMs: number;
    maxRetries: number;
  };
  billing: {
    costPerMillionTokensUsd: {
      fast: number;
      medium: number;
      premium: number;
    };
  };
  security: {
    requireJwtSignature: boolean;
    jwtExpirationSeconds: number;
  };
}

export class ConfigurationPlatform {
  private static baseConfig: PlatformConfiguration = {
    environment: (process.env.NODE_ENV as any) || 'development',
    aiGateway: {
      rateLimitPerMinuteDefault: 60,
      semanticCacheTtlHours: 24,
      enablePromptInjectionFilter: true,
    },
    providers: {
      defaultFastModel: 'gemini-2.0-flash',
      defaultMediumModel: 'deepseek-ai/DeepSeek-V3',
      defaultPremiumModel: 'meta-llama/Llama-3.3-70B-Instruct-Turbo',
      maxTimeoutMs: 25000,
      maxRetries: 2,
    },
    billing: {
      costPerMillionTokensUsd: {
        fast: 0.1,
        medium: 0.5,
        premium: 1.2,
      },
    },
    security: {
      requireJwtSignature: true,
      jwtExpirationSeconds: 86400,
    },
  };

  private static workspaceOverrides: Map<string, Partial<PlatformConfiguration>> = new Map();

  static get(workspaceId?: string): PlatformConfiguration {
    if (!workspaceId || !this.workspaceOverrides.has(workspaceId)) {
      return this.baseConfig;
    }

    const override = this.workspaceOverrides.get(workspaceId)!;
    return {
      ...this.baseConfig,
      ...override,
      aiGateway: { ...this.baseConfig.aiGateway, ...override.aiGateway },
      providers: { ...this.baseConfig.providers, ...override.providers },
      billing: { ...this.baseConfig.billing, ...override.billing },
      security: { ...this.baseConfig.security, ...override.security },
    };
  }

  static setWorkspaceOverride(workspaceId: string, override: Partial<PlatformConfiguration>): void {
    this.workspaceOverrides.set(workspaceId, override);
  }

  static updateGlobal(partial: Partial<PlatformConfiguration>): void {
    this.baseConfig = {
      ...this.baseConfig,
      ...partial,
    };
  }
}
