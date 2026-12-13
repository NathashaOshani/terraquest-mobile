import type { CountryCode } from '@/features/favourites/favouritesTypes';

/**
 * Curated country search aliases keyed by ISO 3166-1 alpha-3 code.
 *
 * Kept strictly separate from CountrySummary / CountryDetails API domain models
 * so display names remain faithful to the live provider while users can still
 * find countries by official endonyms, alternative English names, or common
 * historical/colloquial names (e.g., "Côte d'Ivoire" for CIV when the API
 * returns "Ivory Coast").
 */
export const COUNTRY_SEARCH_ALIASES: Partial<Record<CountryCode, readonly string[]>> = {
  CIV: ['Ivory Coast', 'Côte d’Ivoire', "Cote d'Ivoire"],
  USA: ['United States', 'United States of America', 'USA', 'America'],
  GBR: ['United Kingdom', 'UK', 'Britain', 'Great Britain'],
  CZE: ['Czechia', 'Czech Republic'],
  TUR: ['Türkiye', 'Turkey'],
  LKA: ['Sri Lanka', 'Ceylon'],
  MMR: ['Myanmar', 'Burma'],
  SWZ: ['Eswatini', 'Swaziland'],
  CPV: ['Cabo Verde', 'Cape Verde'],
  TLS: ['Timor-Leste', 'East Timor'],
};

export function getCountryAliases(code: CountryCode): readonly string[] {
  return COUNTRY_SEARCH_ALIASES[code] ?? [];
}
