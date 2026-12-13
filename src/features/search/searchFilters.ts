import type { CountryRegion, CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { searchIndexedCountries } from '@/features/search/searchEngine';
import { normalizeSearchText } from '@/features/search/searchNormalization';
import type {
  CountrySearchCriteria,
  CountrySearchResult,
  IndexedCountry,
  SearchSortOption,
} from '@/features/search/searchTypes';

const REGION_DISPLAY_ORDER: readonly CountryRegion[] = [
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
  'Antarctic',
  'Other',
];

/**
 * Derives available regions dynamically from the validated country catalog
 * in a consistent editorial display order.
 */
export function extractAvailableRegions(countries: readonly CountrySummary[]): CountryRegion[] {
  const present = new Set<CountryRegion>();
  for (const country of countries) {
    present.add(country.region);
  }
  return REGION_DISPLAY_ORDER.filter((region) => present.has(region));
}

function compareAlphabetical(a: CountrySummary, b: CountrySummary): number {
  const byName = a.name.common.localeCompare(b.name.common, 'en', { sensitivity: 'base' });
  if (byName !== 0) {
    return byName;
  }
  return a.code.localeCompare(b.code);
}

/**
 * Distinguishes valid populations (> 0) from unavailable/missing values (<= 0)
 * so unavailable populations always sort to the end regardless of direction.
 */
function comparePopulation(a: CountrySummary, b: CountrySummary, direction: 'desc' | 'asc'): number {
  const hasA = Number.isFinite(a.population) && a.population > 0;
  const hasB = Number.isFinite(b.population) && b.population > 0;
  if (!hasA && !hasB) {
    return compareAlphabetical(a, b);
  }
  if (!hasA) {
    return 1;
  }
  if (!hasB) {
    return -1;
  }
  const diff = direction === 'desc' ? b.population - a.population : a.population - b.population;
  return diff !== 0 ? diff : compareAlphabetical(a, b);
}

export function sortSearchResults(
  results: readonly CountrySearchResult[],
  sortBy: SearchSortOption,
  hasActiveQuery: boolean,
): CountrySearchResult[] {
  const copy = [...results];

  copy.sort((a, b) => {
    if (sortBy === 'relevance') {
      if (hasActiveQuery && b.score !== a.score) {
        return b.score - a.score;
      }
      return compareAlphabetical(a.country, b.country);
    }

    if (sortBy === 'name_asc') {
      return compareAlphabetical(a.country, b.country);
    }

    if (sortBy === 'name_desc') {
      return compareAlphabetical(b.country, a.country);
    }

    if (sortBy === 'population_desc') {
      return comparePopulation(a.country, b.country, 'desc');
    }

    return comparePopulation(a.country, b.country, 'asc');
  });

  return copy;
}

/**
 * Applies region filter, saved-only filter, ranked text search, and deterministic
 * sorting without mutating the original catalog array.
 */
export function filterAndSortCountries(
  index: readonly IndexedCountry[],
  criteria: CountrySearchCriteria,
  savedIds: readonly CountryCode[],
): CountrySearchResult[] {
  const savedSet = criteria.savedOnly ? new Set(savedIds) : null;

  const filteredIndex = index.filter((item) => {
    if (criteria.region !== 'ALL' && item.country.region !== criteria.region) {
      return false;
    }
    if (savedSet && !savedSet.has(item.country.code)) {
      return false;
    }
    return true;
  });

  const hasActiveQuery = normalizeSearchText(criteria.query).length > 0;
  const matched = searchIndexedCountries(filteredIndex, criteria.query);

  return sortSearchResults(matched, criteria.sortBy, hasActiveQuery);
}
