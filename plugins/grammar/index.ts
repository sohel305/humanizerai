import { IPlatformPlugin } from '@/packages/platform/sdk/plugin.sdk';
import { grammarMetadata } from './metadata';
import { grammarWorkflow } from './workflow';
import { grammarPrompts } from './prompts';

export const grammarPlugin: IPlatformPlugin = {
  metadata: grammarMetadata,
  workflow: grammarWorkflow,
  prompts: grammarPrompts,
  validators: [
    async (text: string) => {
      if (!text || text.trim().length === 0) {
        return { valid: false, reason: 'Text input cannot be empty' };
      }
      return { valid: true };
    },
  ],
};

export default grammarPlugin;
