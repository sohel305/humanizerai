import OpenAI from 'openai';
import { ILlmProvider, LlmRequest, LlmResponseChunk } from '@/packages/core/contracts/provider.interface';

export class NvidiaAdapter implements ILlmProvider {
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey?: string, defaultModel = 'meta/llama-3.1-70b-instruct') {
    this.client = new OpenAI({
      baseURL: 'https://integrate.api.nvidia.com/v1',
      apiKey: apiKey || process.env.NVIDIA_API_KEY || 'placeholder',
      timeout: 30000,
      maxRetries: 2,
    });
    this.defaultModel = defaultModel;
  }

  private normalizeModel(model?: string): string {
    if (!model) return this.defaultModel;
    if (model === 'deepseek-v3' || model === 'deepseek' || model === 'deepseek-ai/deepseek-v3') {
      return 'meta/llama-3.1-70b-instruct';
    }
    if (model.includes('/')) return model;
    if (model === 'llama-3.1-8b') return 'meta/llama-3.1-8b-instruct';
    if (model === 'llama-3.1-70b') return 'meta/llama-3.1-70b-instruct';
    return model;
  }

  async generate(request: LlmRequest & { model?: string }): Promise<string> {
    const targetModel = this.normalizeModel(request.model);
    const response = await this.client.chat.completions.create({
      model: targetModel,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
      temperature: request.temperature ?? 0.6,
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
      temperature: request.temperature ?? 0.6,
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
