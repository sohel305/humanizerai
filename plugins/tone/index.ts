import { IPlatformPlugin } from '@/packages/platform/sdk/plugin.sdk';
import { toneMetadata } from './metadata';
import { toneWorkflow } from './workflow';
import { tonePrompts } from './prompts';

export const tonePlugin: IPlatformPlugin = {
  metadata: toneMetadata,
  workflow: toneWorkflow,
  prompts: tonePrompts,
  validators: [
    async (text: string) => {
      if (!text || text.trim().length === 0) {
        return { valid: false, reason: 'Text input cannot be empty' };
      }
      return { valid: true };
    },
  ],
};

export default tonePlugin;
