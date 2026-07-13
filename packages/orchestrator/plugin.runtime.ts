import { IPlugin, WorkflowDefinition } from './types';

export class PluginRuntime {
  private static plugins: Map<string, IPlugin> = new Map();

  static async register(plugin: IPlugin): Promise<void> {
    await plugin.initialize();
    this.plugins.set(plugin.id, plugin);
    console.log(`Registered plugin: ${plugin.name} (${plugin.id})`);
  }

  static get(pluginId: string): IPlugin | undefined {
    return this.plugins.get(pluginId);
  }

  static list(): IPlugin[] {
    return Array.from(this.plugins.values());
  }

  static initializeCorePlugins() {
    this.plugins.set('humanize', {
      id: 'humanize',
      name: 'Humanizer Plugin',
      type: 'writing-tool',
      async initialize() {},
      workflow: {
        id: 'humanize_flow',
        steps: ['grammar', 'simplify', 'humanize', 'naturalize', 'evaluate', 'format'],
        retryLimit: 2,
      }
    });

    this.plugins.set('grammar', {
      id: 'grammar',
      name: 'Grammar Checker Plugin',
      type: 'writing-tool',
      async initialize() {},
      workflow: {
        id: 'grammar_flow',
        steps: ['grammar', 'format'],
        retryLimit: 1,
      }
    });

    this.plugins.set('paraphrase', {
      id: 'paraphrase',
      name: 'Paraphrase Plugin',
      type: 'writing-tool',
      async initialize() {},
      workflow: {
        id: 'paraphrase_flow',
        steps: ['simplify', 'format'],
        retryLimit: 1,
      }
    });

    this.plugins.set('tone', {
      id: 'tone',
      name: 'Tone Changer Plugin',
      type: 'writing-tool',
      async initialize() {},
      workflow: {
        id: 'tone_flow',
        steps: ['tone', 'naturalize', 'format'],
        retryLimit: 1,
      }
    });
  }
}

PluginRuntime.initializeCorePlugins();
