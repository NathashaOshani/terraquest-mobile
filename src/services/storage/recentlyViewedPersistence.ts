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
import { buildFavouritesScope } from '@/services/storage/favouritesPersistence';
import type { StorageResult } from '@/services/storage/types';

export const RECENTLY_VIEWED_SCHEMA_VERSION = 1;
export const MAX_RECENTLY_VIEWED = 8;

export interface PersistedRecentlyViewedPayload {
  version: typeof RECENTLY_VIEWED_SCHEMA_VERSION;
  scope: string;
  ids: CountryCode[];
  updatedAt: string;
}

export function buildRecentlyViewedScope(userId?: number | string | null): string {
  return buildFavouritesScope(userId);
}

export function getRecentlyViewedStorageKey(scope: string): string {
  return buildStorageKey('recently-viewed', RECENTLY_VIEWED_SCHEMA_VERSION, scope);
}

/**
 * Pure helper that prepends a normalized country code, removes duplicates,
 * and caps the list at `maxItems` (default 8) with most recently viewed first.
 */
export function recordRecentlyViewedCode(
  existing: readonly CountryCode[],
  code: CountryCode,
  maxItems: number = MAX_RECENTLY_VIEWED,
): CountryCode[] {
  if (maxItems <= 0) {
    return [];
  }
  const withoutDuplicate = existing.filter((item) => item !== code);
  return [code, ...withoutDuplicate].slice(0, maxItems);
}

function isPersistedRecentlyViewedPayload(
  value: unknown,
): value is PersistedRecentlyViewedPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== RECENTLY_VIEWED_SCHEMA_VERSION) {
    return false;
  }
  if (typeof candidate.scope !== 'string' || candidate.scope.trim().length === 0) {
    return false;
  }
  if (!Array.isArray(candidate.ids) || !candidate.ids.every((id) => typeof id === 'string')) {
    return false;
  }
  if (typeof candidate.updatedAt !== 'string') {
    return false;
  }

  return true;
}

/**
 * User-scoped AsyncStorage persistence for recently viewed ISO alpha-3 country codes.
 * Stored under `terraquest:recently-viewed:v1:<scope>`, separate from favourites,
 * search history, and authentication tokens.
 */
export function createRecentlyViewedPersistence(store?: KeyValueStore) {
  const storage = store ? createAsyncJsonStorage(store) : asyncJsonStorage;

  const loadRecentlyViewed = async (scope: string): Promise<StorageResult<CountryCode[]>> => {
    const key = getRecentlyViewedStorageKey(scope);
    const result = await storage.readJson(key, isPersistedRecentlyViewedPayload);
    if (!result.ok) {
      return result;
    }
    if (result.data === null) {
      return { ok: true, data: [] };
    }
    return {
      ok: true,
      data: deduplicateCountryCodes(result.data.ids).slice(0, MAX_RECENTLY_VIEWED),
    };
  };

  const saveRecentlyViewed = async (
    ids: readonly CountryCode[],
    scope: string,
  ): Promise<StorageResult<PersistedRecentlyViewedPayload>> => {
    const key = getRecentlyViewedStorageKey(scope);
    const payload: PersistedRecentlyViewedPayload = {
      version: RECENTLY_VIEWED_SCHEMA_VERSION,
      scope,
      ids: deduplicateCountryCodes(ids).slice(0, MAX_RECENTLY_VIEWED),
      updatedAt: new Date().toISOString(),
    };
    const writeResult = await storage.writeJson(key, payload);
    if (!writeResult.ok) {
      return writeResult;
    }
    return { ok: true, data: payload };
  };

  const clearRecentlyViewed = async (scope: string): Promise<StorageResult<void>> => {
    const key = getRecentlyViewedStorageKey(scope);
    return storage.removeItem(key);
  };

  return {
    loadRecentlyViewed,
    saveRecentlyViewed,
    clearRecentlyViewed,
  };
}

export const recentlyViewedPersistence = createRecentlyViewedPersistence();
