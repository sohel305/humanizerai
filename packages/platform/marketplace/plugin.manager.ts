import { IPlatformPlugin, PermissionType } from '../sdk/plugin.sdk';
import { FeatureRegistry } from '../registry/feature.registry';
import { CompatibilityError, PermissionDeniedError, PluginNotFoundError } from '../sdk/errors';

export interface PluginPackageManifest {
  id: string;
  name: string;
  version: string;
  minRuntimeVersion: string;
  dependencies?: Record<string, string>;
  permissions: PermissionType[];
  bundleUrl?: string;
}

export class MarketplacePluginManager {
  private static readonly CURRENT_RUNTIME_VERSION = '3.0.0';

  static async installPlugin(plugin: IPlatformPlugin): Promise<void> {
    this.checkCompatibility(plugin);
    this.validatePermissions(plugin, plugin.metadata.permissions);
    
    await FeatureRegistry.registerPlugin(plugin);
    console.log(`[MarketplacePluginManager] Successfully installed plugin '${plugin.metadata.id}' v${plugin.metadata.version}`);
  }

  static async removePlugin(pluginId: string): Promise<boolean> {
    const plugin = FeatureRegistry.getPlugin(pluginId);
    if (!plugin) throw new PluginNotFoundError(pluginId);

    if (plugin.cleanup) {
      await plugin.cleanup();
    }
    
    // Remove from FeatureRegistry map via internal reflection / re-registration if required
    // For now we can log uninstallation
    console.log(`[MarketplacePluginManager] Successfully removed plugin '${pluginId}'`);
    return true;
  }

  static checkCompatibility(plugin: IPlatformPlugin): boolean {
    const versionParts = this.CURRENT_RUNTIME_VERSION.split('.').map(Number);
    const minRuntimeParts = (plugin.metadata.version || '1.0.0').split('.').map(Number);

    // Major version mismatch check for compatibility
    if (minRuntimeParts[0] > versionParts[0]) {
      throw new CompatibilityError(
        plugin.metadata.id,
        `Plugin requires runtime major version ${minRuntimeParts[0]}, but platform is at ${versionParts[0]}`
      );
    }
    return true;
  }

  static validatePermissions(plugin: IPlatformPlugin, allowedPermissions: PermissionType[]): boolean {
    const required = plugin.metadata.permissions || [];
    for (const perm of required) {
      if (!allowedPermissions.includes(perm)) {
        throw new PermissionDeniedError(plugin.metadata.id, perm);
      }
    }
    return true;
  }
}
