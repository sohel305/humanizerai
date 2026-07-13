import { PluginMetadata } from '@/packages/platform/sdk/plugin.sdk';

export const humanizerMetadata: PluginMetadata = {
  id: 'humanizer',
  name: 'AI Text Humanizer Engine',
  description: 'Naturalizes stiff AI-generated text into authentic, high-cadence human prose adhering to Wikipedia Signs of AI guidelines.',
  version: '2.0.0',
  category: 'writing',
  author: 'Language Intelligence Platform',
  license: 'Proprietary',
  capabilities: ['naturalize', "bypass-detection", 'preserve-formatting', 'document-support'],
  pricingTier: 'free',
  limits: {
    maxWordsPerRequest: 3000,
    rateLimitPerMinute: 30,
    maxDailyRequests: 500,
  },
  permissions: ['llm:generate', 'memory:read', 'memory:write', 'document:parse'],
  uiMetadata: {
    icon: 'Sparkles',
    badge: 'Flagship',
    formOptions: [
      { key: 'tone', label: 'Cadence Style', type: 'select', options: ['natural', 'academic', 'casual', 'executive'], defaultValue: 'natural' },
      { key: 'preserveFormatting', label: 'Preserve Layout & Tags', type: 'boolean', defaultValue: true },
    ],
  },
};
