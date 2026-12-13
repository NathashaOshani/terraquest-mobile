import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { selectAuthUser } from '@/features/auth/authSlice';
import type { CountrySummary } from '@/features/countries/countryTypes';
import { selectFavouriteIds } from '@/features/favourites/favouritesSlice';
import { buildCountrySearchIndex, searchIndexedCountries } from '@/features/search/searchEngine';
import { extractAvailableRegions, filterAndSortCountries } from '@/features/search/searchFilters';
import { normalizeSearchText } from '@/features/search/searchNormalization';
import type {
  CountrySearchResult,
  RegionFilter,
  SearchSortOption,
} from '@/features/search/searchTypes';
import {
  DEFAULT_SEARCH_DEBOUNCE_MS,
  useDebouncedValue,
} from '@/features/search/useDebouncedValue';
import {
  addRecentSearchTerm,
  buildSearchHistoryScope,
  searchHistoryPersistence,
  subscribeSearchHistoryCleared,
} from '@/services/storage/searchHistoryPersistence';
import { useAppSelector } from '@/store/hooks';

const MAX_SUGGESTIONS = 5;

export function useCountrySearch(countries: readonly CountrySummary[]) {
  const user = useAppSelector(selectAuthUser);
  const savedIds = useAppSelector(selectFavouriteIds);

  const [inputQuery, setInputQuery] = useState('');
  const [region, setRegion] = useState<RegionFilter>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SearchSortOption>('relevance');

  const [historyState, setHistoryState] = useState<{
    scope: string | null;
    items: string[];
    error: string | null;
  }>({
    scope: null,
    items: [],
    error: null,
  });
  const hydrationSeqRef = useRef(0);
  const activeScope = user ? buildSearchHistoryScope(user.id) : null;

  // Derive scoped history so logout or account switches immediately hide
  // previous account entries without synchronous setState in useEffect.
  const recentSearches = useMemo(
    () => (activeScope && historyState.scope === activeScope ? historyState.items : []),
    [activeScope, historyState.items, historyState.scope],
  );
  const historyStorageError =
    activeScope && historyState.scope === activeScope ? historyState.error : null;

  // Debounce effective search matching by 300ms while TextInput updates immediately.
  const debouncedQuery = useDebouncedValue(inputQuery, DEFAULT_SEARCH_DEBOUNCE_MS);
  const isDebouncing = normalizeSearchText(inputQuery) !== normalizeSearchText(debouncedQuery);

  // Build normalized search index once per catalog change.
  const searchIndex = useMemo(() => buildCountrySearchIndex(countries), [countries]);
  const availableRegions = useMemo(() => extractAvailableRegions(countries), [countries]);

  // Hydrate user-scoped recent searches on login / account switch.
  useEffect(() => {
    const seq = ++hydrationSeqRef.current;

    if (!activeScope) {
      return;
    }

    const scopeToLoad = activeScope;
    const load = async () => {
      const result = await searchHistoryPersistence.loadHistory(scopeToLoad);
      if (seq !== hydrationSeqRef.current) {
        return;
      }
      if (result.ok) {
        setHistoryState({ scope: scopeToLoad, items: result.data, error: null });
      } else {
        setHistoryState({
          scope: scopeToLoad,
          items: [],
          error: 'Recent search history could not be loaded from device storage.',
        });
      }
    };

    void load();

    const unsubscribe = subscribeSearchHistoryCleared((clearedScope) => {
      if (clearedScope === scopeToLoad) {
        setHistoryState({ scope: scopeToLoad, items: [], error: null });
      }
    });

    return unsubscribe;
  }, [activeScope]);

  const results: CountrySearchResult[] = useMemo(
    () =>
      filterAndSortCountries(
        searchIndex,
        {
          query: debouncedQuery,
          region,
          savedOnly,
          sortBy,
        },
        savedIds,
      ),
    [debouncedQuery, region, savedIds, savedOnly, searchIndex, sortBy],
  );

  const countriesResult = useMemo(() => results.map((entry) => entry.country), [results]);

  // Compact smart suggestions derived from the same ranking engine when typing >= 2 chars.
  const suggestions: CountrySearchResult[] = useMemo(() => {
    const normalized = normalizeSearchText(debouncedQuery);
    if (normalized.length < 2) {
      return [];
    }
    return searchIndexedCountries(searchIndex, normalized).slice(0, MAX_SUGGESTIONS);
  }, [debouncedQuery, searchIndex]);

  const hasActiveQuery = normalizeSearchText(inputQuery).length > 0;
  const hasDebouncedQuery = normalizeSearchText(debouncedQuery).length > 0;
  const hasActiveFilters =
    hasActiveQuery || region !== 'ALL' || savedOnly || sortBy !== 'relevance';

  const recordRecentSearch = useCallback(
    (rawTerm: string) => {
      const next = addRecentSearchTerm(recentSearches, rawTerm);
      if (next.length === recentSearches.length && next[0] === recentSearches[0]) {
        return;
      }

      if (!activeScope) {
        return;
      }

      const scopeAtWrite = activeScope;
      setHistoryState({ scope: scopeAtWrite, items: next, error: null });

      void searchHistoryPersistence.saveHistory(next, scopeAtWrite).then((saveRes) => {
        setHistoryState((prev) =>
          prev.scope === scopeAtWrite
            ? {
                ...prev,
                error: saveRes.ok
                  ? null
                  : 'Recent search recorded for this session, but saving to device storage failed.',
              }
            : prev,
        );
      });
    },
    [activeScope, recentSearches],
  );

  const clearRecentSearches = useCallback(() => {
    if (!activeScope) {
      return;
    }

    const scopeAtWrite = activeScope;
    setHistoryState({ scope: scopeAtWrite, items: [], error: null });

    void searchHistoryPersistence.clearHistory(scopeAtWrite).then((res) => {
      setHistoryState((prev) =>
        prev.scope === scopeAtWrite
          ? {
              ...prev,
              error: res.ok
                ? null
                : 'Cleared for this session, but removing stored search history failed.',
            }
          : prev,
      );
    });
  }, [activeScope]);

  const clearSearch = useCallback(() => {
    setInputQuery('');
  }, []);

  const resetAllFilters = useCallback(() => {
    setInputQuery('');
    setRegion('ALL');
    setSavedOnly(false);
    setSortBy('relevance');
  }, []);

  return {
    inputQuery,
    setInputQuery,
    debouncedQuery,
    isDebouncing,
    region,
    setRegion,
    savedOnly,
    setSavedOnly,
    sortBy,
    setSortBy,
    availableRegions,
    results,
    countriesResult,
    suggestions,
    recentSearches,
    historyStorageError,
    recordRecentSearch,
    clearRecentSearches,
    clearSearch,
    resetAllFilters,
    hasActiveQuery,
    hasDebouncedQuery,
    hasActiveFilters,
  };
}
