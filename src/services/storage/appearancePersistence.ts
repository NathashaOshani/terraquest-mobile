import {
  asyncJsonStorage,
  buildStorageKey,
  createAsyncJsonStorage,
  type KeyValueStore,
} from '@/services/storage/asyncStorage';
import type { StorageResult } from '@/services/storage/types';
import {
  DEFAULT_APPEARANCE_PREFERENCE,
  isValidAppearancePreference,
  type AppearancePreference,
} from '@/theme/appearanceTypes';

export const APPEARANCE_SCHEMA_VERSION = 1;
const APPEARANCE_APP_SCOPE = 'app';

export interface PersistedAppearancePayload {
  version: typeof APPEARANCE_SCHEMA_VERSION;
  preference: AppearancePreference;
  updatedAt: string;
}

export function getAppearanceStorageKey(): string {
  return buildStorageKey('appearance', APPEARANCE_SCHEMA_VERSION, APPEARANCE_APP_SCOPE);
}

function isPersistedAppearancePayload(value: unknown): value is PersistedAppearancePayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== APPEARANCE_SCHEMA_VERSION) {
    return false;
  }
  if (!isValidAppearancePreference(candidate.preference)) {
    return false;
  }
  if (typeof candidate.updatedAt !== 'string') {
    return false;
  }

  return true;
}

/**
 * Versioned device-level AsyncStorage persistence for appearance preference
 * (`terraquest:appearance:v1:app`). Kept strictly independent from user-scoped
 * favourites/search history and authentication tokens so the chosen theme
 * persists across app restarts and logouts.
 */
export function createAppearancePersistence(store?: KeyValueStore) {
  const storage = store ? createAsyncJsonStorage(store) : asyncJsonStorage;
  const key = getAppearanceStorageKey();

  const loadAppearancePreference = async (): Promise<StorageResult<AppearancePreference>> => {
    const result = await storage.readJson(key, isPersistedAppearancePayload);
    if (!result.ok) {
      if (result.error.code === 'VALIDATION_FAILED' || result.error.code === 'PARSE_FAILED') {
        return { ok: true, data: DEFAULT_APPEARANCE_PREFERENCE };
      }
      return result;
    }
    if (result.data === null) {
      return { ok: true, data: DEFAULT_APPEARANCE_PREFERENCE };
    }
    return { ok: true, data: result.data.preference };
  };

  const saveAppearancePreference = async (
    preference: AppearancePreference,
  ): Promise<StorageResult<PersistedAppearancePayload>> => {
    const payload: PersistedAppearancePayload = {
      version: APPEARANCE_SCHEMA_VERSION,
      preference,
      updatedAt: new Date().toISOString(),
    };
    const writeResult = await storage.writeJson(key, payload);
    if (!writeResult.ok) {
      return writeResult;
    }
    return { ok: true, data: payload };
  };

  const clearAppearancePreference = async (): Promise<StorageResult<void>> => {
    return storage.removeItem(key);
  };

  return {
    loadAppearancePreference,
    saveAppearancePreference,
    clearAppearancePreference,
  };
}

export const appearancePersistence = createAppearancePersistence();
