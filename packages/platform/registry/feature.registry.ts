import { IPlatformPlugin, PluginMetadata } from '../sdk/plugin.sdk';
import { PluginNotFoundError } from '../sdk/errors';
import fs from 'fs';
import path from 'path';

export class FeatureRegistry {
  private static plugins: Map<string, IPlatformPlugin> = new Map();

  static async registerPlugin(plugin: IPlatformPlugin): Promise<void> {
    if (plugin.initialize) {
      await plugin.initialize();
    }
    this.plugins.set(plugin.metadata.id, plugin);
    console.log(`[FeatureRegistry] Registered plugin: ${plugin.metadata.name} (${plugin.metadata.id}) [Tier: ${plugin.metadata.pricingTier}]`);
  }

  static getPlugin(pluginId: string): IPlatformPlugin | undefined {
    return this.plugins.get(pluginId);
  }

  static getPluginOrThrow(pluginId: string): IPlatformPlugin {
    const found = this.plugins.get(pluginId);
    if (!found) throw new PluginNotFoundError(pluginId);
    return found;
  }

  static listPlugins(category?: string): PluginMetadata[] {
    const all = Array.from(this.plugins.values()).map(p => p.metadata);
    if (category) {
      return all.filter(m => m.category === category);
    }
    return all;
  }

  static getCapabilities(pluginId: string): string[] {
    const plugin = this.getPluginOrThrow(pluginId);
    return plugin.metadata.capabilities;
  }

  static async discoverPlugins(rootPluginsDir = path.join(process.cwd(), 'plugins')): Promise<number> {
    try {
      const { initializeFirstPartyPlugins } = await import('@/plugins/index');
      await initializeFirstPartyPlugins();
    } catch (e: any) {
      console.warn(`[FeatureRegistry] Static first-party plugin loader notice: ${e.message}`);
    }

    if (!fs.existsSync(rootPluginsDir)) {
      console.log(`[FeatureRegistry] Directory ${rootPluginsDir} does not exist. Skipping discovery.`);
      return 0;
    }

    const entries = fs.readdirSync(rootPluginsDir, { withFileTypes: true });
    let discoveredCount = 0;

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const pluginDir = path.join(rootPluginsDir, entry.name);
        const pluginJsonPath = path.join(pluginDir, 'plugin.json');
        
        if (fs.existsSync(pluginJsonPath)) {
          try {
            const rawJson = fs.readFileSync(pluginJsonPath, 'utf8');
            const manifest = JSON.parse(rawJson);

            // If this plugin is not already registered via first-party static loader, register it from manifest
            if (manifest.id && !this.plugins.has(manifest.id)) {
              // Try loading workflow json if exists
              let workflowDef = { id: `${manifest.id}_workflow`, name: manifest.name, steps: [] };
              const workflowJsonPath = path.join(pluginDir, 'workflow.json');
              if (fs.existsSync(workflowJsonPath)) {
                workflowDef = JSON.parse(fs.readFileSync(workflowJsonPath, 'utf8'));
              }

              const pluginInstance: IPlatformPlugin = {
                metadata: manifest,
                workflow: workflowDef,
                prompts: new Map(),
              };
              await this.registerPlugin(pluginInstance);
              discoveredCount++;
            }
          } catch (err: any) {
            console.warn(`[FeatureRegistry] Failed to load plugin manifest in ${entry.name}:`, err.message);
          }
        }
      }
    }

    console.log(`[FeatureRegistry] Discovered and registered ${discoveredCount} plugins.`);
    return discoveredCount;
  }
}
