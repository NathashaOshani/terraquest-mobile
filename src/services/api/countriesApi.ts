import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { API_REQUEST_TIMEOUT_MS, COUNTRIES_API_BASE_URL } from '@/services/api/apiConfig';

/**
 * Dedicated RTK Query API service for public country data (countries.dev).
 *
 * Intentionally separated from `authApi`: this baseQuery never reads session
 * tokens and never attaches `Authorization` headers, preventing credential
 * leakage to third-party public endpoints.
 *
 * Uses RTK Query's query-result caching (5-minute cache retention) with
 * request deduplication and explicit refetch support.
 */
export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: COUNTRIES_API_BASE_URL,
    timeout: API_REQUEST_TIMEOUT_MS,
    credentials: 'omit',
    prepareHeaders: (headers) => {
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),
  keepUnusedDataFor: 300,
  refetchOnReconnect: true,
  tagTypes: ['Countries', 'CountryDetail'],
  endpoints: () => ({}),
});
