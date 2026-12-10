import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export const AUTH_API_BASE_URL = 'https://dummyjson.com';
export const COUNTRIES_API_BASE_URL = 'https://restcountries.com/v3.1';

export interface NormalizedApiError {
  status: number | string;
  message: string;
}

export function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error;
}

export function isSerializedError(error: unknown): error is SerializedError {
  return typeof error === 'object' && error !== null && 'message' in error && !('status' in error);
}

/**
 * Normalizes RTK Query FetchBaseQueryError and SerializedError objects into
 * a consistent, user-safe error structure without leaking raw internals.
 */
export function normalizeApiError(error: unknown): NormalizedApiError {
  if (isFetchBaseQueryError(error)) {
    if (typeof error.status === 'number') {
      const data = error.data as { message?: unknown } | undefined;
      const serverMessage =
        typeof data?.message === 'string' && data.message.trim().length > 0
          ? data.message.trim()
          : `Request failed with status ${error.status}.`;
      return {
        status: error.status,
        message: serverMessage,
      };
    }

    if (error.status === 'FETCH_ERROR') {
      return {
        status: 'FETCH_ERROR',
        message: 'Network error. Please check your internet connection and try again.',
      };
    }

    if (error.status === 'TIMEOUT_ERROR') {
      return {
        status: 'TIMEOUT_ERROR',
        message: 'The request timed out. Please try again.',
      };
    }

    if (error.status === 'PARSING_ERROR') {
      return {
        status: 'PARSING_ERROR',
        message: 'Received an unexpected response format from the server.',
      };
    }

    return {
      status: error.status,
      message: 'An unexpected request error occurred.',
    };
  }

  if (isSerializedError(error) && typeof error.message === 'string' && error.message.length > 0) {
    return {
      status: error.code ?? 'SERIALIZED_ERROR',
      message: error.message,
    };
  }

  return {
    status: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
  };
}
