import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import { onboardingPersistence } from '@/services/storage/onboardingPersistence';
import type { AppDispatch, RootState } from '@/store/store';

export type WelcomeExitDestination =
  | '/(auth)/onboarding'
  | '/(auth)/login'
  | '/(auth)/register'
  | '/(app)/(tabs)';

export interface OnboardingState {
  hasCompletedOnboarding: boolean;
  isHydrated: boolean;
  storageError: string | null;
  /**
   * Session-scoped Welcome dismissal flag (in-memory only, never persisted).
   * Starts `false` on every fresh application launch so every new session opens
   * the Welcome Screen first, while background/foreground returns, tab switches,
   * and logout retain `true` without reopening Welcome.
   */
  hasDismissedWelcome: boolean;
  welcomeExitDestination: WelcomeExitDestination | null;
}

const initialState: OnboardingState = {
  hasCompletedOnboarding: false,
  isHydrated: false,
  storageError: null,
  hasDismissedWelcome: false,
  welcomeExitDestination: null,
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
    dismissWelcome(state, action: PayloadAction<WelcomeExitDestination | undefined>) {
      state.hasDismissedWelcome = true;
      state.welcomeExitDestination = action.payload ?? null;
    },
    setOnboardingStorageError(state, action: PayloadAction<string | null>) {
      state.storageError = action.payload;
    },
    resetWelcomeState(state) {
      state.hasDismissedWelcome = false;
      state.welcomeExitDestination = null;
    },
  },
});

export const {
  hydrateOnboarding,
  setOnboardingCompleted,
  dismissWelcome,
  setOnboardingStorageError,
  resetWelcomeState,
} = onboardingSlice.actions;

export const onboardingReducer = onboardingSlice.reducer;

export const selectHasCompletedOnboarding = (state: RootState): boolean =>
  state.onboarding.hasCompletedOnboarding;
export const selectIsOnboardingHydrated = (state: RootState): boolean =>
  state.onboarding.isHydrated;
export const selectOnboardingStorageError = (state: RootState): string | null =>
  state.onboarding.storageError;
export const selectHasDismissedWelcome = (state: RootState): boolean =>
  state.onboarding.hasDismissedWelcome;
export const selectWelcomeExitDestination = (state: RootState): WelcomeExitDestination | null =>
  state.onboarding.welcomeExitDestination;

/**
 * Resolves the post-Welcome navigation destination safely, guaranteeing that
 * unauthenticated sessions can never be routed into protected `(app)` routes
 * and authenticated sessions enter Discover directly without re-login.
 */
export function resolvePostWelcomeRoute(options: {
  isAuthenticated: boolean;
  hasCompletedOnboarding: boolean;
  requestedDestination?: WelcomeExitDestination | null;
}): WelcomeExitDestination {
  const { isAuthenticated, hasCompletedOnboarding, requestedDestination } = options;

  if (isAuthenticated) {
    return '/(app)/(tabs)';
  }

  if (requestedDestination && requestedDestination !== '/(app)/(tabs)') {
    return requestedDestination;
  }

  return hasCompletedOnboarding ? '/(auth)/login' : '/(auth)/onboarding';
}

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
