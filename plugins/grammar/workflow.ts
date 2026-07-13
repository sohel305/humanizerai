import { WorkflowDefinitionDSL } from '@/packages/platform/dsl/workflow.dsl';

export const grammarWorkflow: WorkflowDefinitionDSL = {
  id: 'grammar_workflow_v2',
  name: 'Single-Pass Precision Grammar Correction',
  steps: [
    {
      stepId: 'execute_grammar_correction',
      type: 'prompt',
      promptId: 'grammar',
      retryLimit: 1,
      timeoutMs: 20000,
    },
    {
      stepId: 'strip_xml_tags',
      type: 'transform',
      transformRule: 'strip_xml',
    },
  ],
};
