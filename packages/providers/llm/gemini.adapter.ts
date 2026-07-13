import OpenAI from 'openai';
import { ILlmProvider, LlmRequest, LlmResponseChunk } from '@/packages/core/contracts/provider.interface';

export class GeminiAdapter implements ILlmProvider {
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey?: string, defaultModel = 'gemini-2.0-flash') {
    this.client = new OpenAI({
      baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
      apiKey: apiKey || process.env.GEMINI_API_KEY || 'placeholder',
      timeout: 30000,
      maxRetries: 2,
    });
    this.defaultModel = defaultModel;
  }

  private normalizeModel(model?: string): string {
    if (!model) return this.defaultModel;
    if (model.includes('gemini-2.0-flash')) return 'gemini-2.0-flash';
    if (model.includes('gemini-1.5-pro')) return 'gemini-1.5-pro';
    if (model.includes('gemini-1.5-flash')) return 'gemini-1.5-flash';
    return model.replace(/^models\//, '');
  }

  async generate(request: LlmRequest & { model?: string }): Promise<string> {
    const targetModel = this.normalizeModel(request.model);
    const response = await this.client.chat.completions.create({
      model: targetModel,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 2048,
      stream: false,
    });

    return response.choices[0]?.message?.content?.trim() || '';
  }

  async *generateStream(request: LlmRequest & { model?: string }): AsyncIterable<LlmResponseChunk> {
    const targetModel = this.normalizeModel(request.model);
    const stream = await this.client.chat.completions.create({
      model: targetModel,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 2048,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices?.[0]?.delta?.content;
      if (content) {
        yield { content };
      }
    }
  }
}
