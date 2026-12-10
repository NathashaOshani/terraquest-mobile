import { useCallback, useEffect, useState } from 'react';

import { bootstrapSession, invalidatePendingAuthRequests } from '@/features/auth/authSessionManager';
import { clearSession, selectIsAuthInitialized } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export interface AuthBootstrapState {
  isInitialized: boolean;
  bootstrapError: string | null;
  retryBootstrap: () => void;
  continueToSignIn: () => void;
}

/**
 * Runs real startup session restoration via `bootstrapSession` once on mount
 * and exposes explicit recovery actions if a transient network failure occurs
 * while verifying a stored native session.
 */
export function useAuthSessionBootstrap(): AuthBootstrapState {
  const dispatch = useAppDispatch();
  const isInitialized = useAppSelector(selectIsAuthInitialized);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isInitialized) {
      return;
    }

    let cancelled = false;

    const run = async () => {
      setBootstrapError(null);
      const result = await bootstrapSession(dispatch);
      if (cancelled) {
        return;
      }
      if (result.outcome === 'network_error') {
        setBootstrapError(result.message);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [dispatch, isInitialized, attempt]);

  const retryBootstrap = useCallback(() => {
    setBootstrapError(null);
    setAttempt((current) => current + 1);
  }, []);

  const continueToSignIn = useCallback(() => {
    invalidatePendingAuthRequests();
    setBootstrapError(null);
    dispatch(clearSession());
  }, [dispatch]);

  return {
    isInitialized,
    bootstrapError,
    retryBootstrap,
    continueToSignIn,
  };
}
