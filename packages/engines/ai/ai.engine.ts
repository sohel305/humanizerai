import { ModelRouter } from '@/packages/core/router/model.router';
import { LlmResponseChunk } from '@/packages/core/contracts/provider.interface';
import { StatisticalHumanizerEngine } from './statistical.humanizer.engine';

export class AiEngine {
  private statisticalEngine = new StatisticalHumanizerEngine();

  async *generateStream(systemPrompt: string, userPrompt: string, mode = 'humanize'): AsyncIterable<LlmResponseChunk> {
    const active = ModelRouter.getProvider();

    try {
      const stream = active.provider.generateStream({
        systemPrompt,
        userPrompt,
        model: active.model,
      });

      for await (const chunk of stream) {
        yield chunk;
      }
      return;
    } catch (err: any) {
      const fallback = ModelRouter.handleFallback(active.type);
      console.warn(`AiEngine: Primary provider (${active.type}) unavailable (${err?.message}), switching to ${fallback.type}`);
      try {
        const fallbackStream = fallback.provider.generateStream({
          systemPrompt,
          userPrompt,
          model: fallback.model,
        });

        for await (const chunk of fallbackStream) {
          yield chunk;
        }
        return;
      } catch (fallbackErr: any) {
        console.warn(`AiEngine: Fallback provider (${fallback.type}) unavailable (${fallbackErr?.message}). Engaging local zero-latency StatisticalHumanizer engine.`);

        // Final resort: Local zero-latency statistical engine
        const rawText = this.extractTextFromPrompt(userPrompt);
        for await (const chunk of this.statisticalEngine.humanizeStream(rawText, mode)) {
          yield { content: chunk };
        }
      }
    }
  }

  async generate(systemPrompt: string, userPrompt: string, model?: string): Promise<string> {
    const active = ModelRouter.getProvider();

    try {
      return await active.provider.generate({
        systemPrompt,
        userPrompt,
        model: model || active.model,
      });
    } catch (err: any) {
      const fallback = ModelRouter.handleFallback(active.type);
      console.warn(`AiEngine: Primary provider (${active.type}) unavailable (${err?.message}), switching to ${fallback.type}`);
      try {
        return await fallback.provider.generate({
          systemPrompt,
          userPrompt,
          model: model || fallback.model,
        });
      } catch (fallbackErr: any) {
        console.warn(`AiEngine: Fallback provider (${fallback.type}) unavailable (${fallbackErr?.message}). Engaging local zero-latency StatisticalHumanizer engine.`);
        return await this.generateLocal(userPrompt, 'humanize');
      }
    }
  }

  async *generateLocalStream(userPrompt: string, mode = 'humanize'): AsyncIterable<LlmResponseChunk> {
    const rawText = this.extractTextFromPrompt(userPrompt);
    for await (const chunk of this.statisticalEngine.humanizeStream(rawText, mode)) {
      yield { content: chunk };
    }
  }

  async generateLocal(userPrompt: string, mode = 'humanize'): Promise<string> {
    const rawText = this.extractTextFromPrompt(userPrompt);
    return this.statisticalEngine.humanize(rawText, mode);
  }

  private extractTextFromPrompt(userPrompt: string): string {
    const match = userPrompt.match(/<text_to_transform>([\s\S]*?)<\/text_to_transform>/);
    return match ? match[1] : userPrompt;
  }
}
