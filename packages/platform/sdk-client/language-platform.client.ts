import { PluginMetadata } from '../sdk/plugin.sdk';

export interface LanguagePlatformClientOptions {
  apiKey?: string;
  baseUrl?: string;
}

export interface ExecuteOptions {
  tone?: string;
  isDocument?: boolean;
  formattingRules?: string[];
  documentId?: string;
  stream?: boolean;
}

export class LanguagePlatformClient {
  private baseUrl: string;
  private apiKey?: string;

  constructor(options?: LanguagePlatformClientOptions) {
    this.baseUrl = options?.baseUrl || 'http://localhost:3000/api/v1';
    this.apiKey = options?.apiKey;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  async execute(pluginId: string, text: string, options?: ExecuteOptions): Promise<any> {
    const res = await fetch(`${this.baseUrl}/execute`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        pluginId,
        text,
        options,
        stream: false,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Failed to execute plugin '${pluginId}' (status: ${res.status})`);
    }

    return data;
  }

  async *executeStream(pluginId: string, text: string, options?: ExecuteOptions): AsyncIterable<string> {
    const res = await fetch(`${this.baseUrl}/execute`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        pluginId,
        text,
        options,
        stream: true,
      }),
    });

    if (!res.ok || !res.body) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || `Stream execution failed with status ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const payload = JSON.parse(line.substring(6));
          if (payload.error) throw new Error(payload.error);
          if (payload.content) yield payload.content;
        }
      }
    }
  }

  async listPlugins(category?: string): Promise<PluginMetadata[]> {
    const url = category ? `${this.baseUrl}/plugins?category=${encodeURIComponent(category)}` : `${this.baseUrl}/plugins`;
    const res = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to list plugins');
    return data.plugins || [];
  }

  async getCapabilities(pluginId: string): Promise<string[]> {
    const plugins = await this.listPlugins();
    const found = plugins.find(p => p.id === pluginId);
    if (!found) throw new Error(`Plugin '${pluginId}' not found on platform`);
    return found.capabilities || [];
  }
}
