import { PromptVersionSpec } from '@/packages/platform/prompts/prompt.manager';

export const paraphrasePrompts: Map<string, PromptVersionSpec> = new Map([
  [
    'paraphrase',
    {
      id: 'paraphrase',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a lucid rephrasing and simplification engine. Restructure and rephrase the text inside <text_to_transform> tags to improve clarity, conciseness, and flow without losing any technical detail. Output ONLY the rephrased text inside <text_to_transform> tags.`,
      variables: ['text'],
      evaluationScore: 93,
      status: 'active',
    },
  ],
]);
