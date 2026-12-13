import { clearSession, setAuthError, setSession } from '@/features/auth/authSlice';
import type { AuthUser } from '@/features/auth/authTypes';
import { hydrateFavouritesFromStorage } from '@/features/favourites/favouritesPersistenceMiddleware';
import { resetFavouritesState } from '@/features/favourites/favouritesSlice';
import {
  completeOnboardingPreference,
  resetWelcomeState,
} from '@/features/onboarding/onboardingSlice';
import { hydrateRecentlyViewedFromStorage } from '@/features/recently-viewed/recentlyViewedPersistenceMiddleware';
import { resetRecentlyViewedState } from '@/features/recently-viewed/recentlyViewedSlice';
import { authApi } from '@/services/api/authApi';
import {
  fetchCurrentUser,
  loginWithDummyJson,
  refreshSessionTokens,
  type LoginPayload,
} from '@/services/api/authService';
import { buildFavouritesScope } from '@/services/storage/favouritesPersistence';
import { buildRecentlyViewedScope } from '@/services/storage/recentlyViewedPersistence';
import { tokenStorage } from '@/services/storage/tokenStorage';
import type { TokenStorageAdapter } from '@/services/storage/types';
import type { AppDispatch } from '@/store/store';

export interface AuthSessionDependencies {
  storage: TokenStorageAdapter;
  login: typeof loginWithDummyJson;
  getCurrentUser: typeof fetchCurrentUser;
  refreshTokens: typeof refreshSessionTokens;
}

const defaultDeps: AuthSessionDependencies = {
  storage: tokenStorage,
  login: loginWithDummyJson,
  getCurrentUser: fetchCurrentUser,
  refreshTokens: refreshSessionTokens,
};

/**
 * Monotonic session epoch incremented on every login, bootstrap, or logout.
 * Prevents stale in-flight auth requests from establishing an outdated session
 * after logout or an account change.
 */
let authSessionEpoch = 0;

export function invalidatePendingAuthRequests(): number {
  authSessionEpoch += 1;
  return authSessionEpoch;
}

export type LoginSessionResult =
  | { ok: true; user: AuthUser }
  | { ok: false; cancelled?: boolean; message: string };

export type BootstrapSessionResult =
  | { outcome: 'authenticated'; user: AuthUser }
  | { outcome: 'unauthenticated' }
  | { outcome: 'network_error'; message: string }
  | { outcome: 'cancelled' };

export type LogoutSessionResult =
  | { ok: true }
  | { ok: false; tokenClearFailed: true; message: string };

/**
 * Executes real DummyJSON login, persists tokens securely BEFORE establishing
 * Redux session state, resets previous in-memory favourites, and hydrates the
 * authenticated user's scoped favourites.
 */
export async function loginSession(
  credentials: LoginPayload,
  dispatch: AppDispatch,
  deps: AuthSessionDependencies = defaultDeps,
): Promise<LoginSessionResult> {
  const epoch = invalidatePendingAuthRequests();
  dispatch(setAuthError(null));

  const loginResult = await deps.login(credentials);
  if (epoch !== authSessionEpoch) {
    return { ok: false, cancelled: true, message: 'Sign-in was cancelled.' };
  }

  if (!loginResult.ok) {
    dispatch(setAuthError(loginResult.error.message));
    return { ok: false, message: loginResult.error.message };
  }

  const saveResult = await deps.storage.saveTokens(loginResult.data.tokens);
  if (epoch !== authSessionEpoch) {
    await deps.storage.clearTokens();
    return { ok: false, cancelled: true, message: 'Sign-in was cancelled.' };
  }

  if (!saveResult.ok) {
    await deps.storage.clearTokens();
    const message =
      'Unable to store your session securely on this device. Please try signing in again.';
    dispatch(setAuthError(message));
    return { ok: false, message };
  }

  // Reset in-memory user collections first so no previous user's items can bleed across accounts.
  dispatch(resetFavouritesState());
  dispatch(resetRecentlyViewedState());
  dispatch(setSession(loginResult.data.user));
  void completeOnboardingPreference(dispatch);
  void dispatch(hydrateFavouritesFromStorage(buildFavouritesScope(loginResult.data.user.id)));
  void dispatch(
    hydrateRecentlyViewedFromStorage(buildRecentlyViewedScope(loginResult.data.user.id)),
  );

  return { ok: true, user: loginResult.data.user };
}

/**
 * Restores and verifies an existing session on app startup.
 *
 * - Native: reads tokens from Expo SecureStore, verifies via `/auth/me`,
 *   attempts `/auth/refresh` on expired access tokens, and saves replacement
 *   tokens before establishing the session.
 * - Web: memory-only adapter returns `null` after a full page reload, cleanly
 *   settling into the unauthenticated state.
 * - Network errors are separated from confirmed invalid credentials so valid
 *   stored tokens are not wiped by a transient offline startup.
 */
