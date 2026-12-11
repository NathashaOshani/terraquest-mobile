import { normalizeSearchText } from '@/features/search/searchNormalization';
import {
  asyncJsonStorage,
  buildStorageKey,
  createAsyncJsonStorage,
  type KeyValueStore,
} from '@/services/storage/asyncStorage';
import { buildFavouritesScope } from '@/services/storage/favouritesPersistence';
import type { StorageResult } from '@/services/storage/types';

export const SEARCH_HISTORY_SCHEMA_VERSION = 1;
export const MAX_RECENT_SEARCHES = 8;

export interface PersistedSearchHistoryPayload {
  version: typeof SEARCH_HISTORY_SCHEMA_VERSION;
  scope: string;
  items: string[];
  updatedAt: string;
}

export function buildSearchHistoryScope(userId?: number | string | null): string {
  return buildFavouritesScope(userId);
}

export function getSearchHistoryStorageKey(scope: string): string {
  return buildStorageKey('search-history', SEARCH_HISTORY_SCHEMA_VERSION, scope);
}

/**
 * Pure helper that records an explicitly submitted search term:
 * - Ignores empty / whitespace-only input.
 * - Deduplicates by normalized query text.
 * - Keeps most recent entry first and caps at `maxItems` (default 8).
 */
export function addRecentSearchTerm(
  existing: readonly string[],
  rawTerm: string,
  maxItems: number = MAX_RECENT_SEARCHES,
): string[] {
  const cleaned = rawTerm.trim().replace(/\s+/g, ' ');
  const normalized = normalizeSearchText(cleaned);
  if (!normalized || maxItems <= 0) {
    return [...existing].slice(0, Math.max(maxItems, 0));
  }

  const deduped = existing.filter((item) => normalizeSearchText(item) !== normalized);
  return [cleaned, ...deduped].slice(0, maxItems);
}

function sanitizeHistoryItems(items: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of items) {
    const cleaned = item.trim().replace(/\s+/g, ' ');
    const normalized = normalizeSearchText(cleaned);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(cleaned);
      if (result.length >= MAX_RECENT_SEARCHES) {
        break;
      }
    }
  }

  return result;
}

function isPersistedSearchHistoryPayload(value: unknown): value is PersistedSearchHistoryPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (candidate.version !== SEARCH_HISTORY_SCHEMA_VERSION) {
    return false;
  }
  if (typeof candidate.scope !== 'string' || candidate.scope.trim().length === 0) {
    return false;
  }
  if (!Array.isArray(candidate.items) || !candidate.items.every((i) => typeof i === 'string')) {
    return false;
  }
  if (typeof candidate.updatedAt !== 'string') {
    return false;
  }

  return true;
}

/**
 * User-scoped AsyncStorage persistence for recent search terms.
 * Stored under `terraquest:search-history:v1:<scope>`, separate from favourites
 * and strictly excluding any authentication credentials or tokens.
 */
export function createSearchHistoryPersistence(store?: KeyValueStore) {
  const storage = store ? createAsyncJsonStorage(store) : asyncJsonStorage;

  const loadHistory = async (scope: string): Promise<StorageResult<string[]>> => {
    const key = getSearchHistoryStorageKey(scope);
    const result = await storage.readJson(key, isPersistedSearchHistoryPayload);
    if (!result.ok) {
      return result;
    }
    if (result.data === null) {
      return { ok: true, data: [] };
    }
    return { ok: true, data: sanitizeHistoryItems(result.data.items) };
  };

  const saveHistory = async (
    items: readonly string[],
    scope: string,
  ): Promise<StorageResult<PersistedSearchHistoryPayload>> => {
    const key = getSearchHistoryStorageKey(scope);
    const payload: PersistedSearchHistoryPayload = {
      version: SEARCH_HISTORY_SCHEMA_VERSION,
      scope,
      items: sanitizeHistoryItems(items),
      updatedAt: new Date().toISOString(),
    };
    const writeResult = await storage.writeJson(key, payload);
    if (!writeResult.ok) {
      return writeResult;
    }
    return { ok: true, data: payload };
  };

  const clearHistory = async (scope: string): Promise<StorageResult<void>> => {
    const key = getSearchHistoryStorageKey(scope);
    return storage.removeItem(key);
  };

  return {
    loadHistory,
    saveHistory,
    clearHistory,
  };
}

type SearchHistoryClearedListener = (scope: string) => void;
const clearedListeners = new Set<SearchHistoryClearedListener>();

export function subscribeSearchHistoryCleared(
  listener: SearchHistoryClearedListener,
): () => void {
  clearedListeners.add(listener);
  return () => {
    clearedListeners.delete(listener);
  };
}

export function notifySearchHistoryCleared(scope: string): void {
  for (const listener of clearedListeners) {
    listener(scope);
  }
}

export const searchHistoryPersistence = createSearchHistoryPersistence();
