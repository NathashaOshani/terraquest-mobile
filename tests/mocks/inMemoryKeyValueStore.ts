import type { KeyValueStore } from '@/services/storage/asyncStorage';
import type { SessionTokens, StorageResult, TokenStorageAdapter } from '@/services/storage/types';

export interface InMemoryStoreHandle {
  store: KeyValueStore;
  data: Map<string, string>;
  setDelayMs: (ms: number) => void;
  failNextRead: (message?: string) => void;
  failNextWrite: (message?: string) => void;
}

export function createInMemoryKeyValueStore(): InMemoryStoreHandle {
  const data = new Map<string, string>();
  let delayMs = 0;
  let readFailure: string | null = null;
  let writeFailure: string | null = null;

  const maybeDelay = async () => {
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  };

  const store: KeyValueStore = {
    async getItem(key: string) {
      await maybeDelay();
      if (readFailure) {
        const msg = readFailure;
        readFailure = null;
        throw new Error(msg);
      }
      return data.has(key) ? (data.get(key) ?? null) : null;
    },
    async setItem(key: string, value: string) {
      await maybeDelay();
      if (writeFailure) {
        const msg = writeFailure;
        writeFailure = null;
        throw new Error(msg);
      }
      data.set(key, value);
    },
    async removeItem(key: string) {
      await maybeDelay();
      data.delete(key);
    },
  };

  return {
    store,
    data,
    setDelayMs(ms: number) {
      delayMs = ms;
    },
    failNextRead(message = 'Simulated storage read error') {
      readFailure = message;
    },
    failNextWrite(message = 'Simulated storage write error') {
      writeFailure = message;
    },
  };
}

export function createMockTokenStorage(initialTokens: SessionTokens | null = null): {
  adapter: TokenStorageAdapter;
  getStored: () => SessionTokens | null;
  setFailSave: (fail: boolean) => void;
  setFailClear: (fail: boolean) => void;
} {
  let tokens: SessionTokens | null = initialTokens;
  let failSave = false;
  let failClear = false;

  const adapter: TokenStorageAdapter = {
    async isAvailable() {
      return true;
    },
    async saveTokens(next: SessionTokens): Promise<StorageResult<void>> {
      if (failSave) {
        return {
          ok: false,
          error: { code: 'WRITE_FAILED', message: 'SecureStore write failed' },
        };
      }
      tokens = next;
      return { ok: true, data: undefined };
    },
    async getTokens(): Promise<StorageResult<SessionTokens | null>> {
      return { ok: true, data: tokens };
    },
    async clearTokens(): Promise<StorageResult<void>> {
      if (failClear) {
        return {
          ok: false,
          error: { code: 'DELETE_FAILED', message: 'SecureStore delete failed' },
        };
      }
      tokens = null;
      return { ok: true, data: undefined };
    },
  };

  return {
    adapter,
    getStored: () => tokens,
    setFailSave: (fail: boolean) => {
      failSave = fail;
    },
    setFailClear: (fail: boolean) => {
      failClear = fail;
    },
  };
}
