import { GoldenDatasetManager, GoldenDatasetCase } from '../datasets/golden.dataset';
import { EnterpriseEventBus } from '@/packages/infrastructure/event-bus/event.bus';

export interface UserFeedbackRecord {
  feedbackId: string;
  userId?: string;
  workflowId: string;
  promptVersion: string;
  input: string;
  output: string;
  rating: 'thumbs_up' | 'thumbs_down';
  correctionText?: string;
  isRegeneration?: boolean;
  timestamp: string;
}

export interface RegenerationMetrics {
  totalSessions: number;
  totalRegenerations: number;
  regenerationRatePercent: number;
  topRegeneratedWorkflows: Array<{ workflowId: string; regens: number }>;
}

export class HumanFeedbackEngine {
  private static feedbackStore: Map<string, UserFeedbackRecord> = new Map();
  private static regenCounter: Map<string, number> = new Map();
  private static totalInferenceCount = 0;

  static recordFeedback(record: Omit<UserFeedbackRecord, 'feedbackId' | 'timestamp'>): UserFeedbackRecord {
    const feedbackId = `fdb_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const fullRecord: UserFeedbackRecord = {
      ...record,
      feedbackId,
      timestamp: new Date().toISOString(),
    };

    this.feedbackStore.set(feedbackId, fullRecord);

    if (record.isRegeneration) {
      const current = this.regenCounter.get(record.workflowId) || 0;
      this.regenCounter.set(record.workflowId, current + 1);
    }

    // Automatic Golden Dataset Ingestion for verified human corrections
    if (record.rating === 'thumbs_down' && record.correctionText && record.correctionText.length > 10) {
      const candidate: GoldenDatasetCase = {
        caseId: `gld_fdb_${Date.now()}`,
        category: (record.workflowId as any) || 'humanize',
        difficulty: 'hard',
        input: record.input,
        expectedOutput: record.correctionText,
        referenceScore: 98.0,
        metadata: {
          source: 'HumanFeedbackEngine (User Correction)',
          originalFailedOutput: record.output,
          userId: record.userId,
        },
      };

      GoldenDatasetManager.addCase('v1.0.0', candidate);
      EnterpriseEventBus.publish('CorrectionIngestedToGoldenDataset', { feedbackId, caseId: candidate.caseId }).catch(() => {});
    }

    return fullRecord;
  }

  static trackInference(workflowId: string, isRegeneration = false): void {
    this.totalInferenceCount++;
    if (isRegeneration) {
      const current = this.regenCounter.get(workflowId) || 0;
      this.regenCounter.set(workflowId, current + 1);
    }
  }

  static getRegenerationMetrics(): RegenerationMetrics {
    let totalRegens = 0;
    const list: Array<{ workflowId: string; regens: number }> = [];

    for (const [wId, count] of this.regenCounter.entries()) {
      totalRegens += count;
      list.push({ workflowId: wId, regens: count });
    }

    list.sort((a, b) => b.regens - a.regens);
    const rate = this.totalInferenceCount > 0 ? Math.round((totalRegens / this.totalInferenceCount) * 100) : 0;

    return {
      totalSessions: this.totalInferenceCount,
      totalRegenerations: totalRegens,
      regenerationRatePercent: rate,
      topRegeneratedWorkflows: list.slice(0, 5),
    };
  }

  static listFeedback(rating?: 'thumbs_up' | 'thumbs_down'): UserFeedbackRecord[] {
    const all = Array.from(this.feedbackStore.values());
    return rating ? all.filter(f => f.rating === rating) : all;
  }
}
