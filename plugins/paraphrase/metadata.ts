import { PluginMetadata } from '@/packages/platform/sdk/plugin.sdk';

export const paraphraseMetadata: PluginMetadata = {
  id: 'paraphrase',
  name: 'Dynamic Paraphrase & Simplification Engine',
  description: 'Restructures and rephrases complex text into lucid, concise statements without loss of technical accuracy.',
  version: '2.0.0',
  category: 'writing',
  author: 'Language Intelligence Platform',
  license: 'Proprietary',
  capabilities: ['paraphrase', 'simplification', 'conciseness'],
  pricingTier: 'free',
  limits: {
    maxWordsPerRequest: 4000,
    rateLimitPerMinute: 50,
    maxDailyRequests: 500,
  },
  permissions: ['llm:generate'],
  uiMetadata: {
    icon: 'RefreshCw',
    badge: 'Fast',
  },
};
