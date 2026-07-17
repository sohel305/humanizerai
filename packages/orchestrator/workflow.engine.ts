import { WorkflowDefinition, ExecutionContext } from './types';
import { PromptComposer } from './prompt.composer';
import { PromptRegistry } from '@/packages/prompts/registry';
import { ExecutionEngine } from './execution.engine';

export class WorkflowEngine {
  private promptComposer = new PromptComposer();
  private executionEngine = new ExecutionEngine();

  async execute(
    workflow: WorkflowDefinition,
    text: string,
    context: ExecutionContext,
    options?: { mode?: string; tone?: string; modelSpec?: any }
  ): Promise<{ result: string; telemetryList: any[] }> {
    let currentText = text;
    const telemetryList: any[] = [];

    for (const step of workflow.steps) {
      if (step === 'evaluate' || step === 'format') {
        continue;
      }

      let templateId: string = step;
      if (step === 'tone' && options?.tone) {
        templateId = `tone_${options.tone}`;
      } else if (step === 'humanize' && options?.mode === 'humanize' && context.documentId) {
        templateId = 'document_humanize';
      }

      const promptTemplate = PromptRegistry.get(templateId);
      const systemPrompt = promptTemplate.template;
      const composedUserPrompt = this.promptComposer.compose(
        `<text_to_transform>{{text}}</text_to_transform>`,
        { text: currentText },
        context
      );

      const startTime = Date.now();
      const output = await this.executionEngine.execute(options?.modelSpec, systemPrompt, composedUserPrompt);
      const latency = Date.now() - startTime;

      currentText = output;
      telemetryList.push({
        step,
        latency,
        promptVersion: promptTemplate.version,
      });
    }

    return {
      result: currentText,
      telemetryList,
    };
  }
}
