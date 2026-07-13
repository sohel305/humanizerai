import { PromptVersionSpec } from '@/packages/platform/prompts/prompt.manager';

export const tonePrompts: Map<string, PromptVersionSpec> = new Map([
  [
    'tone_formal',
    {
      id: 'tone_formal',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a professional tone modulation engine. Elevate the register of the text inside <text_to_transform> tags into formal, authoritative, executive prose while preserving every factual nuance. Output ONLY the rewritten text inside <text_to_transform> tags.`,
      variables: ['text'],
      evaluationScore: 94,
      status: 'active',
    },
  ],
]);
