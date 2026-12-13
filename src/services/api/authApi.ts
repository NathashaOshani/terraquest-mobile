import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

import { AUTH_API_BASE_URL } from '@/services/api/apiConfig';
import { tokenStorage } from '@/services/storage/tokenStorage';

/**
 * Dedicated RTK Query API service for DummyJSON authentication.
 *
 * Authentication tokens are read exclusively from the platform token storage
 * adapter inside `prepareHeaders` and are never stored in Redux state or sent
 * to the public REST Countries API.
 *
 * Endpoints will be injected in Task 05 via `authApi.injectEndpoints(...)`.
 */
export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: fetchBaseQuery({
    baseUrl: AUTH_API_BASE_URL,
    prepareHeaders: async (headers) => {
      headers.set('Accept', 'application/json');
      const tokenResult = await tokenStorage.getTokens();
      if (tokenResult.ok && tokenResult.data?.accessToken) {
        headers.set('Authorization', `Bearer ${tokenResult.data.accessToken}`);
      }
      return headers;
    },
  }),
  tagTypes: ['AuthSession'],
  endpoints: () => ({}),
});
