import { IPlatformPlugin } from '@/packages/platform/sdk/plugin.sdk';
import { paraphraseMetadata } from './metadata';
import { paraphraseWorkflow } from './workflow';
import { paraphrasePrompts } from './prompts';

export const paraphrasePlugin: IPlatformPlugin = {
  metadata: paraphraseMetadata,
  workflow: paraphraseWorkflow,
  prompts: paraphrasePrompts,
  validators: [
    async (text: string) => {
      if (!text || text.trim().length === 0) {
        return { valid: false, reason: 'Text input cannot be empty' };
      }
      return { valid: true };
    },
  ],
};

export default paraphrasePlugin;
