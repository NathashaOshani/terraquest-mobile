import {
  transformCountryDetailsResponse,
  transformCountryListResponse,
} from '@/features/countries/countryTransformers';
import type { CountryDetails, CountrySummary } from '@/features/countries/countryTypes';
import {
  normalizeCountryCode,
  type CountryCode,
} from '@/features/favourites/favouritesTypes';
import { countriesApi } from '@/services/api/countriesApi';

/**
 * Injected RTK Query endpoints for country discovery and country details.
 *
 * Endpoints:
 * - `getCountries`: `GET /countries` -> validated, deduplicated, sorted `CountrySummary[]`
 * - `getCountryByCode`: `GET /alpha/{code}` -> validated `CountryDetails` by ISO alpha-3 code
 */
export const countriesEndpoints = countriesApi.injectEndpoints({
  endpoints: (builder) => ({
    getCountries: builder.query<CountrySummary[], void>({
      async queryFn(_arg, _queryApi, _extraOptions, fetchWithBQ) {
        const result = await fetchWithBQ({
          url: '/countries',
          method: 'GET',
        });

        if (result.error) {
          return { error: result.error };
        }

        const transformed = transformCountryListResponse(result.data);
        if (!transformed.ok) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: transformed.message,
            },
          };
        }

        return { data: transformed.data };
      },
      providesTags: [{ type: 'Countries', id: 'LIST' }],
    }),

    getCountryByCode: builder.query<CountryDetails, CountryCode>({
      serializeQueryArgs: ({ endpointName, queryArgs }) => {
        const normalized = normalizeCountryCode(queryArgs);
        return `${endpointName}(${normalized ?? queryArgs.trim().toUpperCase()})`;
      },
      async queryFn(rawCode, _queryApi, _extraOptions, fetchWithBQ) {
        const code = normalizeCountryCode(rawCode);
        if (!code) {
          return {
            error: {
              status: 400,
              data: {
                message: 'Invalid country code. Please provide a 3-letter ISO alpha-3 code.',
              },
            },
          };
        }

        const result = await fetchWithBQ({
          url: `/alpha/${encodeURIComponent(code)}`,
          method: 'GET',
        });

        if (result.error) {
          const isNotFound =
            result.error.status === 404 ||
            (result.error.status === 'PARSING_ERROR' && result.error.originalStatus === 404);
          if (isNotFound) {
            return {
              error: {
                status: 404,
                data: {
                  message: `Country "${code}" was not found.`,
                },
              },
            };
          }
          return { error: result.error };
        }

        const transformed = transformCountryDetailsResponse(result.data);
        if (!transformed.ok) {
          return {
            error: {
              status: 'CUSTOM_ERROR',
              error: transformed.message,
            },
          };
        }

        return { data: transformed.data };
      },
      providesTags: (_result, _error, arg) => [
        { type: 'CountryDetail', id: normalizeCountryCode(arg) ?? arg },
      ],
    }),
  }),
  overrideExisting: false,
});

export const { useGetCountriesQuery, useGetCountryByCodeQuery } = countriesEndpoints;
