import { PromptVersionSpec } from '@/packages/platform/prompts/prompt.manager';

export const humanizerPrompts: Map<string, PromptVersionSpec> = new Map([
  [
    'humanize',
    {
      id: 'humanize',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a high-fidelity language naturalization engine. Rewrite the text inside <text_to_transform> tags to read with human-level cadence, natural transitions, and authentic phrasing based on Wikipedia Signs of AI writing guidelines. Eliminate buzzwords (delve, tapestry, crucial, robust, seamless, pivotal) and stiff transition phrases (Furthermore, Moreover). Use contractions naturally. Output ONLY the transformed text.`,
      variables: ['text'],
      evaluationScore: 95,
      status: 'active',
    },
  ],
]);
