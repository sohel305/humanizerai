import { TenantContext, TenantRole } from '../tenancy/tenancy.manager';
import { PermissionDeniedError } from '@/packages/platform/sdk/errors';

export type EnterpriseResource =
  | 'workflow:execute'
  | 'plugin:install'
  | 'plugin:uninstall'
  | 'prompt:publish'
  | 'prompt:rollback'
  | 'billing:manage'
  | 'member:invite'
  | 'apikey:manage'
  | 'config:update'
  | 'document:read'
  | 'document:write';

export class RBACEngine {
  private static readonly ROLE_PERMISSIONS: Record<TenantRole, EnterpriseResource[]> = {
    owner: [
      'workflow:execute',
      'plugin:install',
      'plugin:uninstall',
      'prompt:publish',
      'prompt:rollback',
      'billing:manage',
      'member:invite',
      'apikey:manage',
      'config:update',
      'document:read',
      'document:write',
    ],
    admin: [
      'workflow:execute',
      'plugin:install',
      'plugin:uninstall',
      'prompt:publish',
      'prompt:rollback',
      'member:invite',
      'config:update',
      'document:read',
      'document:write',
    ],
    developer: [
      'workflow:execute',
      'prompt:publish',
      'document:read',
      'document:write',
    ],
    editor: [
      'workflow:execute',
      'document:read',
      'document:write',
    ],
    reviewer: [
      'workflow:execute',
      'document:read',
    ],
    viewer: [
      'document:read',
    ],
    billing_admin: [
      'billing:manage',
      'document:read',
    ],
    api_admin: [
      'apikey:manage',
      'workflow:execute',
      'document:read',
    ],
  };

  static check(ctx: TenantContext, resource: EnterpriseResource): boolean {
    const allowedResources = this.ROLE_PERMISSIONS[ctx.role] || [];
    return allowedResources.includes(resource);
  }

  static checkOrThrow(ctx: TenantContext, resource: EnterpriseResource): void {
    if (!this.check(ctx, resource)) {
      throw new PermissionDeniedError(
        `Workspace:${ctx.workspaceId}`,
        `Role '${ctx.role}' lacks permission for resource '${resource}'`
      );
    }
  }

  static getPermissions(role: TenantRole): EnterpriseResource[] {
    return this.ROLE_PERMISSIONS[role] || [];
  }
}
