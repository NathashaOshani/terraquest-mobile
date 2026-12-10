import * as SecureStore from 'expo-secure-store';

import {
  isValidSessionTokens,
  type SessionTokens,
  type StorageResult,
  type TokenStorageAdapter,
} from '@/services/storage/types';

const SESSION_TOKENS_KEY = 'terraquest.auth.session_tokens.v1';

/**
 * Native secure session token adapter backed by Expo SecureStore
 * (iOS Keychain / Android Keystore).
 *
 * Security guarantees:
 * - Never falls back silently to AsyncStorage or other insecure storage.
 * - Never logs sensitive token values.
 */
export function createNativeTokenStorage(): TokenStorageAdapter {
  const isAvailable = async (): Promise<boolean> => {
    try {
      return await SecureStore.isAvailableAsync();
    } catch {
      return false;
    }
  };

  const saveTokens = async (tokens: SessionTokens): Promise<StorageResult<void>> => {
    if (!isValidSessionTokens(tokens)) {
      return {
        ok: false,
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Invalid session token payload.',
        },
      };
    }

    const available = await isAvailable();
    if (!available) {
      return {
        ok: false,
        error: {
          code: 'UNAVAILABLE',
          message: 'Secure device storage is unavailable.',
        },
      };
    }

    try {
      const payload: SessionTokens = tokens.refreshToken
        ? { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }
        : { accessToken: tokens.accessToken };
      await SecureStore.setItemAsync(SESSION_TOKENS_KEY, JSON.stringify(payload));
      return { ok: true, data: undefined };
    } catch {
      return {
        ok: false,
        error: {
          code: 'WRITE_FAILED',
          message: 'Failed to save session tokens to secure storage.',
        },
      };
    }
  };

  const getTokens = async (): Promise<StorageResult<SessionTokens | null>> => {
    const available = await isAvailable();
    if (!available) {
      return {
        ok: false,
        error: {
          code: 'UNAVAILABLE',
          message: 'Secure device storage is unavailable.',
        },
      };
    }

    try {
      const raw = await SecureStore.getItemAsync(SESSION_TOKENS_KEY);
      if (raw === null) {
        return { ok: true, data: null };
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return {
          ok: false,
          error: {
            code: 'PARSE_FAILED',
            message: 'Stored session token data is malformed.',
          },
        };
      }

      if (!isValidSessionTokens(parsed)) {
        return {
          ok: false,
          error: {
            code: 'VALIDATION_FAILED',
            message: 'Stored session token data failed validation.',
          },
        };
      }

      return { ok: true, data: parsed };
    } catch {
      return {
        ok: false,
        error: {
          code: 'READ_FAILED',
          message: 'Failed to read session tokens from secure storage.',
        },
      };
    }
  };

  const clearTokens = async (): Promise<StorageResult<void>> => {
    const available = await isAvailable();
    if (!available) {
      return {
        ok: false,
        error: {
          code: 'UNAVAILABLE',
          message: 'Secure device storage is unavailable.',
        },
      };
    }

    try {
      await SecureStore.deleteItemAsync(SESSION_TOKENS_KEY);
      return { ok: true, data: undefined };
    } catch {
      return {
        ok: false,
        error: {
          code: 'DELETE_FAILED',
          message: 'Failed to clear session tokens from secure storage.',
        },
      };
    }
  };

  return {
    isAvailable,
    saveTokens,
    getTokens,
    clearTokens,
  };
}

export const tokenStorage: TokenStorageAdapter = createNativeTokenStorage();
