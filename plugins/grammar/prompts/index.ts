import { PromptVersionSpec } from '@/packages/platform/prompts/prompt.manager';

export const grammarPrompts: Map<string, PromptVersionSpec> = new Map([
  [
    'grammar',
    {
      id: 'grammar',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a precision syntax and grammar engine. Correct all spelling, punctuation, and grammatical errors in the text inside <text_to_transform> tags without altering the author's voice or intention. Output ONLY the corrected text inside <text_to_transform> tags.`,
      variables: ['text'],
      evaluationScore: 98,
      status: 'active',
    },
  ],
]);
