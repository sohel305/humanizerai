import { PromptRegistry } from '@/packages/prompts/registry';
import { PromptVersionNotFoundError } from '../sdk/errors';

export type PromptStatus = 'draft' | 'active' | 'deprecated' | 'ab_testing';

export interface PromptVersionSpec {
  id: string;
  version: string;
  createdBy: string;
  createdAt: string;
  template: string;
  variables: string[];
  evaluationScore: number;
  status: PromptStatus;
  abTestWeight?: number; // 0 to 1 ratio for A/B routing
  environmentOverrides?: Record<string, string>;
}

export interface PromptHistoryRecord {
  id: string;
  versions: PromptVersionSpec[];
  activeVersion: string;
  abTestVersions?: string[];
}

export class PromptManager {
  private static prompts: Map<string, PromptHistoryRecord> = new Map();

  static registerPrompt(spec: PromptVersionSpec): void {
    let history = this.prompts.get(spec.id);
    if (!history) {
      history = {
        id: spec.id,
        versions: [],
        activeVersion: spec.version,
      };
      this.prompts.set(spec.id, history);
    }

    const index = history.versions.findIndex(v => v.version === spec.version);
    if (index >= 0) {
      history.versions[index] = spec;
    } else {
      history.versions.push(spec);
    }

    if (spec.status === 'active') {
      history.activeVersion = spec.version;
    }

    if (spec.status === 'ab_testing') {
      if (!history.abTestVersions) {
        history.abTestVersions = [];
      }
      if (!history.abTestVersions.includes(spec.version)) {
        history.abTestVersions.push(spec.version);
      }
    }
  }

  static async getActivePrompt(promptId: string): Promise<PromptVersionSpec | undefined> {
    const history = this.prompts.get(promptId);
    if (!history) {
      const legacy = PromptRegistry.get(promptId);
      if (legacy) {
        return {
          id: legacy.id,
          version: legacy.version || '1.0.0',
          createdBy: 'system (legacy)',
          createdAt: new Date().toISOString(),
          template: legacy.template,
          variables: ['text'],
          evaluationScore: 90,
          status: 'active',
        };
      }
      return undefined;
    }

    if (history.abTestVersions && history.abTestVersions.length > 0) {
      const activeSpec = history.versions.find(v => v.version === history.activeVersion);
      // Select candidate A/B variant based on configured weights
      for (const abVersion of history.abTestVersions) {
        const abSpec = history.versions.find(v => v.version === abVersion);
        if (abSpec && abSpec.abTestWeight !== undefined) {
          if (Math.random() <= abSpec.abTestWeight) {
            return this.applyEnvironmentOverrides(abSpec);
          }
        }
      }
      if (Math.random() > 0.5 && history.abTestVersions[0]) {
        const abSpec = history.versions.find(v => v.version === history.abTestVersions![0]);
        if (abSpec) {
          return this.applyEnvironmentOverrides(abSpec);
        }
      }
      if (activeSpec) {
        return this.applyEnvironmentOverrides(activeSpec);
      }
    }

    const activeSpec = history.versions.find(v => v.version === history.activeVersion);
    if (!activeSpec) {
      return undefined;
    }

    return this.applyEnvironmentOverrides(activeSpec);
  }

  static getVersion(promptId: string, version: string): PromptVersionSpec | undefined {
    const history = this.prompts.get(promptId);
    if (!history) {
      throw new PromptVersionNotFoundError(promptId, version);
    }
    const spec = history.versions.find(v => v.version === version);
    if (!spec) {
      throw new PromptVersionNotFoundError(promptId, version);
    }
    return this.applyEnvironmentOverrides(spec);
  }

  static rollbackPrompt(promptId: string, targetVersion: string): PromptVersionSpec {
    const history = this.prompts.get(promptId);
    if (!history) {
      throw new PromptVersionNotFoundError(promptId, targetVersion);
    }

    const targetSpec = history.versions.find(v => v.version === targetVersion);
    if (!targetSpec) {
      throw new PromptVersionNotFoundError(promptId, targetVersion);
    }

    history.versions.forEach(v => {
      if (v.version === history.activeVersion) {
        v.status = 'deprecated';
      }
      if (v.version === targetVersion) {
        v.status = 'active';
      }
    });

    history.activeVersion = targetVersion;
    console.log(`[PromptManager] Rolled back prompt '${promptId}' to version ${targetVersion}`);
    return targetSpec;
  }

  static recordEvaluation(promptId: string, version: string, score: number): void {
    const history = this.prompts.get(promptId);
    if (!history) {
      return;
    }
    const spec = history.versions.find(v => v.version === version);
    if (spec) {
      spec.evaluationScore = Math.round(spec.evaluationScore * 0.7 + score * 0.3);
    }
  }

  static listPrompts(): PromptHistoryRecord[] {
    return Array.from(this.prompts.values());
  }

  static getHistory(promptId: string): PromptHistoryRecord | undefined {
    return this.prompts.get(promptId);
  }

  private static applyEnvironmentOverrides(spec: PromptVersionSpec): PromptVersionSpec {
    const envKey = `PROMPT_OVERRIDE_${spec.id.toUpperCase()}`;
    if (process.env[envKey]) {
      return {
        ...spec,
        template: process.env[envKey]!,
        variables: spec.variables,
      };
    }

    if (spec.environmentOverrides) {
      const nodeEnv = process.env.NODE_ENV || 'development';
      if (spec.environmentOverrides[nodeEnv]) {
        return {
          ...spec,
          template: spec.environmentOverrides[nodeEnv],
        };
      }
    }

    return spec;
  }

  static initializeDefaults() {
    this.registerPrompt({
      id: 'humanize',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a high-fidelity language naturalization engine. Rewrite the text inside <text_to_transform> tags to read with human-level cadence, natural transitions, and authentic phrasing based on Wikipedia Signs of AI writing guidelines. Eliminate buzzwords (delve, tapestry, crucial, robust, seamless, pivotal) and stiff transition phrases (Furthermore, Moreover). Use contractions naturally. Output ONLY the transformed text.`,
      variables: ['text'],
      evaluationScore: 95,
      status: 'active',
    });

    this.registerPrompt({
      id: 'grammar',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a precision syntax and grammar engine. Correct all spelling, punctuation, and grammatical errors in the text inside <text_to_transform> tags without altering the author's voice or intention. Output ONLY the corrected text.`,
      variables: ['text'],
      evaluationScore: 98,
      status: 'active',
    });

    this.registerPrompt({
      id: 'tone_formal',
      version: '2.0.0',
      createdBy: 'Chief Platform Architect',
      createdAt: new Date().toISOString(),
      template: `You are a professional tone modulation engine. Elevate the register of the text inside <text_to_transform> tags into formal, authoritative, executive prose while preserving every factual nuance. Output ONLY the rewritten text.`,
      variables: ['text'],
      evaluationScore: 94,
      status: 'active',
    });
  }
}

PromptManager.initializeDefaults();
