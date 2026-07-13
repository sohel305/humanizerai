import { WorkflowDefinitionDSL } from '@/packages/platform/dsl/workflow.dsl';

export const paraphraseWorkflow: WorkflowDefinitionDSL = {
  id: 'paraphrase_workflow_v2',
  name: 'Lucid Paraphrase & Simplification Pipeline',
  steps: [
    {
      stepId: 'execute_paraphrase',
      type: 'prompt',
      promptId: 'paraphrase',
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
