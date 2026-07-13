import { WorkflowDefinitionDSL, WorkflowStepDSL } from '@/packages/platform/dsl/workflow.dsl';
import { EnterpriseEventBus } from '@/packages/infrastructure/event-bus/event.bus';

export interface WorkflowOptimizationReport {
  optimizationId: string;
  originalWorkflowId: string;
  originalStepsCount: number;
  optimizedStepsCount: number;
  removedSteps: Array<{ stepId: string; reason: string }>;
  estimatedLatencyReductionMs: number;
  estimatedTokenSavingsPercent: number;
  optimizedWorkflow: WorkflowDefinitionDSL;
}

export class WorkflowOptimizationEngine {
  private static optimizationReports: Map<string, WorkflowOptimizationReport> = new Map();

  static analyzeAndOptimize(workflow: WorkflowDefinitionDSL): WorkflowOptimizationReport {
    const optimizationId = `wop_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const originalCount = workflow.steps.length;
    const removedSteps: WorkflowOptimizationReport['removedSteps'] = [];
    const optimizedSteps: WorkflowStepDSL[] = [];

    let hasHumanizeStep = false;
    let hasParaphraseStep = false;

    // Scan steps to detect redundant intermediate passes
    for (const step of workflow.steps) {
      if (step.action === 'humanize' || step.action === 'rewrite') {
        hasHumanizeStep = true;
      }
      if (step.action === 'simplify') {
        hasParaphraseStep = true;
      }
    }

    for (let i = 0; i < workflow.steps.length; i++) {
      const step = workflow.steps[i];

      // Redundancy Rule 1: Running grammar correction right before a humanize or complete rewrite step
      // The Humanizer step inherently reconstructs prose with perfect grammar
      if (step.action === 'grammar' && (hasHumanizeStep || hasParaphraseStep) && i < workflow.steps.length - 1) {
        removedSteps.push({
          stepId: step.id,
          reason: 'Redundant grammar pre-processing pass before deep semantic rewrite/humanization step.',
        });
        continue;
      }

      // Redundancy Rule 2: Back-to-back identical action types without specific condition splits
      if (i > 0 && step.action === workflow.steps[i - 1].action && !step.condition) {
        removedSteps.push({
          stepId: step.id,
          reason: `Duplicate consecutive execution of action '${step.action}' without diverging conditional branch.`,
        });
        continue;
      }

      optimizedSteps.push(step);
    }

    const removedCount = removedSteps.length;
    const estimatedLatencyReductionMs = removedCount * 450; // ~450ms saved per eliminated network LLM call
    const estimatedTokenSavingsPercent = Math.round((removedCount / Math.max(1, originalCount)) * 100);

    const optimizedWorkflow: WorkflowDefinitionDSL = {
      ...workflow,
      id: `${workflow.id}_optimized`,
      name: `${workflow.name} (Auto-Optimized)`,
      steps: optimizedSteps,
    };

    const report: WorkflowOptimizationReport = {
      optimizationId,
      originalWorkflowId: workflow.id,
      originalStepsCount: originalCount,
      optimizedStepsCount: optimizedSteps.length,
      removedSteps,
      estimatedLatencyReductionMs,
      estimatedTokenSavingsPercent,
      optimizedWorkflow,
    };

    this.optimizationReports.set(optimizationId, report);
    if (removedCount > 0) {
      EnterpriseEventBus.publish('WorkflowOptimized', report).catch(() => {});
    }

    return report;
  }

  static getReport(optimizationId: string): WorkflowOptimizationReport | undefined {
    return this.optimizationReports.get(optimizationId);
  }
}
