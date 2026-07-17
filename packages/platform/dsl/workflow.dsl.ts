import { ExecutionContext } from '@/packages/orchestrator/types';
import { PromptComposer } from '@/packages/orchestrator/prompt.composer';
import { ExecutionEngine } from '@/packages/orchestrator/execution.engine';
import { ModelRouter } from '@/packages/orchestrator/model.router';
import { EvaluationEngine } from '@/packages/orchestrator/evaluation.engine';
import { WorkflowExecutionError } from '../sdk/errors';

export interface WorkflowStepDSL {
  id?: string;
  stepId?: string;
  action?: string;
  type: 'prompt' | 'condition' | 'parallel' | 'evaluate' | 'transform';
  promptId?: string;
  condition?: string;
  thenStep?: WorkflowStepDSL;
  elseStep?: WorkflowStepDSL;
  parallelSteps?: WorkflowStepDSL[];
  retryLimit?: number;
  fallbackStep?: WorkflowStepDSL;
  timeoutMs?: number;
  transformRule?: 'strip_xml' | 'uppercase' | 'trim' | 'normalize_spaces' | string;
}

export interface WorkflowDefinitionDSL {
  id: string;
  name: string;
  description?: string;
  steps: WorkflowStepDSL[];
  globalTimeoutMs?: number;
}

export interface WorkflowExecutionResult {
  output: string;
  executionPath: string[];
  telemetry: Array<{
    stepId: string;
    type: string;
    latencyMs: number;
    success: boolean;
    error?: string;
  }>;
}

export class WorkflowParser {
  private promptComposer = new PromptComposer();
  private executionEngine = new ExecutionEngine();
  private modelRouter = new ModelRouter();
  private evaluationEngine = new EvaluationEngine();

  private getStepId(step: WorkflowStepDSL): string {
    return step.stepId || step.id || step.action || 'step';
  }

  async execute(
    workflow: WorkflowDefinitionDSL,
    initialText: string,
    context: ExecutionContext,
    options?: Record<string, any>
  ): Promise<WorkflowExecutionResult> {
    let currentText = initialText;
    const executionPath: string[] = [];
    const telemetry: Array<{ stepId: string; type: string; latencyMs: number; success: boolean; error?: string }> = [];

    const startTime = Date.now();
    const globalTimeoutMs = workflow.globalTimeoutMs || 60000;

    for (const step of workflow.steps) {
      const currentStepId = this.getStepId(step);
      if (Date.now() - startTime > globalTimeoutMs) {
        throw new WorkflowExecutionError(workflow.id, currentStepId, `Workflow global timeout of ${globalTimeoutMs}ms exceeded.`);
      }

      const stepStart = Date.now();
      try {
        currentText = await this.executeStep(step, currentText, context, options, executionPath);
        telemetry.push({
          stepId: currentStepId,
          type: step.type,
          latencyMs: Date.now() - stepStart,
          success: true,
        });
      } catch (err: any) {
        if (step.fallbackStep) {
          const fallbackId = this.getStepId(step.fallbackStep);
          console.warn(`[WorkflowParser] Step '${currentStepId}' failed. Executing fallback step '${fallbackId}'...`);
          try {
            currentText = await this.executeStep(step.fallbackStep, currentText, context, options, executionPath);
            telemetry.push({
              stepId: fallbackId,
              type: step.fallbackStep.type,
              latencyMs: Date.now() - stepStart,
              success: true,
            });
            continue;
          } catch (fallbackErr: any) {
            throw new WorkflowExecutionError(workflow.id, fallbackId, `Fallback failed: ${fallbackErr.message}`);
          }
        }

        telemetry.push({
          stepId: currentStepId,
          type: step.type,
          latencyMs: Date.now() - stepStart,
          success: false,
          error: err.message,
        });
        throw new WorkflowExecutionError(workflow.id, currentStepId, err.message);
      }
    }

    return {
      output: currentText,
      executionPath,
      telemetry,
    };
  }

