import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { onboardingPersistence } from '@/services/storage/onboardingPersistence';
import type { AppDispatch, RootState } from '@/store/store';

export interface OnboardingState {
  hasCompletedOnboarding: boolean;
  isHydrated: boolean;
  storageError: string | null;
}

const initialState: OnboardingState = {
  hasCompletedOnboarding: false,
  isHydrated: false,
  storageError: null,
};

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    hydrateOnboarding(
      state,
      action: PayloadAction<{ completed: boolean; storageError?: string | null }>,
    ) {
      state.hasCompletedOnboarding = action.payload.completed;
      state.isHydrated = true;
      state.storageError = action.payload.storageError ?? null;
    },
    setOnboardingCompleted(state, action: PayloadAction<boolean>) {
      state.hasCompletedOnboarding = action.payload;
      state.isHydrated = true;
      state.storageError = null;
    },
    setOnboardingStorageError(state, action: PayloadAction<string | null>) {
      state.storageError = action.payload;
    },
  },
});

export const { hydrateOnboarding, setOnboardingCompleted, setOnboardingStorageError } =
  onboardingSlice.actions;

export const onboardingReducer = onboardingSlice.reducer;

export const selectHasCompletedOnboarding = (state: RootState): boolean =>
  state.onboarding.hasCompletedOnboarding;
export const selectIsOnboardingHydrated = (state: RootState): boolean =>
  state.onboarding.isHydrated;
export const selectOnboardingStorageError = (state: RootState): string | null =>
  state.onboarding.storageError;

/**
 * Loads the persisted onboarding completion preference safely without ever
 * blocking startup indefinitely on storage failure.
 */
export async function hydrateOnboardingPreference(dispatch: AppDispatch): Promise<boolean> {
  const result = await onboardingPersistence.loadOnboardingCompleted();
  if (!result.ok) {
    dispatch(
      hydrateOnboarding({
        completed: false,
        storageError: result.error.message,
      }),
    );
    return false;
  }

  dispatch(hydrateOnboarding({ completed: result.data, storageError: null }));
  return result.data;
}

/**
 * Marks onboarding completed in Redux immediately and persists the preference
 * to AsyncStorage, reporting storage errors without blocking navigation.
 */
export async function completeOnboardingPreference(dispatch: AppDispatch): Promise<boolean> {
  dispatch(setOnboardingCompleted(true));
  const result = await onboardingPersistence.saveOnboardingCompleted(true);
  if (!result.ok) {
    dispatch(setOnboardingStorageError(result.error.message));
    return false;
  }
  return true;
}
