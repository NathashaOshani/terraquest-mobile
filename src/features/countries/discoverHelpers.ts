import type { FeatherIconName } from '@/components/ui/AppIcon';
import type { CountryRegion, CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';

export interface RegionExploreItem {
  region: CountryRegion;
  count: number;
  icon: FeatherIconName;
}

const REGION_ORDER: readonly CountryRegion[] = [
  'Africa',
  'Americas',
  'Asia',
  'Europe',
  'Oceania',
  'Antarctic',
  'Other',
];

const REGION_ICONS: Record<CountryRegion, FeatherIconName> = {
  Africa: 'sun',
  Americas: 'compass',
  Asia: 'sunrise',
  Europe: 'map',
  Oceania: 'anchor',
  Antarctic: 'wind',
  Other: 'globe',
};

/**
 * Formats a calendar date as `YYYY-MM-DD` in local time so the featured
 * destination remains stable throughout the user's local calendar day.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Simple deterministic 32-bit FNV-1a hash used to pick a stable daily index.
 */
function hashStringFNV1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministically selects one featured destination from the validated country
 * catalog for the given calendar day. Does not mutate the input array.
 */
export function selectDestinationOfTheDay(
  countries: readonly CountrySummary[],
  date: Date = new Date(),
): CountrySummary | null {
  if (countries.length === 0) {
    return null;
  }

  const dateKey = getLocalDateKey(date);
  const index = hashStringFNV1a(`terraquest-daily-${dateKey}`) % countries.length;
  return countries[index] ?? countries[0] ?? null;
}

/**
 * Randomly selects a valid country from the catalog, avoiding `lastCode`
 * whenever at least two distinct countries are available.
 */
export function selectSurpriseCountry(
  countries: readonly CountrySummary[],
  lastCode?: CountryCode | null,
  randomFn: () => number = Math.random,
): CountrySummary | null {
  if (countries.length === 0) {
    return null;
  }
  if (countries.length === 1) {
    return countries[0];
  }

  const candidates = lastCode
    ? countries.filter((country) => country.code !== lastCode)
    : countries;
  const pool = candidates.length > 0 ? candidates : countries;
  const raw = randomFn();
  const clamped = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999) : 0;
  const index = Math.floor(clamped * pool.length);
  return pool[index] ?? pool[0] ?? null;
}

/**
 * Builds dynamic region exploration tiles with exact live catalog counts.
 */
export function buildRegionExploreItems(
  countries: readonly CountrySummary[],
): RegionExploreItem[] {
  if (countries.length === 0) {
    return [];
  }

  const counts = new Map<CountryRegion, number>();
  for (const country of countries) {
    counts.set(country.region, (counts.get(country.region) ?? 0) + 1);
  }

  const items: RegionExploreItem[] = [];
  for (const region of REGION_ORDER) {
    const count = counts.get(region) ?? 0;
    if (count > 0) {
      items.push({
        region,
        count,
        icon: REGION_ICONS[region],
      });
    }
  }

  return items;
}
