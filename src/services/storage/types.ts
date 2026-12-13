export interface SessionTokens {
  accessToken: string;
  refreshToken?: string;
}

export type StorageErrorCode =
  | 'UNAVAILABLE'
  | 'READ_FAILED'
  | 'WRITE_FAILED'
  | 'DELETE_FAILED'
  | 'PARSE_FAILED'
  | 'VALIDATION_FAILED';

export interface StorageError {
  code: StorageErrorCode;
  message: string;
}

export type StorageResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: StorageError };

export interface TokenStorageAdapter {
  isAvailable(): Promise<boolean>;
  saveTokens(tokens: SessionTokens): Promise<StorageResult<void>>;
  getTokens(): Promise<StorageResult<SessionTokens | null>>;
  clearTokens(): Promise<StorageResult<void>>;
}

export function isValidSessionTokens(value: unknown): value is SessionTokens {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  if (typeof candidate.accessToken !== 'string' || candidate.accessToken.trim().length === 0) {
    return false;
  }

  if (
    candidate.refreshToken !== undefined &&
    (typeof candidate.refreshToken !== 'string' || candidate.refreshToken.trim().length === 0)
  ) {
    return false;
  }

  return true;
}
