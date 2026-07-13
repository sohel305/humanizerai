import { ExecutionContext } from './types';

export class ContextEngine {
  async buildContext(
    userId?: string,
    options?: {
      documentId?: string;
      history?: Array<{ role: 'user' | 'assistant'; content: string }>;
      formattingRules?: string[];
    }
  ): Promise<ExecutionContext> {
    const history = options?.history || [];
    const documentId = options?.documentId;
    const formattingRules = options?.formattingRules || [
      'Preserve original paragraph breaks and whitespaces.',
      'Maintain capitalization of header blocks.',
    ];

    return {
      documentId,
      history,
      formattingRules,
      metadata: {
        userId,
        timestamp: new Date().toISOString(),
      },
    };
  }
}
