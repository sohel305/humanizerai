export interface LlmRequest {
  systemPrompt: string;
  userPrompt: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  model?: string;
}

export interface LlmResponseChunk {
  content: string;
  done?: boolean;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
  };
}

export interface ILlmProvider {
  generate(request: LlmRequest): Promise<string>;
  generateStream(request: LlmRequest): AsyncIterable<LlmResponseChunk>;
}

export interface DetectionResult {
  sentence: string;
  score: number;
  label: 'ai' | 'mixed' | 'human';
  triggers?: string[];
}

export interface DetectionReport {
  overallScore: number;
  scoredSentences: DetectionResult[];
  usedSapling: boolean;
}

export interface IDetectionProvider {
  detect(text: string): Promise<DetectionReport>;
}

export interface PaymentOrder {
  id: string;
  amount: number;
  currency: string;
}

export interface IPaymentProvider {
  createOrder(orderId: string, amount: number, currency: string): Promise<PaymentOrder>;
  verifySignature(orderId: string, paymentId: string, signature: string): boolean;
}
