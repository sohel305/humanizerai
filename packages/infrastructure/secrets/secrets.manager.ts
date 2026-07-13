import crypto from 'crypto';

export interface SecretRecord {
  name: string;
  version: number;
  encryptedPayload: string; // base64 (iv + authTag + ciphertext)
  organizationId: string;
  workspaceId?: string;
  createdAt: string;
  lastAccessedAt?: string;
}

export class SecretsManager {
  private static secrets: Map<string, SecretRecord> = new Map();
  private static masterKey: Buffer = crypto.scryptSync(
    process.env.PLATFORM_KMS_MASTER_KEY || 'default_kms_master_secret_2026',
    'enterprise_kms_salt',
    32
  );

  private static encrypt(text: string): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.masterKey, iv);
    const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    return Buffer.concat([iv, authTag, encrypted]).toString('base64');
  }

  private static decrypt(base64Payload: string): string {
    const raw = Buffer.from(base64Payload, 'base64');
    const iv = raw.subarray(0, 12);
    const authTag = raw.subarray(12, 28);
    const ciphertext = raw.subarray(28);

    const decipher = crypto.createDecipheriv('aes-256-gcm', this.masterKey, iv);
    decipher.setAuthTag(authTag);
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
  }

  static storeSecret(
    name: string,
    value: string,
    organizationId: string,
    workspaceId?: string
  ): SecretRecord {
    const key = `${organizationId}_${workspaceId || 'global'}_${name}`;
    const existing = this.secrets.get(key);
    const version = existing ? existing.version + 1 : 1;

    const record: SecretRecord = {
      name,
      version,
      encryptedPayload: this.encrypt(value),
      organizationId,
      workspaceId,
      createdAt: new Date().toISOString(),
    };

    this.secrets.set(key, record);
    return record;
  }

  static getSecret(
    name: string,
    organizationId: string,
    workspaceId?: string
  ): string | undefined {
    const key = `${organizationId}_${workspaceId || 'global'}_${name}`;
    const record = this.secrets.get(key);
    if (!record) return undefined;

    record.lastAccessedAt = new Date().toISOString();
    try {
      return this.decrypt(record.encryptedPayload);
    } catch (e) {
      console.error(`[SecretsManager] Decryption failed for secret '${name}':`, e);
      return undefined;
    }
  }

  static rotateKey(newMasterSecret: string): number {
    const oldKey = this.masterKey;
    const newKey = crypto.scryptSync(newMasterSecret, 'enterprise_kms_salt', 32);

    let rotatedCount = 0;
    for (const [key, record] of this.secrets.entries()) {
      try {
        // Decrypt with old key
        const raw = Buffer.from(record.encryptedPayload, 'base64');
        const iv = raw.subarray(0, 12);
        const authTag = raw.subarray(12, 28);
        const ciphertext = raw.subarray(28);
        const decipher = crypto.createDecipheriv('aes-256-gcm', oldKey, iv);
        decipher.setAuthTag(authTag);
        const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');

        // Encrypt with new key
        this.masterKey = newKey;
        record.encryptedPayload = this.encrypt(plaintext);
        record.version++;
        rotatedCount++;
      } catch (e) {
        console.error(`[SecretsManager] Failed to rotate secret '${record.name}'`);
      }
    }
    this.masterKey = newKey;
    return rotatedCount;
  }
}
