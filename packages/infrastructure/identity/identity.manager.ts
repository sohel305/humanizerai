import { TenantRole } from '../tenancy/tenancy.manager';
import crypto from 'crypto';

export type AuthProviderType =
  | 'email_password'
  | 'google'
  | 'github'
  | 'microsoft'
  | 'apple'
  | 'magic_link'
  | 'passkey_webauthn'
  | 'enterprise_saml'
  | 'oauth2_oidc'
  | 'api_key';

export interface IdentityClaims {
  userId: string;
  email: string;
  provider: AuthProviderType;
  organizationId: string;
  workspaceId: string;
  role: TenantRole;
  issuedAt: number;
  expiresAt: number;
  deviceSessionId?: string;
}

export interface ApiKeyRecord {
  keyId: string;
  keyHash: string;
  prefix: string;
  organizationId: string;
  workspaceId: string;
  role: TenantRole;
  createdAt: string;
  expiresAt?: string;
}

export class IdentityManager {
  private static apiKeys: Map<string, ApiKeyRecord> = new Map();
  private static readonly SECRET_KEY = process.env.PLATFORM_JWT_SECRET || 'dev_secret_key_change_in_prod_32bytes!';

  static async issueSessionToken(claims: Omit<IdentityClaims, 'issuedAt' | 'expiresAt'>, ttlSeconds = 86400): Promise<string> {
    const fullClaims: IdentityClaims = {
      ...claims,
      issuedAt: Math.floor(Date.now() / 1000),
      expiresAt: Math.floor(Date.now() / 1000) + ttlSeconds,
    };

    const payload = Buffer.from(JSON.stringify(fullClaims)).toString('base64url');
    const signature = crypto.createHmac('sha256', this.SECRET_KEY).update(payload).digest('base64url');
    return `${payload}.${signature}`;
  }

  static async verifySessionToken(token: string): Promise<IdentityClaims> {
    const parts = token.split('.');
    if (parts.length !== 2) {
      throw new Error('Invalid token structure');
    }

    const [payload, signature] = parts;
    const expectedSig = crypto.createHmac('sha256', this.SECRET_KEY).update(payload).digest('base64url');
    if (signature !== expectedSig) {
      throw new Error('Token signature verification failed');
    }

    const claims: IdentityClaims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (claims.expiresAt < Math.floor(Date.now() / 1000)) {
      throw new Error('Token has expired');
    }

    return claims;
  }

  static generateApiKey(organizationId: string, workspaceId: string, role: TenantRole = 'developer'): { rawKey: string; record: ApiKeyRecord } {
    const rawSecret = crypto.randomBytes(24).toString('hex');
    const prefix = `lip_${rawSecret.substring(0, 7)}`;
    const rawKey = `${prefix}_${rawSecret.substring(7)}`;

    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    const record: ApiKeyRecord = {
      keyId: `key_${Date.now()}`,
      keyHash,
      prefix,
      organizationId,
      workspaceId,
      role,
      createdAt: new Date().toISOString(),
    };

    this.apiKeys.set(keyHash, record);
    return { rawKey, record };
  }

  static verifyApiKey(rawKey: string): ApiKeyRecord | undefined {
    const keyHash = crypto.createHash('sha256').update(rawKey).digest('hex');
    return this.apiKeys.get(keyHash);
  }

  // Initialize a default dev API key for easy verification
  static initializeDefaults() {
    const defaultKeyHash = crypto.createHash('sha256').update('lip_dev_enterprise_secret_key_2026').digest('hex');
    this.apiKeys.set(defaultKeyHash, {
      keyId: 'key_default_dev',
      keyHash: defaultKeyHash,
      prefix: 'lip_dev',
      organizationId: 'org_enterprise_default',
      workspaceId: 'ws_default_prod',
      role: 'owner',
      createdAt: new Date().toISOString(),
    });
  }
}

IdentityManager.initializeDefaults();
