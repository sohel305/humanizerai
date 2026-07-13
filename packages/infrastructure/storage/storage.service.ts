import fs from 'fs';
import path from 'path';

export type StorageCategory = 'blob' | 'vector' | 'document' | 'cache' | 'metrics' | 'logs';

export interface StorageMetadata {
  key: string;
  category: StorageCategory;
  contentType: string;
  sizeBytes: number;
  organizationId: string;
  workspaceId: string;
  createdAt: string;
  updatedAt: string;
}

export interface IStorageProvider {
  get(key: string, category: StorageCategory): Promise<Buffer | null>;
  set(key: string, data: Buffer | string, category: StorageCategory, metadata?: Partial<StorageMetadata>): Promise<StorageMetadata>;
  delete(key: string, category: StorageCategory): Promise<boolean>;
  list(prefix: string, category: StorageCategory): Promise<StorageMetadata[]>;
}

export class LocalStorageProvider implements IStorageProvider {
  private baseDir: string;

  constructor(baseDir = path.join(process.cwd(), '.enterprise_storage')) {
    this.baseDir = baseDir;
    if (!fs.existsSync(this.baseDir)) {
      try {
        fs.mkdirSync(this.baseDir, { recursive: true });
      } catch (e) {
        // Ignore in serverless edge environments
      }
    }
  }

  async get(key: string, category: StorageCategory): Promise<Buffer | null> {
    const filePath = path.join(this.baseDir, category, encodeURIComponent(key));
    if (!fs.existsSync(filePath)) return null;
    return fs.readFileSync(filePath);
  }

  async set(key: string, data: Buffer | string, category: StorageCategory, metadata?: Partial<StorageMetadata>): Promise<StorageMetadata> {
    const catDir = path.join(this.baseDir, category);
    if (!fs.existsSync(catDir)) {
      try {
        fs.mkdirSync(catDir, { recursive: true });
      } catch (e) {}
    }

    const buffer = typeof data === 'string' ? Buffer.from(data, 'utf8') : data;
    const filePath = path.join(catDir, encodeURIComponent(key));
    try {
      fs.writeFileSync(filePath, buffer);
    } catch (e) {}

    return {
      key,
      category,
      contentType: metadata?.contentType || 'application/octet-stream',
      sizeBytes: buffer.length,
      organizationId: metadata?.organizationId || 'org_default',
      workspaceId: metadata?.workspaceId || 'ws_default',
      createdAt: metadata?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async delete(key: string, category: StorageCategory): Promise<boolean> {
    const filePath = path.join(this.baseDir, category, encodeURIComponent(key));
    if (!fs.existsSync(filePath)) return false;
    try {
      fs.unlinkSync(filePath);
      return true;
    } catch (e) {
      return false;
    }
  }

  async list(prefix: string, category: StorageCategory): Promise<StorageMetadata[]> {
    const catDir = path.join(this.baseDir, category);
    if (!fs.existsSync(catDir)) return [];
    try {
      const files = fs.readdirSync(catDir);
      return files
        .filter(f => decodeURIComponent(f).startsWith(prefix))
        .map(f => ({
          key: decodeURIComponent(f),
          category,
          contentType: 'application/octet-stream',
          sizeBytes: 0,
          organizationId: 'org_default',
          workspaceId: 'ws_default',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));
    } catch (e) {
      return [];
    }
  }
}

export class UniversalStorageLayer {
  private static provider: IStorageProvider = new LocalStorageProvider();

  static setProvider(provider: IStorageProvider) {
    this.provider = provider;
  }

  static getProvider(): IStorageProvider {
    return this.provider;
  }

  // Helper getters for categorical storage
  static blob(): {
    get: (key: string) => Promise<Buffer | null>;
    set: (key: string, data: Buffer | string, meta?: Partial<StorageMetadata>) => Promise<StorageMetadata>;
  } {
    return {
      get: (key: string) => this.provider.get(key, 'blob'),
      set: (key: string, data: Buffer | string, meta?: Partial<StorageMetadata>) => this.provider.set(key, data, 'blob', meta),
    };
  }

  static document(): {
    get: (key: string) => Promise<Buffer | null>;
    set: (key: string, data: Buffer | string, meta?: Partial<StorageMetadata>) => Promise<StorageMetadata>;
  } {
    return {
      get: (key: string) => this.provider.get(key, 'document'),
      set: (key: string, data: Buffer | string, meta?: Partial<StorageMetadata>) => this.provider.set(key, data, 'document', meta),
    };
  }

  static vector(): {
    get: (key: string) => Promise<Buffer | null>;
    set: (key: string, data: Buffer | string, meta?: Partial<StorageMetadata>) => Promise<StorageMetadata>;
  } {
    return {
      get: (key: string) => this.provider.get(key, 'vector'),
      set: (key: string, data: Buffer | string, meta?: Partial<StorageMetadata>) => this.provider.set(key, data, 'vector', meta),
    };
  }
}
