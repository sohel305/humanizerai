import { IntentEngine } from './intent.engine';
import { ContextEngine } from './context.engine';
import { UserMemoryEngine } from './memory.engine';
import { PluginRuntime } from './plugin.runtime';
import { CapabilityRouter } from './capability.router';
import { ModelRouter } from './model.router';
import { PromptComposer } from './prompt.composer';
import { ExecutionEngine } from './execution.engine';
import { EvaluationEngine } from './evaluation.engine';
import { ResponseFormatter } from './response.formatter';
import { AnalyticsEngine } from './analytics.engine';
import { CostOptimizer } from './cost.optimizer';
import { LlmResponseChunk } from '../core/contracts/provider.interface';

export class AiOrchestrator {
  private intentEngine = new IntentEngine();
  private contextEngine = new ContextEngine();
  private memoryEngine = new UserMemoryEngine();
  private capabilityRouter = new CapabilityRouter();
  private modelRouter = new ModelRouter();
  private promptComposer = new PromptComposer();
  private executionEngine = new ExecutionEngine();
  private evaluationEngine = new EvaluationEngine();
  private responseFormatter = new ResponseFormatter();
  private analyticsEngine = new AnalyticsEngine();
  private costOptimizer = new CostOptimizer();

  async *executeStream(text: string, options?: { mode?: string; tone?: string; userId?: string }): AsyncIterable<LlmResponseChunk> {
    const startTime = Date.now();
    const userId = options?.userId;
    const mode = options?.mode || 'humanize';

    const intent = await this.intentEngine.classify(text, options);
    const context = await this.contextEngine.buildContext(userId);
    const memory = userId ? await this.memoryEngine.load(userId) : undefined;

    const plugin = PluginRuntime.get(mode);
    const workflow = plugin?.workflow || {
      id: `${mode}_default_flow`,
      steps: ['grammar', 'humanize', 'format'],
      retryLimit: 1,
    };

    const capability = this.capabilityRouter.resolve(intent);
    const modelSpec = this.modelRouter.route(capability);

    const basePrompt = intent.mode === 'tone' && intent.tone ? `tone_${intent.tone}` : intent.mode;
    const { PromptRegistry } = require('@/packages/prompts/registry');
    const promptTemplate = PromptRegistry.get(basePrompt);
    const systemPrompt = promptTemplate.template;
    
    const composedUserPrompt = this.promptComposer.compose(
      `<text_to_transform>{{text}}</text_to_transform>`,
      { text },
      context,
      memory
    );

    const inputTokens = this.costOptimizer.estimateTokens(composedUserPrompt);

    let outputText = '';
    try {
      const stream = this.executionEngine.executeStream(modelSpec, systemPrompt, composedUserPrompt);
      for await (const chunk of stream) {
        outputText += chunk;
        yield { content: chunk };
      }
    } catch (err: any) {
      console.error('Orchestrator stream run failed:', err?.message);
      yield { content: text };
    }

    const latency = Date.now() - startTime;
    const outputTokens = this.costOptimizer.estimateTokens(outputText);
    const costEstimate = this.costOptimizer.estimateCost(modelSpec.modelId, inputTokens, outputTokens);

    if (userId) {
      this.memoryEngine.learn(userId, text).catch(() => {});
    }

    this.analyticsEngine.log({
      workflowId: workflow.id,
      provider: modelSpec.provider,
      model: modelSpec.modelId,
      tokensUsed: inputTokens + outputTokens,
      costEstimate,
      latencyMs: latency,
      evaluationScore: 80,
    }).catch(() => {});
  }

  async execute(text: string, options?: { mode?: string; tone?: string; userId?: string }): Promise<string> {
    const startTime = Date.now();
    const userId = options?.userId;
    const mode = options?.mode || 'humanize';

    const intent = await this.intentEngine.classify(text, options);
    const context = await this.contextEngine.buildContext(userId);
    const memory = userId ? await this.memoryEngine.load(userId) : undefined;

    const plugin = PluginRuntime.get(mode);
    const workflow = plugin?.workflow || {
      id: `${mode}_default_flow`,
      steps: ['grammar', 'humanize', 'format'],
      retryLimit: 2,
    };

    const capability = this.capabilityRouter.resolve(intent);
    const modelSpec = this.modelRouter.route(capability);

    const basePrompt = intent.mode === 'tone' && intent.tone ? `tone_${intent.tone}` : intent.mode;
    const { PromptRegistry } = require('@/packages/prompts/registry');
    const promptTemplate = PromptRegistry.get(basePrompt);
    const systemPrompt = promptTemplate.template;
    
    const composedUserPrompt = this.promptComposer.compose(
      `<text_to_transform>{{text}}</text_to_transform>`,
      { text },
      context,
      memory
    );

    const inputTokens = this.costOptimizer.estimateTokens(composedUserPrompt);

    let outputText = '';
    let retries = 0;
    let reportScore = 100;

    while (retries <= workflow.retryLimit) {
      try {
        outputText = await this.executionEngine.execute(modelSpec, systemPrompt, composedUserPrompt);
        
        const report = await this.evaluationEngine.evaluate(text, outputText, intent);
        reportScore = Math.round(report.scores.naturalness * 100);

        if (report.isValid) {
          break;
        } else {
          retries++;
          console.warn(`Orchestrator: Evaluation failed (retrying ${retries}/${workflow.retryLimit}):`, report.feedback.join('; '));
        }
      } catch (err: any) {
        console.error('Orchestrator run failed:', err?.message);
        outputText = text;
        break;
      }
    }

    const latency = Date.now() - startTime;
    const outputTokens = this.costOptimizer.estimateTokens(outputText);
    const costEstimate = this.costOptimizer.estimateCost(modelSpec.modelId, inputTokens, outputTokens);

    const formatted = this.responseFormatter.format(outputText);

    if (userId) {
      this.memoryEngine.learn(userId, text).catch(() => {});
    }

    this.analyticsEngine.log({
      workflowId: workflow.id,
      provider: modelSpec.provider,
      model: modelSpec.modelId,
      tokensUsed: inputTokens + outputTokens,
      costEstimate,
      latencyMs: latency,
      evaluationScore: reportScore,
    }).catch(() => {});

    return formatted;
  }
}
