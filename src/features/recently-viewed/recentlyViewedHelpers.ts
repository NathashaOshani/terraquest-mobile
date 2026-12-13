import type { CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';

/**
 * Resolves ordered recently viewed ISO alpha-3 codes against the existing
 * RTK Query country catalog without duplicating country objects in Redux.
 */
export function resolveRecentlyViewedCountries(
  ids: readonly CountryCode[],
  catalog: readonly CountrySummary[],
): CountrySummary[] {
  if (ids.length === 0 || catalog.length === 0) {
    return [];
  }

  const byCode = new Map<CountryCode, CountrySummary>();
  for (const country of catalog) {
    byCode.set(country.code, country);
  }

  const resolved: CountrySummary[] = [];
  for (const code of ids) {
    const match = byCode.get(code);
    if (match) {
      resolved.push(match);
    }
  }

  return resolved;
}
