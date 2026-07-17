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
import { PromptRegistry } from '@/packages/prompts/registry';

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
    let dynamicSystemPrompt = systemPrompt;

    while (retries <= workflow.retryLimit) {
      try {
        outputText = await this.executionEngine.execute(modelSpec, dynamicSystemPrompt, composedUserPrompt);
        
        const report = await this.evaluationEngine.evaluate(text, outputText, intent);
        reportScore = Math.round(report.scores.naturalness * 100);

        if (report.isValid) {
          break;
        } else {
          retries++;
          console.warn(`Orchestrator: Evaluation failed (retrying ${retries}/${workflow.retryLimit}):`, report.feedback.join('; '));
          
          if (report.diagnosticPacket && retries <= workflow.retryLimit) {
            // Append surgical retry instructions to the system prompt
            let retryInstructions = `\n\n<surgical_retry_instructions>\nYOUR PREVIOUS ATTEMPT FAILED AI DETECTION.\n`;
            const packet = report.diagnosticPacket;
            if (packet.flaggedSentences.length > 0) {
              retryInstructions += `\nREWRITE THESE EXACT SENTENCES. THEY SOUND TOO ROBOTIC:\n`;
              packet.flaggedSentences.forEach(s => retryInstructions += `- "${s.sentence}"\n`);
            }
            if (packet.flaggedWords.length > 0) {
              retryInstructions += `\nDO NOT USE THESE WORDS:\n`;
              packet.flaggedWords.forEach(w => retryInstructions += `- ${w.word}\n`);
            }
            if (packet.structuralSignals.burstinessStdDev < 5) {
              retryInstructions += `\nYOUR SENTENCE LENGTHS ARE TOO UNIFORM (StdDev: ${packet.structuralSignals.burstinessStdDev.toFixed(1)}). You MUST mix very short fragments (3-4 words) with long compound sentences (25+ words).\n`;
            }
            if (packet.structuralSignals.contractionRate < 0.15) {
              retryInstructions += `\nUSE MORE CONTRACTIONS (e.g., can't, won't, didn't, it's).\n`;
            }
            retryInstructions += `</surgical_retry_instructions>`;
            
            dynamicSystemPrompt = systemPrompt + retryInstructions;
          }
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

    const formatted = this.responseFormatter.format(outputText, text);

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
