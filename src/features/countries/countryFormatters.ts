import type { CountrySummary } from '@/features/countries/countryTypes';

const numberFormatter = new Intl.NumberFormat('en-US');

export function formatPopulation(population: number): string {
  if (!Number.isFinite(population) || population <= 0) {
    return 'Population unavailable';
  }
  return numberFormatter.format(Math.round(population));
}

export function formatCapitals(capitals: readonly string[]): string {
  if (!capitals || capitals.length === 0) {
    return 'No capital listed';
  }
  return capitals.join(', ');
}

export function getDistinctRegionCount(countries: readonly CountrySummary[]): number {
  const regions = new Set<string>();
  for (const country of countries) {
    if (country.region && country.region !== 'Other') {
      regions.add(country.region);
    }
  }
  return regions.size;
}

export function getUserInitials(
  firstName?: string | null,
  lastName?: string | null,
  username?: string | null,
): string {
  const first = firstName?.trim()?.[0] ?? '';
  const last = lastName?.trim()?.[0] ?? '';
  const combined = `${first}${last}`.toUpperCase();
  if (combined.length > 0) {
    return combined;
  }
  const fallback = username?.trim()?.slice(0, 2).toUpperCase();
  return fallback && fallback.length > 0 ? fallback : 'TQ';
}

export type CountryGridItem =
  | { kind: 'country'; country: CountrySummary; key: string }
  | { kind: 'spacer'; key: string };

/**
 * Pads the final incomplete row of a multi-column FlatList with non-interactive
 * spacer slots so remaining cards keep their exact column width and stay
 * left-aligned (including future Smart Search results with 1, 2, 4, or 5 items).
 */
export function buildCountryGridItems(
  countries: readonly CountrySummary[],
  numColumns: number,
): CountryGridItem[] {
  const items: CountryGridItem[] = countries.map((country) => ({
    kind: 'country',
    country,
    key: country.code,
  }));

  if (numColumns <= 1 || countries.length === 0) {
    return items;
  }

  const remainder = countries.length % numColumns;
  if (remainder === 0) {
    return items;
  }

  const spacersNeeded = numColumns - remainder;
  for (let i = 0; i < spacersNeeded; i += 1) {
    items.push({ kind: 'spacer', key: `__grid-spacer-${i}` });
  }

  return items;
}
