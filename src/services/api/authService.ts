import type { AuthUser } from '@/features/auth/authTypes';
import { AUTH_API_BASE_URL } from '@/services/api/apiConfig';
import type { SessionTokens } from '@/services/storage/types';

const REQUEST_TIMEOUT_MS = 12_000;

export type AuthServiceErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'INVALID_RESPONSE'
  | 'SERVER_ERROR';

export interface AuthServiceError {
  code: AuthServiceErrorCode;
  message: string;
  status?: number;
}

export type AuthServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AuthServiceError };

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginSuccessData {
  user: AuthUser;
  tokens: SessionTokens;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  username: string;
  password: string;
}

export interface RegisterSuccessData {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
}

export type FetchLike = typeof fetch;

/**
 * Extracts only the required public user profile fields from a DummyJSON
 * response. Never stores raw API user payloads that may contain sensitive data.
 */
export function parseAuthUser(raw: unknown): AuthUser | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.id !== 'number' ||
    !Number.isFinite(candidate.id) ||
    typeof candidate.username !== 'string' ||
    candidate.username.trim().length === 0 ||
    typeof candidate.email !== 'string' ||
    typeof candidate.firstName !== 'string' ||
    typeof candidate.lastName !== 'string'
  ) {
    return null;
  }

  const user: AuthUser = {
    id: candidate.id,
    username: candidate.username.trim(),
    email: candidate.email.trim(),
    firstName: candidate.firstName.trim(),
    lastName: candidate.lastName.trim(),
  };

  if (typeof candidate.image === 'string' && candidate.image.trim().length > 0) {
    user.image = candidate.image.trim();
  }

  return user;
}

export function parseLoginResponse(raw: unknown): LoginSuccessData | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  const user = parseAuthUser(candidate);
  if (!user) {
    return null;
  }

  if (typeof candidate.accessToken !== 'string' || candidate.accessToken.trim().length === 0) {
    return null;
  }

  const tokens: SessionTokens =
    typeof candidate.refreshToken === 'string' && candidate.refreshToken.trim().length > 0
      ? { accessToken: candidate.accessToken, refreshToken: candidate.refreshToken }
      : { accessToken: candidate.accessToken };

  return { user, tokens };
}

export function parseRefreshResponse(raw: unknown): SessionTokens | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  if (typeof candidate.accessToken !== 'string' || candidate.accessToken.trim().length === 0) {
    return null;
  }

  return typeof candidate.refreshToken === 'string' && candidate.refreshToken.trim().length > 0
    ? { accessToken: candidate.accessToken, refreshToken: candidate.refreshToken }
    : { accessToken: candidate.accessToken };
}

export function parseRegisterResponse(raw: unknown): RegisterSuccessData | null {
  if (typeof raw !== 'object' || raw === null) {
    return null;
  }

  const candidate = raw as Record<string, unknown>;
  if (
    typeof candidate.id !== 'number' ||
    !Number.isFinite(candidate.id) ||
    typeof candidate.username !== 'string' ||
    typeof candidate.firstName !== 'string'
  ) {
    return null;
  }

  return {
    id: candidate.id,
    username: candidate.username.trim(),
    firstName: candidate.firstName.trim(),
    lastName: typeof candidate.lastName === 'string' ? candidate.lastName.trim() : '',
  };
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: '', lastName: '' };
  }
  const [firstName, ...rest] = parts;
  return {
    firstName,
    lastName: rest.join(' '),
  };
}

async function fetchJsonWithTimeout(
  url: string,
  init: RequestInit,
  fetchImpl: FetchLike = fetch,
): Promise<AuthServiceResult<{ status: number; ok: boolean; body: unknown }>> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetchImpl(url, {
      ...init,
      // Avoid browser authentication cookies for the memory-only web session model.
      credentials: 'omit',
      signal: controller.signal,
    });

    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    return {
      ok: true,
      data: {
        status: response.status,
        ok: response.ok,
        body,
      },
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return {
        ok: false,
        error: {
          code: 'TIMEOUT',
          message: 'The authentication request timed out. Please try again.',
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the authentication server. Check your connection and try again.',
      },
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function extractServerMessage(body: unknown): string | null {
  if (typeof body !== 'object' || body === null) {
    return null;
  }
  const message = (body as { message?: unknown }).message;
  return typeof message === 'string' && message.trim().length > 0 ? message.trim() : null;
}

/**
 * Authenticates a user against DummyJSON `POST /auth/login`.
 * Runs outside Redux / RTK Query so credentials and tokens never enter Redux
 * actions, middleware, or query caches.
 */
export async function loginWithDummyJson(
  payload: LoginPayload,
  fetchImpl: FetchLike = fetch,
): Promise<AuthServiceResult<LoginSuccessData>> {
  const response = await fetchJsonWithTimeout(
    `${AUTH_API_BASE_URL}/auth/login`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username: payload.username.trim(),
        password: payload.password,
        expiresInMins: 60,
      }),
    },
    fetchImpl,
  );

  if (!response.ok) {
    return response;
  }

  const { status, ok, body } = response.data;
  if (!ok) {
    if (status === 400 || status === 401) {
      return {
        ok: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          status,
          message: 'Invalid username or password. Please check your credentials and try again.',
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'SERVER_ERROR',
        status,
        message: extractServerMessage(body) ?? 'Unable to sign in right now. Please try again.',
      },
    };
  }

  const parsed = parseLoginResponse(body);
  if (!parsed) {
    return {
      ok: false,
      error: {
        code: 'INVALID_RESPONSE',
        status,
        message: 'Received an unexpected authentication response. Please try again.',
      },
    };
  }

  return { ok: true, data: parsed };
}

