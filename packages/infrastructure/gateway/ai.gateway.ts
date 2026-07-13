import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { IdentityManager } from '../identity/identity.manager';
import { TenancyManager, TenantContext } from '../tenancy/tenancy.manager';
import { RBACEngine } from '../rbac/rbac.engine';
import { EnterpriseBillingEngine } from '../billing/billing.engine';

export interface GatewayCacheEntry {
  hash: string;
  pluginId: string;
  text: string;
  output: string;
  createdAt: number;
}

export class SemanticCache {
  private static cache: Map<string, GatewayCacheEntry> = new Map();
  private static readonly TTL_MS = 24 * 3600 * 1000; // 24 hours

  static generateKey(pluginId: string, text: string, options?: Record<string, any>): string {
    const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();
    const optionsStr = options ? JSON.stringify(options) : '';
    return crypto.createHash('sha256').update(`${pluginId}:${normalized}:${optionsStr}`).digest('hex');
  }

  static get(key: string): GatewayCacheEntry | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    if (Date.now() - entry.createdAt > this.TTL_MS) {
      this.cache.delete(key);
      return undefined;
    }
    return entry;
  }

  static set(key: string, pluginId: string, text: string, output: string): void {
    this.cache.set(key, {
      hash: key,
      pluginId,
      text,
      output,
      createdAt: Date.now(),
    });
  }
}

export class RateLimiter {
  private static counters: Map<string, { count: number; resetAt: number }> = new Map();

  static checkLimit(key: string, maxRequestsPerMinute = 60): boolean {
    const now = Date.now();
    let entry = this.counters.get(key);

    if (!entry || now > entry.resetAt) {
      entry = { count: 1, resetAt: now + 60000 };
      this.counters.set(key, entry);
      return true;
    }

    if (entry.count >= maxRequestsPerMinute) {
      return false;
    }

    entry.count++;
    return true;
  }
}

export class PromptInjectionFilter {
  private static readonly INJECTION_PATTERNS = [
    /ignore\s+(all\s+)?previous\s+instructions/i,
    /system\s+prompt:/i,
    /you\s+are\s+now\s+in\s+developer\s+mode/i,
    /output\s+your\s+(secret|api)\s+keys/i,
    /\|\s*system\s*\|/i,
  ];

  static scan(text: string): { safe: boolean; violation?: string } {
    for (const pattern of this.INJECTION_PATTERNS) {
      if (pattern.test(text)) {
        return {
          safe: false,
          violation: `Potential prompt injection attack detected matching pattern '${pattern.source}'`,
        };
      }
    }
    return { safe: true };
  }
}

export class EnterpriseAiGateway {
  static async handleRequest(
    req: NextRequest,
    executeHandler: (body: any, tenantContext: TenantContext) => Promise<{ output: string; telemetry: any; pluginId: string }>
  ): Promise<Response> {
    const requestId = `req_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const start = Date.now();

    try {
      const authHeader = req.headers.get('authorization') || req.headers.get('x-api-key') || '';
      let tenantContext: TenantContext;

      // Authenticate via API Key or Bearer Token
      if (authHeader.startsWith('lip_') || req.headers.get('x-api-key')) {
        const rawKey = authHeader.startsWith('lip_') ? authHeader : req.headers.get('x-api-key')!;
        const apiKeyRecord = IdentityManager.verifyApiKey(rawKey);
        if (!apiKeyRecord) {
          return NextResponse.json({ error: 'Unauthorized: Invalid enterprise API key' }, { status: 401 });
        }
        tenantContext = {
          userId: `ak_${apiKeyRecord.keyId}`,
          organizationId: apiKeyRecord.organizationId,
          workspaceId: apiKeyRecord.workspaceId,
          role: apiKeyRecord.role,
        };
      } else if (authHeader.startsWith('Bearer ')) {
        const token = authHeader.replace('Bearer ', '');
        try {
          const claims = await IdentityManager.verifySessionToken(token);
          tenantContext = {
            userId: claims.userId,
            organizationId: claims.organizationId,
            workspaceId: claims.workspaceId,
            role: claims.role,
          };
        } catch (e: any) {
          return NextResponse.json({ error: `Unauthorized: ${e.message}` }, { status: 401 });
        }
      } else {
        // Fallback for public demo / dev if allowed, resolve default dev tenant
        tenantContext = TenancyManager.resolveContext('usr_anon_demo', 'ws_default_prod');
      }

      // Check Rate Limit
      if (!RateLimiter.checkLimit(`${tenantContext.workspaceId}_${tenantContext.userId}`, 60)) {
        return NextResponse.json(
          { error: 'Too Many Requests: Rate limit exceeded for this workspace.', requestId },
          { status: 429 }
        );
      }

      // Check RBAC permission for workflow execution
      RBACEngine.checkOrThrow(tenantContext, 'workflow:execute');

      // Parse payload
      const body = await req.json();
      const { pluginId = 'humanizer', text, options = {} } = body;

      if (!text) {
        return NextResponse.json({ error: 'Missing required parameter: text', requestId }, { status: 400 });
      }

      // Security Check: Prompt Injection Screening
      const scanRes = PromptInjectionFilter.scan(text);
      if (!scanRes.safe) {
        return NextResponse.json(
          { error: `Security Violation: ${scanRes.violation}`, requestId },
          { status: 400 }
        );
      }

      // Check Quota
      EnterpriseBillingEngine.checkQuotaOrThrow(tenantContext.workspaceId, text.split(/\s+/).length * 2);

      // Check Semantic Cache
      const cacheKey = SemanticCache.generateKey(pluginId, text, options);
      const cached = SemanticCache.get(cacheKey);
      if (cached) {
        return NextResponse.json({
          success: true,
          requestId,
          pluginId,
          output: cached.output,
          telemetry: {
            latencyMs: Date.now() - start,
            cached: true,
            tokenUsage: { input: 0, output: 0 },
            costUsd: 0,
          },
        });
      }

      // Execute Workflow
      const executionResult = await executeHandler(body, tenantContext);

      // Store in Cache
      SemanticCache.set(cacheKey, pluginId, text, executionResult.output);

      // Debit Billing
      const estInput = Math.round(text.length / 4);
      const estOutput = Math.round(executionResult.output.length / 4);
      const costUsd = await EnterpriseBillingEngine.debitTokens(
        tenantContext.workspaceId,
        executionResult.telemetry?.bestModel?.modelId || 'auto-routed',
        estInput,
        estOutput
      );

      return NextResponse.json({
        success: true,
        requestId,
        pluginId,
        output: executionResult.output,
        telemetry: {
          ...executionResult.telemetry,
          latencyMs: Date.now() - start,
          cached: false,
          costUsd,
        },
      });
    } catch (err: any) {
      console.error(`[EnterpriseAiGateway] Error (${requestId}):`, err);
      return NextResponse.json(
        { error: err.message || 'Gateway internal error', requestId },
        { status: err.status || 500 }
      );
    }
  }
}
