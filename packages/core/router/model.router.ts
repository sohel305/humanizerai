import { ILlmProvider } from '@/packages/core/contracts/provider.interface';
import { NvidiaAdapter } from '@/packages/providers/llm/nvidia.adapter';
import { GeminiAdapter } from '@/packages/providers/llm/gemini.adapter';

export class ModelRouter {
  private static nvidiaProvider = new NvidiaAdapter();
  private static geminiProvider = new GeminiAdapter();

  private static currentProviderType: 'nvidia' | 'gemini' = 'nvidia';
  private static geminiRequestCount = 0;
  private static readonly MAX_GEMINI_REQUESTS = 125;

  static getProvider(): { provider: ILlmProvider; type: 'nvidia' | 'gemini'; model?: string } {
    if (this.currentProviderType === 'gemini') {
      this.geminiRequestCount++;
      if (this.geminiRequestCount > this.MAX_GEMINI_REQUESTS) {
        console.log(`Reached ${this.MAX_GEMINI_REQUESTS} Gemini requests. Switching back to NVIDIA.`);
        this.currentProviderType = 'nvidia';
        this.geminiRequestCount = 0;
      } else {
        console.log(`Gemini Request Count: ${this.geminiRequestCount}/${this.MAX_GEMINI_REQUESTS}`);
      }
    }

    if (this.currentProviderType === 'nvidia') {
      return { provider: this.nvidiaProvider, type: 'nvidia', model: 'deepseek-ai/deepseek-v3' };
    } else {
      if (process.env.GEMINI_API_KEY) {
        return { provider: this.geminiProvider, type: 'gemini', model: 'gemini-2.0-flash' };
      } else {
        // Fallback model hosted on NVIDIA infrastructure
        return { provider: this.nvidiaProvider, type: 'nvidia', model: 'meta/llama-3.3-70b-instruct' };
      }
    }
  }

  static handleFallback(failedType: 'nvidia' | 'gemini'): { provider: ILlmProvider; type: 'nvidia' | 'gemini'; model?: string } {
    if (failedType === 'nvidia') {
      console.info('ModelRouter: Transitioning provider from NVIDIA to Gemini');
      this.currentProviderType = 'gemini';
      this.geminiRequestCount = 1;
      if (process.env.GEMINI_API_KEY) {
        return { provider: this.geminiProvider, type: 'gemini', model: 'gemini-2.0-flash' };
      } else {
        return { provider: this.nvidiaProvider, type: 'nvidia', model: 'meta/llama-3.3-70b-instruct' };
      }
    } else {
      console.info('ModelRouter: Transitioning provider from Gemini to NVIDIA');
      this.currentProviderType = 'nvidia';
      this.geminiRequestCount = 0;
      return { provider: this.nvidiaProvider, type: 'nvidia', model: 'deepseek-ai/deepseek-v3' };
    }
  }
}
