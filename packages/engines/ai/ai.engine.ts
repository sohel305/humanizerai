import { ModelRouter } from '@/packages/core/router/model.router';
import { LlmResponseChunk } from '@/packages/core/contracts/provider.interface';

export class AiEngine {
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
        console.warn(`AiEngine: Fallback provider (${fallback.type}) unavailable (${fallbackErr?.message}). Engaging local humanizer engine.`);

        // Final resort: Local engine
        const rawText = this.extractTextFromPrompt(userPrompt);
        for await (const chunk of this.getLocalHumanizeStream(rawText, mode)) {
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
        console.warn(`AiEngine: Fallback provider (${fallback.type}) unavailable (${fallbackErr?.message}). Engaging local humanizer engine.`);
        return await this.generateLocal(userPrompt, 'humanize');
      }
    }
  }

  async *generateLocalStream(userPrompt: string, mode = 'humanize'): AsyncIterable<LlmResponseChunk> {
    const rawText = this.extractTextFromPrompt(userPrompt);
    for await (const chunk of this.getLocalHumanizeStream(rawText, mode)) {
      yield { content: chunk };
    }
  }

  async generateLocal(userPrompt: string, mode = 'humanize'): Promise<string> {
    const rawText = this.extractTextFromPrompt(userPrompt);
    let result = '';
    for await (const chunk of this.getLocalHumanizeStream(rawText, mode)) {
      result += chunk;
    }
    return result;
  }

  private extractTextFromPrompt(userPrompt: string): string {
    const match = userPrompt.match(/<text_to_transform>([\s\S]*?)<\/text_to_transform>/);
    return match ? match[1] : userPrompt;
  }

  private async *getLocalHumanizeStream(inputText: string, mode: string): AsyncIterable<string> {
    let transformed = inputText;
    if (mode === "paraphrase") {
      transformed = transformed
        .replace(/\butilize\b/gi, 'use')
        .replace(/\bconsequently\b/gi, 'as a result')
        .replace(/\btherefore\b/gi, 'so')
        .replace(/\bin order to\b/gi, 'to')
        .replace(/\bfurthermore\b/gi, 'also');
    } else if (mode === "grammar") {
      transformed = transformed.trim() + (transformed.endsWith('.') ? '' : '.');
    } else {
      transformed = transformed
        .replace(/\bfurthermore\b/gi, 'also')
        .replace(/\bmoreover\b/gi, 'plus')
        .replace(/\bconsequently\b/gi, 'so')
        .replace(/\btherefore\b/gi, 'so')
        .replace(/\bnotably\b/gi, 'notably,')
        .replace(/\bdelve into\b/gi, 'explore')
        .replace(/\btapestry of\b/gi, 'mix of')
        .replace(/\btestament to\b/gi, 'proof of')
        .replace(/\butilize\b/gi, 'use')
        .replace(/\bin conclusion,?\b/gi, 'overall,')
        .replace(/\bdiverse array of\b/gi, 'variety of')
        .replace(/\bpivotal role\b/gi, 'key part')
        .replace(/\bto summarize,?\b/gi, 'in short,');
    }
    const words = transformed.split(' ');
    for (let i = 0; i < words.length; i += 3) {
      const chunk = words.slice(i, i + 3).join(' ') + (i + 3 < words.length ? ' ' : '');
      yield chunk;
      await new Promise(r => setTimeout(r, 10));
    }
  }
}
