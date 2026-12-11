import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  deduplicateCountryCodes,
  normalizeCountryCode,
  type CountryCode,
} from '@/features/favourites/favouritesTypes';
import {
  MAX_RECENTLY_VIEWED,
  recordRecentlyViewedCode,
} from '@/services/storage/recentlyViewedPersistence';
import type { RootState } from '@/store/store';

export interface RecentlyViewedState {
  ids: CountryCode[];
  isHydrated: boolean;
  hydratedScope: string | null;
  storageError: string | null;
}

const initialState: RecentlyViewedState = {
  ids: [],
  isHydrated: false,
  hydratedScope: null,
  storageError: null,
};

const recentlyViewedSlice = createSlice({
  name: 'recentlyViewed',
  initialState,
  reducers: {
    recordRecentlyViewed(state, action: PayloadAction<string>) {
      const code = normalizeCountryCode(action.payload);
      if (!code) {
        return;
      }
      state.ids = recordRecentlyViewedCode(state.ids, code, MAX_RECENTLY_VIEWED);
      state.storageError = null;
    },
    hydrateRecentlyViewed(
      state,
      action: PayloadAction<{ ids: readonly string[]; scope: string; storageError?: string | null }>,
    ) {
      state.ids = deduplicateCountryCodes(action.payload.ids).slice(0, MAX_RECENTLY_VIEWED);
      state.isHydrated = true;
      state.hydratedScope = action.payload.scope;
      state.storageError = action.payload.storageError ?? null;
    },
    clearRecentlyViewed(state) {
      state.ids = [];
      state.storageError = null;
    },
    /**
     * Resets in-memory recently viewed state on logout or account switch
     * WITHOUT triggering AsyncStorage deletion of the previous user's history.
     */
    resetRecentlyViewedState(state) {
      state.ids = [];
      state.isHydrated = false;
      state.hydratedScope = null;
      state.storageError = null;
    },
    setRecentlyViewedStorageError(state, action: PayloadAction<string | null>) {
      state.storageError = action.payload;
    },
  },
});

export const {
  recordRecentlyViewed,
  hydrateRecentlyViewed,
  clearRecentlyViewed,
  resetRecentlyViewedState,
  setRecentlyViewedStorageError,
} = recentlyViewedSlice.actions;

export const recentlyViewedReducer = recentlyViewedSlice.reducer;

export const selectRecentlyViewedIds = (state: RootState): CountryCode[] =>
  state.recentlyViewed.ids;
export const selectRecentlyViewedCount = (state: RootState): number =>
  state.recentlyViewed.ids.length;
export const selectIsRecentlyViewedHydrated = (state: RootState): boolean =>
  state.recentlyViewed.isHydrated;
export const selectRecentlyViewedStorageError = (state: RootState): string | null =>
  state.recentlyViewed.storageError;