/**
 * Verifies a Bearer access token against DummyJSON `GET /auth/me` and extracts
 * only the public user profile fields.
 */
export async function fetchCurrentUser(
  accessToken: string,
  fetchImpl: FetchLike = fetch,
): Promise<AuthServiceResult<AuthUser>> {
  const response = await fetchJsonWithTimeout(
    `${AUTH_API_BASE_URL}/auth/me`,
    {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    },
    fetchImpl,
  );

  if (!response.ok) {
    return response;
  }

  const { status, ok, body } = response.data;
  if (!ok) {
    if (status === 401 || status === 403) {
      return {
        ok: false,
        error: {
          code: 'UNAUTHORIZED',
          status,
          message: 'Your session has expired. Please sign in again.',
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'SERVER_ERROR',
        status,
        message: extractServerMessage(body) ?? 'Unable to verify your session right now.',
      },
    };
  }

  const user = parseAuthUser(body);
  if (!user) {
    return {
      ok: false,
      error: {
        code: 'INVALID_RESPONSE',
        status,
        message: 'Received an unexpected user profile response.',
      },
    };
  }

  return { ok: true, data: user };
}

/**
 * Exchanges a stored refresh token for fresh tokens via DummyJSON `POST /auth/refresh`.
 */
export async function refreshSessionTokens(
  refreshToken: string,
  fetchImpl: FetchLike = fetch,
): Promise<AuthServiceResult<SessionTokens>> {
  const response = await fetchJsonWithTimeout(
    `${AUTH_API_BASE_URL}/auth/refresh`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        refreshToken,
        expiresInMins: 60,
      }),
    },
    fetchImpl,
  );

  if (!response.ok) {
    return response;
  }

  const { status, ok, body } = response.data;
  if (!ok) {
    if (status === 400 || status === 401 || status === 403) {
      return {
        ok: false,
        error: {
          code: 'UNAUTHORIZED',
          status,
          message: 'Your session has expired. Please sign in again.',
        },
      };
    }

    return {
      ok: false,
      error: {
        code: 'SERVER_ERROR',
        status,
        message: extractServerMessage(body) ?? 'Unable to refresh your session right now.',
      },
    };
  }

  const tokens = parseRefreshResponse(body);
  if (!tokens) {
    return {
      ok: false,
      error: {
        code: 'INVALID_RESPONSE',
        status,
        message: 'Received an unexpected token refresh response.',
      },
    };
  }

  return { ok: true, data: tokens };
}

/**
 * Simulates account registration against DummyJSON `POST /users/add`.
 * Note: DummyJSON does not persist newly added users for subsequent login.
 */
export async function registerDemoAccount(
  payload: RegisterPayload,
  fetchImpl: FetchLike = fetch,
): Promise<AuthServiceResult<RegisterSuccessData>> {
  const { firstName, lastName } = splitFullName(payload.fullName);

  const response = await fetchJsonWithTimeout(
    `${AUTH_API_BASE_URL}/users/add`,
    {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        firstName,
        lastName,
        email: payload.email.trim(),
        username: payload.username.trim(),
        password: payload.password,
      }),
    },
    fetchImpl,
  );

  if (!response.ok) {
    return response;
  }

  const { status, ok, body } = response.data;
  if (!ok) {
    return {
      ok: false,
      error: {
        code: 'SERVER_ERROR',
        status,
        message: extractServerMessage(body) ?? 'Unable to complete demo registration right now.',
      },
    };
  }

  const parsed = parseRegisterResponse(body);
  if (!parsed) {
    return {
      ok: false,
      error: {
        code: 'INVALID_RESPONSE',
        status,
        message: 'Received an unexpected registration response. Please try again.',
      },
    };
  }

  return { ok: true, data: parsed };
}