export async function bootstrapSession(
  dispatch: AppDispatch,
  deps: AuthSessionDependencies = defaultDeps,
): Promise<BootstrapSessionResult> {
  const epoch = invalidatePendingAuthRequests();
  dispatch(setAuthError(null));

  const tokenResult = await deps.storage.getTokens();
  if (epoch !== authSessionEpoch) {
    return { outcome: 'cancelled' };
  }

  if (!tokenResult.ok || !tokenResult.data) {
    dispatch(clearSession());
    return { outcome: 'unauthenticated' };
  }

  const storedTokens = tokenResult.data;
  const meResult = await deps.getCurrentUser(storedTokens.accessToken);
  if (epoch !== authSessionEpoch) {
    return { outcome: 'cancelled' };
  }

  if (meResult.ok) {
    dispatch(resetFavouritesState());
    dispatch(resetRecentlyViewedState());
    dispatch(setSession(meResult.data));
    void dispatch(hydrateFavouritesFromStorage(buildFavouritesScope(meResult.data.id)));
    void dispatch(hydrateRecentlyViewedFromStorage(buildRecentlyViewedScope(meResult.data.id)));
    return { outcome: 'authenticated', user: meResult.data };
  }

  if (meResult.error.code === 'NETWORK_ERROR' || meResult.error.code === 'TIMEOUT') {
    const message =
      'Unable to verify your saved session right now. Check your connection and retry, or continue to sign in.';
    dispatch(setAuthError(message));
    return { outcome: 'network_error', message };
  }

  // Access token rejected/expired: try refresh token if available.
  if (meResult.error.code === 'UNAUTHORIZED' && storedTokens.refreshToken) {
    const refreshResult = await deps.refreshTokens(storedTokens.refreshToken);
    if (epoch !== authSessionEpoch) {
      return { outcome: 'cancelled' };
    }

    if (refreshResult.ok) {
      const saveResult = await deps.storage.saveTokens(refreshResult.data);
      if (epoch !== authSessionEpoch) {
        return { outcome: 'cancelled' };
      }

      if (!saveResult.ok) {
        await deps.storage.clearTokens();
        dispatch(clearSession());
        return { outcome: 'unauthenticated' };
      }

      const verifiedMe = await deps.getCurrentUser(refreshResult.data.accessToken);
      if (epoch !== authSessionEpoch) {
        return { outcome: 'cancelled' };
      }

      if (verifiedMe.ok) {
        dispatch(resetFavouritesState());
        dispatch(resetRecentlyViewedState());
        dispatch(setSession(verifiedMe.data));
        void dispatch(hydrateFavouritesFromStorage(buildFavouritesScope(verifiedMe.data.id)));
        void dispatch(
          hydrateRecentlyViewedFromStorage(buildRecentlyViewedScope(verifiedMe.data.id)),
        );
        return { outcome: 'authenticated', user: verifiedMe.data };
      }

      if (verifiedMe.error.code === 'NETWORK_ERROR' || verifiedMe.error.code === 'TIMEOUT') {
        const message =
          'Session refreshed, but profile verification could not reach the server. Retry or continue to sign in.';
        dispatch(setAuthError(message));
        return { outcome: 'network_error', message };
      }
    } else if (
      refreshResult.error.code === 'NETWORK_ERROR' ||
      refreshResult.error.code === 'TIMEOUT'
    ) {
      const message =
        'Unable to refresh your saved session right now. Check your connection and retry, or continue to sign in.';
      dispatch(setAuthError(message));
      return { outcome: 'network_error', message };
    }
  }

  // Confirmed invalid/expired credentials: clear stored tokens and return to Login.
  await deps.storage.clearTokens();
  if (epoch !== authSessionEpoch) {
    return { outcome: 'cancelled' };
  }

  dispatch(clearSession());
  return { outcome: 'unauthenticated' };
}

/**
 * Safely signs the user out:
 * 1. Invalidates any in-flight login/bootstrap requests.
 * 2. Clears sensitive tokens via the platform storage adapter.
 * 3. Clears Redux auth state.
 * 4. Resets in-memory favourites WITHOUT deleting persisted user favourites.
 * 5. Resets authenticated RTK Query API cache.
 * 6. Reports explicit failure if native token deletion fails.
 */
export async function logoutSession(
  dispatch: AppDispatch,
  deps: AuthSessionDependencies = defaultDeps,
): Promise<LogoutSessionResult> {
  invalidatePendingAuthRequests();

  const clearResult = await deps.storage.clearTokens();

  dispatch(clearSession());
  dispatch(resetFavouritesState());
  dispatch(resetRecentlyViewedState());
  dispatch(resetWelcomeState());
  dispatch(authApi.util.resetApiState());

  if (!clearResult.ok) {
    const message =
      'You have been signed out in the app, but clearing stored device tokens failed. Please restart the app if this persists.';
    dispatch(setAuthError(message));
    return { ok: false, tokenClearFailed: true, message };
  }

  return { ok: true };
}
