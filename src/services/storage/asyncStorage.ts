import AsyncStorage from '@react-native-async-storage/async-storage';

import type { StorageResult } from '@/services/storage/types';

export const STORAGE_NAMESPACE = 'terraquest';

export interface KeyValueStore {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export function buildStorageKey(domain: string, version: number, scope?: string): string {
  const cleanDomain = domain.trim().toLowerCase();
  const base = `${STORAGE_NAMESPACE}:${cleanDomain}:v${version}`;
  if (!scope || scope.trim().length === 0) {
    return base;
  }
  return `${base}:${scope.trim()}`;
}

/**
 * Typed AsyncStorage service for non-sensitive persistent application data.
 * Never use this service for authentication tokens, refresh tokens, or passwords.
 */
export function createAsyncJsonStorage(store: KeyValueStore = AsyncStorage) {
  const readJson = async <T>(
    key: string,
    validator: (value: unknown) => value is T,
  ): Promise<StorageResult<T | null>> => {
    try {
      const raw = await store.getItem(key);
      if (raw === null) {
        return { ok: true, data: null };
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return {
          ok: false,
          error: {
            code: 'PARSE_FAILED',
            message: `Failed to parse stored JSON for key "${key}".`,
          },
        };
      }

      if (!validator(parsed)) {
        return {
          ok: false,
          error: {
            code: 'VALIDATION_FAILED',
            message: `Stored payload failed validation for key "${key}".`,
          },
        };
      }

      return { ok: true, data: parsed };
    } catch {
      return {
        ok: false,
        error: {
          code: 'READ_FAILED',
          message: `Failed to read from AsyncStorage for key "${key}".`,
        },
      };
    }
  };

  const writeJson = async <T>(key: string, value: T): Promise<StorageResult<void>> => {
    try {
      const serialized = JSON.stringify(value);
      await store.setItem(key, serialized);
      return { ok: true, data: undefined };
    } catch {
      return {
        ok: false,
        error: {
          code: 'WRITE_FAILED',
          message: `Failed to write to AsyncStorage for key "${key}".`,
        },
      };
    }
  };

  const removeItem = async (key: string): Promise<StorageResult<void>> => {
    try {
      await store.removeItem(key);
      return { ok: true, data: undefined };
    } catch {
      return {
        ok: false,
        error: {
          code: 'DELETE_FAILED',
          message: `Failed to remove key "${key}" from AsyncStorage.`,
        },
      };
    }
  };

  return {
    readJson,
    writeJson,
    removeItem,
  };
}

export const asyncJsonStorage = createAsyncJsonStorage();
