import type { CountryRegion } from '@/features/countries/countryTypes';
import type { RegionFilter } from '@/features/search/searchTypes';

const VALID_REGIONS: readonly CountryRegion[] = [
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
  'Antarctic',
  'Other',
];

/**
 * Validates an incoming Expo Router `region` search parameter at runtime.
 * Returns `'ALL'` for missing, empty, or unknown values.
 */
export function parseSearchRegionParam(raw: string | string[] | undefined): RegionFilter {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (!candidate) {
    return 'ALL';
  }
  const normalized = candidate.trim().toLowerCase();
  if (!normalized || normalized === 'all') {
    return 'ALL';
  }
  const match = VALID_REGIONS.find((region) => region.toLowerCase() === normalized);
  return match ?? 'ALL';
}
