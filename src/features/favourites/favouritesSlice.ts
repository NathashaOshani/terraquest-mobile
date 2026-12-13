import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import {
  deduplicateCountryCodes,
  normalizeCountryCode,
  type CountryCode,
  type FavouritesState,
} from '@/features/favourites/favouritesTypes';

export const initialFavouritesState: FavouritesState = {
  ids: [],
  isHydrated: false,
  hydratedScope: null,
  lastUpdatedAt: null,
  storageError: null,
};

export interface HydrateFavouritesPayload {
  ids: CountryCode[];
  scope: string;
}

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState: initialFavouritesState,
  reducers: {
    addFavourite: (state, action: PayloadAction<CountryCode>) => {
      const code = normalizeCountryCode(action.payload);
      if (!code || state.ids.includes(code)) {
        return;
      }
      state.ids.push(code);
      state.lastUpdatedAt = new Date().toISOString();
    },
    removeFavourite: (state, action: PayloadAction<CountryCode>) => {
      const code = normalizeCountryCode(action.payload);
      if (!code) {
        return;
      }
      const nextIds = state.ids.filter((id) => id !== code);
      if (nextIds.length !== state.ids.length) {
        state.ids = nextIds;
        state.lastUpdatedAt = new Date().toISOString();
      }
    },
    toggleFavourite: (state, action: PayloadAction<CountryCode>) => {
      const code = normalizeCountryCode(action.payload);
      if (!code) {
        return;
      }
      const existingIndex = state.ids.indexOf(code);
      if (existingIndex >= 0) {
        state.ids.splice(existingIndex, 1);
      } else {
        state.ids.push(code);
      }
      state.lastUpdatedAt = new Date().toISOString();
    },
    hydrateFavourites: (state, action: PayloadAction<HydrateFavouritesPayload>) => {
      state.ids = deduplicateCountryCodes(action.payload.ids);
      state.isHydrated = true;
      state.hydratedScope = action.payload.scope;
      state.lastUpdatedAt = new Date().toISOString();
    },
    clearFavourites: (state) => {
      if (state.ids.length > 0) {
        state.ids = [];
        state.lastUpdatedAt = new Date().toISOString();
      }
    },
    /**
     * Records or clears non-fatal device storage persistence errors so UI
     * never falsely claims a failed write was durably persisted.
     */
    setFavouritesStorageError: (state, action: PayloadAction<string | null>) => {
      state.storageError = action.payload;
    },
    /**
     * Resets in-memory favourites state on logout or before switching accounts
     * without triggering persistence for the previous user scope.
     */
    resetFavouritesState: () => ({ ...initialFavouritesState }),
  },
});

export const {
  addFavourite,
  removeFavourite,
  toggleFavourite,
  hydrateFavourites,
  clearFavourites,
  setFavouritesStorageError,
  resetFavouritesState,
} = favouritesSlice.actions;

export const favouritesReducer = favouritesSlice.reducer;

interface FavouritesRootSlice {
  favourites: FavouritesState;
}

export const selectFavouriteIds = (state: FavouritesRootSlice): CountryCode[] =>
  state.favourites.ids;

export const selectFavouriteCount = (state: FavouritesRootSlice): number =>
  state.favourites.ids.length;

export const selectIsFavourite = (state: FavouritesRootSlice, code: CountryCode): boolean => {
  const normalized = normalizeCountryCode(code);
  return normalized ? state.favourites.ids.includes(normalized) : false;
};

export const selectIsFavouritesHydrated = (state: FavouritesRootSlice): boolean =>
  state.favourites.isHydrated;

export const selectFavouritesScope = (state: FavouritesRootSlice): string | null =>
  state.favourites.hydratedScope;

export const selectFavouritesStorageError = (state: FavouritesRootSlice): string | null =>
  state.favourites.storageError;
