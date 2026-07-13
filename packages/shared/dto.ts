export interface HumanizeRequestDto {
  text: string;
  mode?: 'humanize' | 'paraphrase' | 'grammar' | 'tone';
  tone?: 'formal' | 'friendly' | 'concise' | 'professional' | 'persuasive' | 'casual';
}

export interface DetectTextRequestDto {
  text: string;
}

export interface DocumentCheckoutRequestDto {
  orderId: string;
  wordCount: number;
}

export interface HumanizeDocRequestDto {
  orderId: string;
  razorpayPaymentId: string;
  razorpayOrderId: string;
  razorpaySignature: string;
  scoredSentences: Array<{ sentence: string; score: number; label: string }>;
  fullText: string;
  fileType: string;
}
