import { WorkflowDefinitionDSL } from '../dsl/workflow.dsl';
import { PromptVersionSpec } from '../prompts/prompt.manager';

export type PermissionType =
  | 'llm:generate'
  | 'memory:read'
  | 'memory:write'
  | 'document:parse'
  | 'analytics:write'
  | 'network:outbound';

export type PricingTier = 'free' | 'pro' | 'enterprise';

export interface UsageLimits {
  maxWordsPerRequest: number;
  rateLimitPerMinute: number;
  maxDailyRequests?: number;
}

export interface PluginMetadata {
  id: string;
  name: string;
  description: string;
  version: string;
  category: 'writing' | 'editing' | 'translation' | 'seo' | 'academic' | 'legal' | 'medical' | 'custom';
  author: string;
  license: string;
  capabilities: string[];
  pricingTier: PricingTier;
  limits: UsageLimits;
  permissions: PermissionType[];
  uiMetadata?: {
    icon?: string;
    badge?: string;
    formOptions?: Array<{
      key: string;
      label: string;
      type: 'select' | 'text' | 'boolean';
      options?: string[];
      defaultValue?: any;
    }>;
  };
  apiMetadata?: {
    endpoint: string;
    method: 'POST' | 'GET';
    payloadSchema?: Record<string, any>;
  };
}

export interface PluginValidationResult {
  valid: boolean;
  reason?: string;
  modifiedText?: string;
}

export interface IPlatformPlugin {
  metadata: PluginMetadata;
  workflow: WorkflowDefinitionDSL;
  prompts: Map<string, PromptVersionSpec>;
  validators?: Array<(text: string, context?: Record<string, any>) => Promise<PluginValidationResult>>;
  formatOutput?: (rawOutput: string, context?: Record<string, any>) => string;
  initialize?(): Promise<void>;
  cleanup?(): Promise<void>;
}