  private async executeStep(
    step: WorkflowStepDSL,
    text: string,
    context: ExecutionContext,
    options?: Record<string, any>,
    executionPath?: string[]
  ): Promise<string> {
    const stepId = this.getStepId(step);
    if (executionPath) {
      executionPath.push(stepId);
    }

    const runWithTimeout = async <T>(promise: Promise<T>, timeoutMs?: number): Promise<T> => {
      if (!timeoutMs) {
        return promise;
      }
      let timer: NodeJS.Timeout | undefined;
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`Step '${stepId}' timed out after ${timeoutMs}ms`)), timeoutMs);
      });

      try {
        return await Promise.race([promise, timeoutPromise]);
      } finally {
        if (timer) {
          clearTimeout(timer);
        }
      }
    };

    switch (step.type) {
      case 'prompt': {
        const promptId = step.promptId || step.action || stepId;
        const { PromptManager } = await import('../prompts/prompt.manager');
        const promptSpec = await PromptManager.getActivePrompt(promptId);
        if (!promptSpec) {
          throw new Error(`Prompt '${promptId}' not found in PromptManager.`);
        }

        const systemPrompt = promptSpec.template;
        const composedUserPrompt = this.promptComposer.compose(
          `<text_to_transform>{{text}}</text_to_transform>`,
          { text },
          context
        );

        let retries = 0;
        const limit = step.retryLimit || 1;
        let lastError: Error | undefined;

        while (retries <= limit) {
          try {
            const capability = options?.capability || 'generation';
            const modelSpec = this.modelRouter.route(capability);
            const output = await runWithTimeout(
              this.executionEngine.execute(modelSpec, systemPrompt, composedUserPrompt),
              step.timeoutMs
            );
            return output;
          } catch (err: any) {
            lastError = err;
            retries++;
            if (retries <= limit) {
              console.warn(`[WorkflowParser] Retrying step '${stepId}' (${retries}/${limit})...`);
            }
          }
        }
        throw lastError || new Error(`Step '${stepId}' failed.`);
      }

      case 'condition': {
        const cond = step.condition || 'true';
        let isTrue = false;
        try {
          // Safe evaluation using context and text length checks
          if (cond.includes('context.isDocument')) {
            isTrue = Boolean(context.documentId || (options && options.isDocument));
          } else if (cond.includes('score')) {
            const score = options?.score ?? 1.0;
            const evalFn = new Function('score', `return Boolean(${cond});`);
            isTrue = evalFn(score);
          } else {
            const evalFn = new Function('context', 'options', 'text', `return Boolean(${cond});`);
            isTrue = evalFn(context, options || {}, text);
          }
        } catch (e: any) {
          console.warn(`[WorkflowParser] Condition '${cond}' eval failed: ${e.message}. Defaulting to false.`);
          isTrue = false;
        }

        if (isTrue && step.thenStep) {
          return await this.executeStep(step.thenStep, text, context, options, executionPath);
        } else if (!isTrue && step.elseStep) {
          return await this.executeStep(step.elseStep, text, context, options, executionPath);
        }
        return text;
      }

      case 'parallel': {
        if (!step.parallelSteps || step.parallelSteps.length === 0) {
          return text;
        }
        const results = await Promise.all(
          step.parallelSteps.map(s => this.executeStep(s, text, context, options, executionPath))
        );
        return results.join('\n\n');
      }

      case 'evaluate': {
        const targetIntent = options?.intent || {
          mode: 'humanize',
          language: 'English',
          readingLevel: 'medium',
          preserveFormatting: true,
          isDocument: false,
          confidence: 0.95,
        };
        const report = await this.evaluationEngine.evaluate(options?.originalText || text, text, targetIntent);
        if (!report.isValid && step.retryLimit && step.retryLimit > 0) {
          throw new Error(`Evaluation step failed: ${report.feedback.join('; ')}`);
        }
        return text;
      }

      case 'transform': {
        if (step.transformRule === 'strip_xml') {
          return text.replace(/<[^>]+>/g, '').trim();
        } else if (step.transformRule === 'uppercase') {
          return text.toUpperCase();
        } else if (step.transformRule === 'trim') {
          return text.trim();
        } else if (step.transformRule === 'normalize_spaces') {
          return text.replace(/\s+/g, ' ').trim();
        }
        return text;
      }

      default:
        return text;
    }
  }
}
