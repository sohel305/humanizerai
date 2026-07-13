import OpenAI from 'openai';
import { ILlmProvider, LlmRequest, LlmResponseChunk } from '@/packages/core/contracts/provider.interface';

export class NvidiaAdapter implements ILlmProvider {
  private client: OpenAI;
  private defaultModel: string;

  constructor(apiKey?: string, defaultModel = 'deepseek-ai/deepseek-v3') {
    this.client = new OpenAI({
      baseURL: 'https://integrate.api.nvidia.com/v1',
      apiKey: apiKey || process.env.NVIDIA_API_KEY || 'placeholder',
    });
    this.defaultModel = defaultModel;
  }

  async generate(request: LlmRequest & { model?: string }): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: request.model || this.defaultModel,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 1024,
      stream: false,
    });

    return response.choices[0]?.message?.content?.trim() || '';
  }

  async *generateStream(request: LlmRequest & { model?: string }): AsyncIterable<LlmResponseChunk> {
    const stream = await this.client.chat.completions.create({
      model: request.model || this.defaultModel,
      messages: [
        { role: 'system', content: request.systemPrompt },
        { role: 'user', content: request.userPrompt },
      ],
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 1024,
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
