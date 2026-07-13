import { ModelRoutingSpec } from './types';
import { NvidiaAdapter } from '@/packages/providers/llm/nvidia.adapter';
import { GeminiAdapter } from '@/packages/providers/llm/gemini.adapter';
import { ModelRouter } from './model.router';
import { AiEngine } from '@/packages/engines/ai/ai.engine';

export class ExecutionEngine {
  private nvidiaAdapter = new NvidiaAdapter();
  private geminiAdapter = new GeminiAdapter();
  private modelRouter = new ModelRouter();
  private aiEngine = new AiEngine();

  async execute(spec: ModelRoutingSpec, systemPrompt: string, userPrompt: string): Promise<string> {
    const provider = spec.provider === 'nvidia' ? this.nvidiaAdapter : this.geminiAdapter;
    try {
      return await provider.generate({
        systemPrompt,
        userPrompt,
        model: spec.modelId,
      });
    } catch (err: any) {
      console.error(`ExecutionEngine: Provider (${spec.provider}) failed on model ${spec.modelId}:`, err?.message);

      const fallbackSpec = this.modelRouter.handleFallback(spec.provider);
      const fallbackProvider = fallbackSpec.provider === 'nvidia' ? this.nvidiaAdapter : this.geminiAdapter;

      console.log(`ExecutionEngine: Attempting fallback to ${fallbackSpec.provider} using model ${fallbackSpec.modelId}`);
      try {
        return await fallbackProvider.generate({
          systemPrompt,
          userPrompt,
          model: fallbackSpec.modelId,
        });
      } catch (fallbackErr: any) {
        console.error('ExecutionEngine: Remote fallbacks failed, switching to local AiEngine transformation:', fallbackErr?.message);
        return await this.aiEngine.generate(systemPrompt, userPrompt);
      }
    }
  }

  async *executeStream(spec: ModelRoutingSpec, systemPrompt: string, userPrompt: string): AsyncIterable<string> {
    const provider = spec.provider === 'nvidia' ? this.nvidiaAdapter : this.geminiAdapter;
    try {
      const stream = provider.generateStream({
        systemPrompt,
        userPrompt,
        model: spec.modelId,
      });
      for await (const chunk of stream) {
        if (chunk.content) {
          yield chunk.content;
        }
      }
      return;
    } catch (err: any) {
      console.error(`ExecutionEngine: Streaming failed on (${spec.provider}):`, err?.message);

      const fallbackSpec = this.modelRouter.handleFallback(spec.provider);
      const fallbackProvider = fallbackSpec.provider === 'nvidia' ? this.nvidiaAdapter : this.geminiAdapter;

      console.log(`ExecutionEngine: Streaming fallback to ${fallbackSpec.provider}`);
      try {
        const stream = fallbackProvider.generateStream({
          systemPrompt,
          userPrompt,
          model: fallbackSpec.modelId,
        });
        for await (const chunk of stream) {
          if (chunk.content) {
            yield chunk.content;
          }
        }
      } catch (fallbackErr: any) {
        console.error('ExecutionEngine: Remote streaming fallbacks failed, switching to local AiEngine transformation:', fallbackErr?.message);
        const stream = this.aiEngine.generateStream(systemPrompt, userPrompt);
        for await (const chunk of stream) {
          if (chunk.content) {
            yield chunk.content;
          }
        }
      }
    }
  }
}
