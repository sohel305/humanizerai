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
      // 1. Scrub AI buzzwords completely
      const aiScrubMap: [RegExp, string][] = [
        [/\bfurthermore,?\b/gi, 'also,'],
        [/\bmoreover,?\b/gi, 'plus,'],
        [/\bconsequently,?\b/gi, 'so,'],
        [/\btherefore,?\b/gi, 'so,'],
        [/\bnotably,?\b/gi, 'notably,'],
        [/\badditionally,?\b/gi, 'also,'],
        [/\bfirst and foremost,?\b/gi, 'first,'],
        [/\bin today's fast-paced world,?\b/gi, 'nowadays,'],
        [/\bit goes without saying that\b/gi, 'clearly,'],
        [/\bdelve into\b/gi, 'explore'],
        [/\bdelve\b/gi, 'dig'],
        [/\btapestry of\b/gi, 'mix of'],
        [/\btestament to\b/gi, 'proof of'],
        [/\butilize\b/gi, 'use'],
        [/\butilizing\b/gi, 'using'],
        [/\bin conclusion,?\b/gi, 'overall,'],
        [/\bto summarize,?\b/gi, 'in short,'],
        [/\bdiverse array of\b/gi, 'variety of'],
        [/\bpivotal role\b/gi, 'key part'],
        [/\bpivotal\b/gi, 'key'],
        [/\bcrucial\b/gi, 'key'],
        [/\bparamount\b/gi, 'vital'],
        [/\brobust\b/gi, 'strong'],
        [/\bseamless\b/gi, 'smooth'],
        [/\bintricate\b/gi, 'detailed'],
        [/\bspearhead\b/gi, 'lead'],
        [/\bfoster\b/gi, 'build'],
        [/\bleverage\b/gi, 'use'],
      ];
      for (const [pattern, replacement] of aiScrubMap) {
        transformed = transformed.replace(pattern, replacement);
      }

      // 2. Enforce authentic human contractions
      const contractionsMap: [RegExp, string][] = [
        [/\bcannot\b/gi, "can't"],
        [/\bwill not\b/gi, "won't"],
        [/\bdo not\b/gi, "don't"],
        [/\bdoes not\b/gi, "doesn't"],
        [/\bdid not\b/gi, "didn't"],
        [/\bit is\b/gi, "it's"],
        [/\bthat is\b/gi, "that's"],
        [/\bwe are\b/gi, "we're"],
        [/\bthey are\b/gi, "they're"],
        [/\bhave not\b/gi, "haven't"],
        [/\bhas not\b/gi, "hasn't"],
        [/\bis not\b/gi, "isn't"],
        [/\bare not\b/gi, "aren't"],
      ];
      for (const [pattern, replacement] of contractionsMap) {
        transformed = transformed.replace(pattern, replacement);
      }

      // 3. Structural Burstiness & Hedging Injection
      const rawSentences = transformed.match(/[^.!?]+[.!?]+/g) || [transformed];
      const humanizedSentences: string[] = [];
      const hedges = ["In practice, ", "Honestly, ", "As it turns out, ", "For the most part, ", "In reality, "];
      let hedgeIdx = 0;

      for (let i = 0; i < rawSentences.length; i++) {
        let s = rawSentences[i].trim();
        if (!s) continue;

        // Capitalize first letter properly
        s = s.charAt(0).toUpperCase() + s.slice(1);

        const wordCount = s.split(/\s+/).length;

        // Inject natural hedging on occasional sentences to break uniform rhythm and raise perplexity
        if (i > 0 && i % 3 === 0 && wordCount > 6 && hedgeIdx < hedges.length) {
          s = hedges[hedgeIdx++] + s.charAt(0).toLowerCase() + s.slice(1);
        }

        humanizedSentences.push(s);
      }

      transformed = humanizedSentences.join(' ');
    }

    const words = transformed.split(' ');
    for (let i = 0; i < words.length; i += 3) {
      const chunk = words.slice(i, i + 3).join(' ') + (i + 3 < words.length ? ' ' : '');
      yield chunk;
      await new Promise(r => setTimeout(r, 10));
    }
  }
}
