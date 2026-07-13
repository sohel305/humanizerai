import { NextRequest, NextResponse } from 'next/server';
import { FeatureRegistry } from '@/packages/platform/registry/feature.registry';
import { WorkflowParser } from '@/packages/platform/dsl/workflow.dsl';
import { ContextEngine } from '@/packages/orchestrator/context.engine';
import { UserMemoryEngine } from '@/packages/orchestrator/memory.engine';
import { ContinuousImprovementEngine } from '@/packages/platform/learning/improvement.engine';
import { AiOrchestrator } from '@/packages/orchestrator/orchestrator';

const workflowParser = new WorkflowParser();
const contextEngine = new ContextEngine();
const memoryEngine = new UserMemoryEngine();
const orchestrator = new AiOrchestrator();

import { EnterpriseAiGateway } from '@/packages/infrastructure/gateway/ai.gateway';
import { SecurityPlatform } from '@/packages/infrastructure/security/security.manager';
import { TenantContext } from '@/packages/infrastructure/tenancy/tenancy.manager';

export async function POST(req: NextRequest) {
  const response = await EnterpriseAiGateway.handleRequest(req, async (body, tenantContext: TenantContext) => {
    const { pluginId = 'humanizer', text, options = {} } = body;
    const userId = tenantContext.userId;

    // Get plugin from registry
    const plugin = FeatureRegistry.getPlugin(pluginId);
    if (!plugin) {
      const err = new Error(`Plugin '${pluginId}' not found in registry. Ensure it is installed.`);
      (err as any).status = 404;
      throw err;
    }

    // Run input validators if plugin defines them
    if (plugin.validators && plugin.validators.length > 0) {
      for (const validator of plugin.validators) {
        const valRes = await validator(text, options);
        if (!valRes.valid) {
          const err = new Error(`Validation error: ${valRes.reason || 'Input rejected by plugin validator'}`);
          (err as any).status = 422;
          throw err;
        }
      }
    }

    // Execute declarative workflow DSL
    const context = await contextEngine.buildContext(userId, {
      documentId: options.documentId,
      formattingRules: options.formattingRules,
    });

    if (userId) {
      const prefs = await memoryEngine.load(userId);
      context.metadata.preferences = prefs;
    }

    const result = await workflowParser.execute(plugin.workflow, text, context, options);

    let finalOutput = result.output;
    if (plugin.formatOutput) {
      finalOutput = plugin.formatOutput(finalOutput, context.metadata);
    }

    // Record outcome into continuous learning engine
    ContinuousImprovementEngine.recordOutcome({
      workflowId: plugin.workflow.id,
      promptVersion: '2.0.0',
      provider: 'nvidia/gemini',
      modelId: 'auto-routed',
      isRegeneration: Boolean(options.isRegeneration),
      satisfaction: 'neutral',
      evaluationPass: true,
      latencyMs: 0,
    });

    if (userId) {
      memoryEngine.learn(userId, text).catch(() => {});
    }

    return {
      output: finalOutput,
      pluginId,
      telemetry: {
        executionPath: result.executionPath,
        steps: result.telemetry,
        tenantContext: {
          organizationId: tenantContext.organizationId,
          workspaceId: tenantContext.workspaceId,
          role: tenantContext.role,
        },
      },
    };
  });

  return SecurityPlatform.applyHeaders(response as NextResponse);
}

