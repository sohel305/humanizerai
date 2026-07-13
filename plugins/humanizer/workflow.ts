import { WorkflowDefinitionDSL } from '@/packages/platform/dsl/workflow.dsl';

export const humanizerWorkflow: WorkflowDefinitionDSL = {
  id: 'humanize_workflow_v2',
  name: 'Multi-Stage Humanization & Naturalization Pipeline',
  description: 'Checks input conditions, performs naturalization prompt transformation, evaluates quality, and retries if needed.',
  globalTimeoutMs: 60000,
  steps: [
    {
      stepId: 'check_input_size',
      type: 'condition',
      condition: 'text.length > 50',
      thenStep: {
        stepId: 'execute_naturalize',
        type: 'prompt',
        promptId: 'humanize',
        retryLimit: 2,
        timeoutMs: 35000,
      },
      elseStep: {
        stepId: 'execute_short_naturalize',
        type: 'prompt',
        promptId: 'humanize',
        retryLimit: 1,
        timeoutMs: 15000,
      },
    },
    {
      stepId: 'evaluate_naturalness',
      type: 'evaluate',
      retryLimit: 1,
    },
  ],
};
