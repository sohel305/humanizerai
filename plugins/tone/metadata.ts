import { PluginMetadata } from '@/packages/platform/sdk/plugin.sdk';

export const toneMetadata: PluginMetadata = {
  id: 'tone',
  name: 'Professional Tone Modulation Engine',
  description: 'Adjusts the register and emotional resonance of text across executive, academic, empathetic, and persuasive styles.',
  version: '2.0.0',
  category: 'writing',
  author: 'Language Intelligence Platform',
  license: 'Proprietary',
  capabilities: ['tone-shift', 'register-adaptation', 'executive-polish'],
  pricingTier: 'free',
  limits: {
    maxWordsPerRequest: 4000,
    rateLimitPerMinute: 45,
    maxDailyRequests: 500,
  },
  permissions: ['llm:generate'],
  uiMetadata: {
    icon: 'Sliders',
    badge: 'Pro',
    formOptions: [
      { key: 'targetTone', label: 'Target Tone', type: 'select', options: ['formal', 'executive', 'persuasive', 'empathic'], defaultValue: 'formal' },
    ],
  },
};
