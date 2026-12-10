import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { COUNTRIES_API_BASE_URL } from '@/services/api/apiConfig';

/**
 * Dedicated RTK Query API service for the public REST Countries API.
 *
 * Intentionally separated from `authApi`: this baseQuery never reads session
 * tokens and never attaches `Authorization` headers, preventing credential
 * leakage to third-party public endpoints.
 *
 * Endpoints will be injected in subsequent tasks via `countriesApi.injectEndpoints(...)`.
 */
export const countriesApi = createApi({
  reducerPath: 'countriesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: COUNTRIES_API_BASE_URL,
    prepareHeaders: (headers) => {
      headers.set('Accept', 'application/json');
      return headers;
    },
  }),
  tagTypes: ['Countries', 'CountryDetail'],
  endpoints: () => ({}),
});
