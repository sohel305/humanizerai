export type TenantRole =
  | 'owner'
  | 'admin'
  | 'developer'
  | 'editor'
  | 'reviewer'
  | 'viewer'
  | 'billing_admin'
  | 'api_admin';

export interface TenantContext {
  userId: string;
  organizationId: string;
  workspaceId: string;
  projectId?: string;
  role: TenantRole;
  metadata?: Record<string, any>;
}

export interface TenantMember {
  id: string;
  userId: string;
  organizationId: string;
  workspaceId: string;
  role: TenantRole;
  joinedAt: string;
}

export interface WorkspaceConfig {
  id: string;
  organizationId: string;
  name: string;
  defaultModelTier: 'fast' | 'medium' | 'premium';
  allowedPlugins: string[];
  maxWordsPerRequestOverride?: number;
  environment: 'production' | 'staging' | 'development';
}

export class TenancyManager {
  private static workspaces: Map<string, WorkspaceConfig> = new Map([
    [
      'ws_default_prod',
      {
        id: 'ws_default_prod',
        organizationId: 'org_enterprise_default',
        name: 'Default Production Workspace',
        defaultModelTier: 'medium',
        allowedPlugins: ['humanizer', 'grammar', 'tone', 'paraphrase'],
        environment: 'production',
      },
    ],
  ]);

  private static members: Map<string, TenantMember> = new Map([
    [
      'mem_default_owner',
      {
        id: 'mem_default_owner',
        userId: 'usr_default_admin',
        organizationId: 'org_enterprise_default',
        workspaceId: 'ws_default_prod',
        role: 'owner',
        joinedAt: new Date().toISOString(),
      },
    ],
  ]);

  static resolveContext(userId: string, workspaceId = 'ws_default_prod', projectId?: string): TenantContext {
    const ws = this.workspaces.get(workspaceId);
    if (!ws) {
      throw new Error(`[TenancyManager] Workspace '${workspaceId}' does not exist or access denied.`);
    }

    // Find member role in workspace
    const memberEntry = Array.from(this.members.values()).find(
      m => m.userId === userId && m.workspaceId === workspaceId
    );

    const role: TenantRole = memberEntry ? memberEntry.role : 'viewer';

    return {
      userId,
      organizationId: ws.organizationId,
      workspaceId: ws.id,
      projectId,
      role,
      metadata: {
        environment: ws.environment,
        allowedPlugins: ws.allowedPlugins,
        defaultModelTier: ws.defaultModelTier,
      },
    };
  }

  static verifySameTenant(ctx: TenantContext, targetWorkspaceId: string, targetOrganizationId?: string): boolean {
    if (ctx.workspaceId !== targetWorkspaceId) {
      return false;
    }
    if (targetOrganizationId && ctx.organizationId !== targetOrganizationId) {
      return false;
    }
    return true;
  }

  static getWorkspaceConfig(workspaceId: string): WorkspaceConfig | undefined {
    return this.workspaces.get(workspaceId);
  }

  static registerWorkspace(config: WorkspaceConfig): void {
    this.workspaces.set(config.id, config);
  }

  static addMember(member: TenantMember): void {
    this.members.set(`${member.userId}_${member.workspaceId}`, member);
  }
}
