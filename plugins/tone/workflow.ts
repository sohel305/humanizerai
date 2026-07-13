import { WorkflowDefinitionDSL } from '@/packages/platform/dsl/workflow.dsl';

export const toneWorkflow: WorkflowDefinitionDSL = {
  id: 'tone_modulation_v2',
  name: 'Executive & Academic Tone Register Shift',
  steps: [
    {
      stepId: 'execute_tone_shift',
      type: 'prompt',
      promptId: 'tone_formal',
      retryLimit: 1,
      timeoutMs: 25000,
    },
    {
      stepId: 'strip_xml_tags',
      type: 'transform',
      transformRule: 'strip_xml',
    },
  ],
};
