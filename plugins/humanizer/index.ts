import { IPlatformPlugin } from '@/packages/platform/sdk/plugin.sdk';
import { humanizerMetadata } from './metadata';
import { humanizerWorkflow } from './workflow';
import { humanizerPrompts } from './prompts';
import { formatHumanizerOutput } from './formatter';

export const humanizerPlugin: IPlatformPlugin = {
  metadata: humanizerMetadata,
  workflow: humanizerWorkflow,
  prompts: humanizerPrompts,
  formatOutput: formatHumanizerOutput,
  validators: [
    async (text: string) => {
      if (!text || text.trim().length === 0) {
        return { valid: false, reason: 'Text input cannot be empty' };
      }
      if (text.split(/\s+/).length > humanizerMetadata.limits.maxWordsPerRequest) {
        return { valid: false, reason: `Text exceeds maximum word limit of ${humanizerMetadata.limits.maxWordsPerRequest}` };
      }
      return { valid: true };
    },
  ],
};

export default humanizerPlugin;
