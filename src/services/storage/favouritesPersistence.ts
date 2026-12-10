import {
  deduplicateCountryCodes,
  type CountryCode,
} from '@/features/favourites/favouritesTypes';
import {
  asyncJsonStorage,
  buildStorageKey,
  createAsyncJsonStorage,
  type KeyValueStore,
} from '@/services/storage/asyncStorage';
import type { StorageResult } from '@/services/storage/types';

export const FAVOURITES_SCHEMA_VERSION = 1;
export const DEFAULT_FAVOURITES_SCOPE = 'guest';

export interface PersistedFavouritesPayload {
  version: typeof FAVOURITES_SCHEMA_VERSION;
  scope: string;
  ids: CountryCode[];
  updatedAt: string;
}

export function buildFavouritesScope(userId?: number | string | null): string {
  if (userId === undefined || userId === null || String(userId).trim().length === 0) {
    return DEFAULT_FAVOURITES_SCOPE;
  }
  return `user-${encodeURIComponent(String(userId).trim())}`;
}

export function getFavouritesStorageKey(scope: string = DEFAULT_FAVOURITES_SCOPE): string {
  return buildStorageKey('favourites', FAVOURITES_SCHEMA_VERSION, scope);
}

function isPersistedFavouritesPayload(value: unknown): value is PersistedFavouritesPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== FAVOURITES_SCHEMA_VERSION) {
    return false;
  }
  if (typeof candidate.scope !== 'string' || candidate.scope.trim().length === 0) {
    return false;
  }
  if (!Array.isArray(candidate.ids)) {
    return false;
  }
  if (!candidate.ids.every((item) => typeof item === 'string')) {
    return false;
  }
  if (typeof candidate.updatedAt !== 'string') {
    return false;
  }

  return true;
}

/**
 * Dedicated persistence service for favourite ISO alpha-3 country identifiers.
 *
 * Task 03 provides the versioned, user-scopable persistence adapter and safe
 * serialization/validation logic. Production auth-dependent hydration and UI
 * integration are scheduled for Task 05 and Task 09.
 */
export function createFavouritesPersistence(store?: KeyValueStore) {
  const storage = store ? createAsyncJsonStorage(store) : asyncJsonStorage;

  const loadFavourites = async (
    scope: string = DEFAULT_FAVOURITES_SCOPE,
  ): Promise<StorageResult<CountryCode[]>> => {
    const key = getFavouritesStorageKey(scope);
    const result = await storage.readJson(key, isPersistedFavouritesPayload);

    if (!result.ok) {
      return result;
    }

    if (result.data === null) {
      return { ok: true, data: [] };
    }

    return {
      ok: true,
      data: deduplicateCountryCodes(result.data.ids),
    };
  };

  const saveFavourites = async (
    ids: readonly CountryCode[],
    scope: string = DEFAULT_FAVOURITES_SCOPE,
  ): Promise<StorageResult<PersistedFavouritesPayload>> => {
    const key = getFavouritesStorageKey(scope);
    const payload: PersistedFavouritesPayload = {
      version: FAVOURITES_SCHEMA_VERSION,
      scope,
      ids: deduplicateCountryCodes(ids),
      updatedAt: new Date().toISOString(),
    };

    const writeResult = await storage.writeJson(key, payload);
    if (!writeResult.ok) {
      return writeResult;
    }

    return { ok: true, data: payload };
  };

  const clearPersistedFavourites = async (
    scope: string = DEFAULT_FAVOURITES_SCOPE,
  ): Promise<StorageResult<void>> => {
    const key = getFavouritesStorageKey(scope);
    return storage.removeItem(key);
  };

  return {
    loadFavourites,
    saveFavourites,
    clearPersistedFavourites,
  };
}

export const favouritesPersistence = createFavouritesPersistence();
