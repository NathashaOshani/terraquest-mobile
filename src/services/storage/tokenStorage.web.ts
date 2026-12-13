import {
  isValidSessionTokens,
  type SessionTokens,
  type StorageResult,
  type TokenStorageAdapter,
} from '@/services/storage/types';

function isBrowserRuntime(): boolean {
  return typeof window !== 'undefined';
}

/**
 * In-memory web session token adapter.
 *
 * Security & SSR constraints:
 * - Never writes authentication tokens to localStorage, sessionStorage, or IndexedDB.
 * - Never shares module-level token state during server-side rendering (SSR):
 *   when `window` is undefined, reads return null and writes are rejected as UNAVAILABLE.
 * - Tokens live strictly in browser tab memory and are cleared when the page reloads.
 * - Note: Browser memory storage is for web development/preview only and is NOT equivalent
 *   to native iOS Keychain or Android Keystore hardware-backed security.
 */
export function createWebTokenStorage(
  checkBrowserRuntime: () => boolean = isBrowserRuntime,
): TokenStorageAdapter {
  let memoryTokens: SessionTokens | null = null;

  const isAvailable = async (): Promise<boolean> => checkBrowserRuntime();

  const saveTokens = async (tokens: SessionTokens): Promise<StorageResult<void>> => {
    if (!checkBrowserRuntime()) {
      return {
        ok: false,
        error: {
          code: 'UNAVAILABLE',
          message: 'Web in-memory token storage is unavailable during server-side rendering.',
        },
      };
    }

    if (!isValidSessionTokens(tokens)) {
      return {
        ok: false,
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Invalid session token payload.',
        },
      };
    }

    memoryTokens = tokens.refreshToken
      ? { accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }
      : { accessToken: tokens.accessToken };

    return { ok: true, data: undefined };
  };

  const getTokens = async (): Promise<StorageResult<SessionTokens | null>> => {
    if (!checkBrowserRuntime()) {
      return { ok: true, data: null };
    }

    if (!memoryTokens) {
      return { ok: true, data: null };
    }

    return {
      ok: true,
      data: memoryTokens.refreshToken
        ? { accessToken: memoryTokens.accessToken, refreshToken: memoryTokens.refreshToken }
        : { accessToken: memoryTokens.accessToken },
    };
  };

  const clearTokens = async (): Promise<StorageResult<void>> => {
    if (!checkBrowserRuntime()) {
      return { ok: true, data: undefined };
    }

    memoryTokens = null;
    return { ok: true, data: undefined };
  };

  return {
    isAvailable,
    saveTokens,
    getTokens,
    clearTokens,
  };
}

export const tokenStorage: TokenStorageAdapter = createWebTokenStorage();
