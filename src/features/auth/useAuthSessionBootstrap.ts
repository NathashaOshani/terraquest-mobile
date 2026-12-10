import { useEffect } from 'react';

import {
  selectIsAuthInitialized,
  setAuthInitialized,
} from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

/**
 * Temporary Task 04 session initialization hook.
 *
 * Explicitly completes session initialization in the unauthenticated state so
 * the root navigator does not remain stuck on the loading screen and never
 * fabricates an authenticated user or treats token presence alone as valid auth.
 *
 * Task 05 replacement plan:
 * 1. Read stored tokens via `tokenStorage.getTokens()`.
 * 2. If a token exists, verify the session against DummyJSON (`/auth/me`)
 *    before dispatching `setSession(user)`.
 * 3. If verification fails or no token exists, clear invalid tokens and
 *    dispatch `clearSession()`.
 * 4. Trigger user-scoped favourites hydration (`hydrateFavouritesFromStorage`).
 */
export function useAuthSessionBootstrap(): void {
  const dispatch = useAppDispatch();
  const isInitialized = useAppSelector(selectIsAuthInitialized);

  useEffect(() => {
    if (!isInitialized) {
      dispatch(setAuthInitialized(true));
    }
  }, [dispatch, isInitialized]);
}
