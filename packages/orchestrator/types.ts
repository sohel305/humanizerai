export interface UserIntent {
  mode: 'humanize' | 'paraphrase' | 'grammar' | 'tone' | 'custom' | string;
  tone?: string;
  language: string;
  readingLevel: 'easy' | 'medium' | 'academic' | string;
  preserveFormatting: boolean;
  isDocument: boolean;
  confidence: number;
}

export interface ExecutionContext {
  documentId?: string;
  history: Array<{ role: 'user' | 'assistant'; content: string }>;
  formattingRules: string[];
  metadata: Record<string, any>;
}

export type WorkflowStep = 'grammar' | 'simplify' | 'humanize' | 'naturalize' | 'tone' | 'evaluate' | 'format';

export interface WorkflowDefinition {
  id: string;
  steps: WorkflowStep[];
  retryLimit: number;
}

export type CapabilityType = 'grammar' | 'generation' | 'reasoning' | 'translation' | 'ocr' | 'vision';

export interface ModelRoutingSpec {
  modelId: string;
  provider: 'nvidia' | 'gemini';
  estimatedCost: number;
  latencyTier: 'fast' | 'medium' | 'slow';
}

export interface EvaluationReport {
  isValid: boolean;
  scores: {
    grammar: number;
    readability: number;
    naturalness: number;
    meaningPreserved: number;
    toneMatch: number;
  };
  feedback: string[];
}

export interface UserPreferences {
  writingStyle?: string;
  preferredTone?: string;
  vocabularyLevel?: string;
  sentenceLengthPreference?: 'short' | 'long' | 'varied';
}

export interface UsageTelemetry {
  workflowId: string;
  provider: string;
  model: string;
  tokensUsed: number;
  costEstimate: number;
  latencyMs: number;
  evaluationScore: number;
  errors?: string;
}

export interface IPlugin {
  id: string;
  name: string;
  type: 'writing-tool' | 'ai-provider' | 'document-processor';
  initialize(): Promise<void>;
  workflow?: WorkflowDefinition;
  promptTemplate?: string;
  validationRules?: string[];
}
