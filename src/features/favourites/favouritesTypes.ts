/**
 * Normalized ISO 3166-1 alpha-3 country identifier (e.g., 'LKA', 'JPN', 'FRA').
 */
export type CountryCode = string;

export interface FavouritesState {
  ids: CountryCode[];
  isHydrated: boolean;
  hydratedScope: string | null;
  lastUpdatedAt: string | null;
  storageError: string | null;
}

const ISO_ALPHA3_PATTERN = /^[A-Z]{3}$/;

export function normalizeCountryCode(rawCode: string): CountryCode | null {
  const normalized = rawCode.trim().toUpperCase();
  if (!ISO_ALPHA3_PATTERN.test(normalized)) {
    return null;
  }
  return normalized;
}

export function deduplicateCountryCodes(codes: readonly string[]): CountryCode[] {
  const seen = new Set<CountryCode>();
  const result: CountryCode[] = [];

  for (const rawCode of codes) {
    if (typeof rawCode !== 'string') {
      continue;
    }
    const normalized = normalizeCountryCode(rawCode);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(normalized);
    }
  }

  return result;
}
