import { PluginMetadata } from '@/packages/platform/sdk/plugin.sdk';

export const grammarMetadata: PluginMetadata = {
  id: 'grammar',
  name: 'AI Syntax & Grammar Engine',
  description: 'Precision correction of all spelling, punctuation, syntax, and grammatical anomalies while preserving authorial voice.',
  version: '2.0.0',
  category: 'editing',
  author: 'Language Intelligence Platform',
  license: 'Proprietary',
  capabilities: ['grammar-check', 'syntax-correction', 'style-preservation'],
  pricingTier: 'free',
  limits: {
    maxWordsPerRequest: 5000,
    rateLimitPerMinute: 60,
    maxDailyRequests: 1000,
  },
  permissions: ['llm:generate', 'memory:read'],
  uiMetadata: {
    icon: 'CheckCircle',
    badge: 'Precision',
  },
};
