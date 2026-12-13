import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export const AUTH_API_BASE_URL = 'https://dummyjson.com';

/**
 * Public country data API base URL.
 *
 * Uses `https://countries.dev` directly (the canonical destination of
 * `apicountries.com`). Calling `www.apicountries.com` caused browser CORS
 * failures because its 301 redirect response omitted `Access-Control-Allow-Origin`.
 * `https://countries.dev` serves `/countries` and `/alpha/{code}` directly with
 * no redirect, `Access-Control-Allow-Origin: *`, and live FlagCDN image URLs.
 */
export const COUNTRIES_API_BASE_URL = 'https://countries.dev';

export const API_REQUEST_TIMEOUT_MS = 12_000;

export type ApiErrorKind =
  | 'NETWORK'
  | 'TIMEOUT'
  | 'NOT_FOUND'
  | 'BAD_REQUEST'
  | 'INVALID_RESPONSE'
  | 'HTTP_ERROR'
  | 'UNKNOWN';

export interface NormalizedApiError {
  kind: ApiErrorKind;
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
      const customMessage =
        typeof data?.message === 'string' && data.message.trim().length > 0
          ? data.message.trim()
          : null;

      if (error.status === 404) {
        return {
          kind: 'NOT_FOUND',
          status: 404,
          message: customMessage ?? 'The requested item could not be found.',
        };
      }

      if (error.status === 400) {
        return {
          kind: 'BAD_REQUEST',
          status: 400,
          message: customMessage ?? 'The request parameters were invalid.',
        };
      }

      return {
        kind: 'HTTP_ERROR',
        status: error.status,
        message: customMessage ?? `Request failed with status ${error.status}. Please try again.`,
      };
    }

    if (error.status === 'FETCH_ERROR') {
      return {
        kind: 'NETWORK',
        status: 'FETCH_ERROR',
        message: 'Network error. Please check your internet connection and try again.',
      };
    }

    if (error.status === 'TIMEOUT_ERROR') {
      return {
        kind: 'TIMEOUT',
        status: 'TIMEOUT_ERROR',
        message: 'The request timed out. Please try again.',
      };
    }

    if (error.status === 'PARSING_ERROR') {
      if (error.originalStatus === 404) {
        return {
          kind: 'NOT_FOUND',
          status: 404,
          message: 'The requested item could not be found.',
        };
      }
      return {
        kind: 'INVALID_RESPONSE',
        status: 'PARSING_ERROR',
        message: 'Received an unexpected response format from the server.',
      };
    }

    if (error.status === 'CUSTOM_ERROR') {
      const safeMessage =
        typeof error.error === 'string' && error.error.trim().length > 0
          ? error.error.trim()
          : 'Received invalid data from the server.';
      return {
        kind: 'INVALID_RESPONSE',
        status: 'CUSTOM_ERROR',
        message: safeMessage,
      };
    }

    return {
      kind: 'UNKNOWN',
      status: error.status,
      message: 'An unexpected request error occurred.',
    };
  }

  if (isSerializedError(error) && typeof error.message === 'string' && error.message.length > 0) {
    return {
      kind: 'UNKNOWN',
      status: error.code ?? 'SERIALIZED_ERROR',
      message: error.message,
    };
  }

  return {
    kind: 'UNKNOWN',
    status: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
  };
}
