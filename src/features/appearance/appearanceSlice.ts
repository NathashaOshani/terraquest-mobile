import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { RootState } from '@/store/store';
import {
  DEFAULT_APPEARANCE_PREFERENCE,
  isValidAppearancePreference,
  type AppearancePreference,
} from '@/theme/appearanceTypes';

export interface AppearanceState {
  preference: AppearancePreference;
  isHydrated: boolean;
  storageError: string | null;
}

const initialState: AppearanceState = {
  preference: DEFAULT_APPEARANCE_PREFERENCE,
  isHydrated: false,
  storageError: null,
};

const appearanceSlice = createSlice({
  name: 'appearance',
  initialState,
  reducers: {
    hydrateAppearance(
      state,
      action: PayloadAction<{ preference: AppearancePreference; storageError?: string | null }>,
    ) {
      state.preference = isValidAppearancePreference(action.payload.preference)
        ? action.payload.preference
        : DEFAULT_APPEARANCE_PREFERENCE;
      state.isHydrated = true;
      state.storageError = action.payload.storageError ?? null;
    },
    setAppearancePreference(state, action: PayloadAction<AppearancePreference>) {
      if (!isValidAppearancePreference(action.payload)) {
        return;
      }
      state.preference = action.payload;
      state.isHydrated = true;
      state.storageError = null;
    },
    setAppearanceStorageError(state, action: PayloadAction<string | null>) {
      state.storageError = action.payload;
    },
  },
});

export const { hydrateAppearance, setAppearancePreference, setAppearanceStorageError } =
  appearanceSlice.actions;

export const appearanceReducer = appearanceSlice.reducer;

export const selectAppearancePreference = (state: RootState): AppearancePreference =>
  state.appearance.preference;
export const selectIsAppearanceHydrated = (state: RootState): boolean =>
  state.appearance.isHydrated;
export const selectAppearanceStorageError = (state: RootState): string | null =>
  state.appearance.storageError;
