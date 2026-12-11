import type { CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';

export interface ResolvedFavouritesResult {
  resolved: CountrySummary[];
  missingCodes: CountryCode[];
}

/**
 * Resolves saved ISO alpha-3 country identifiers against the validated RTK Query
 * country summary list.
 *
 * Ordering decision: most-recently-saved first (reverse insertion order) so
 * newly saved destinations appear immediately at the top of the user's personal
 * collection. Any saved IDs temporarily absent from the API response are
 * preserved in `missingCodes` rather than deleted.
 */
export function resolveSavedCountries(
  savedIds: readonly CountryCode[],
  allCountries: readonly CountrySummary[],
): ResolvedFavouritesResult {
  if (savedIds.length === 0) {
    return { resolved: [], missingCodes: [] };
  }

  const byCode = new Map<CountryCode, CountrySummary>();
  for (const country of allCountries) {
    byCode.set(country.code, country);
  }

  const resolved: CountrySummary[] = [];
  const missingCodes: CountryCode[] = [];

  for (let i = savedIds.length - 1; i >= 0; i -= 1) {
    const code = savedIds[i];
    const match = byCode.get(code);
    if (match) {
      resolved.push(match);
    } else {
      missingCodes.push(code);
    }
  }

  return { resolved, missingCodes };
}
