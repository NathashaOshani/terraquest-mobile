import {
  asyncJsonStorage,
  buildStorageKey,
  createAsyncJsonStorage,
  type KeyValueStore,
} from '@/services/storage/asyncStorage';
import type { StorageResult } from '@/services/storage/types';

export const ONBOARDING_SCHEMA_VERSION = 1;
const ONBOARDING_APP_SCOPE = 'app';

export interface PersistedOnboardingPayload {
  version: typeof ONBOARDING_SCHEMA_VERSION;
  completed: boolean;
  completedAt: string | null;
}

export function getOnboardingStorageKey(): string {
  return buildStorageKey('onboarding', ONBOARDING_SCHEMA_VERSION, ONBOARDING_APP_SCOPE);
}

function isPersistedOnboardingPayload(value: unknown): value is PersistedOnboardingPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== ONBOARDING_SCHEMA_VERSION) {
    return false;
  }
  if (typeof candidate.completed !== 'boolean') {
    return false;
  }
  if (candidate.completedAt !== null && typeof candidate.completedAt !== 'string') {
    return false;
  }

  return true;
}

/**
 * Non-sensitive application preference persistence for first-time onboarding.
 * Stored separately from authentication tokens (which never touch AsyncStorage).
 */
export function createOnboardingPersistence(store?: KeyValueStore) {
  const storage = store ? createAsyncJsonStorage(store) : asyncJsonStorage;
  const key = getOnboardingStorageKey();

  const loadOnboardingCompleted = async (): Promise<StorageResult<boolean>> => {
    const result = await storage.readJson(key, isPersistedOnboardingPayload);
    if (!result.ok) {
      return result;
    }
    if (result.data === null) {
      return { ok: true, data: false };
    }
    return { ok: true, data: result.data.completed };
  };

  const saveOnboardingCompleted = async (
    completed: boolean,
  ): Promise<StorageResult<PersistedOnboardingPayload>> => {
    const payload: PersistedOnboardingPayload = {
      version: ONBOARDING_SCHEMA_VERSION,
      completed,
      completedAt: completed ? new Date().toISOString() : null,
    };
    const writeResult = await storage.writeJson(key, payload);
    if (!writeResult.ok) {
      return writeResult;
    }
    return { ok: true, data: payload };
  };

  const clearOnboardingPreference = async (): Promise<StorageResult<void>> => {
    return storage.removeItem(key);
  };

  return {
    loadOnboardingCompleted,
    saveOnboardingCompleted,
    clearOnboardingPreference,
  };
}

export const onboardingPersistence = createOnboardingPersistence();
