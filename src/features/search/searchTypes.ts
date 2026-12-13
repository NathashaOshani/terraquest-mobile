import type { CountryRegion, CountrySummary } from '@/features/countries/countryTypes';

export type RegionFilter = 'ALL' | CountryRegion;

export type SearchSortOption =
  | 'relevance'
  | 'name_asc'
  | 'name_desc'
  | 'population_desc'
  | 'population_asc';

export type SearchMatchSource =
  | 'none'
  | 'exact_name'
  | 'exact_code'
  | 'exact_alias'
  | 'name_prefix'
  | 'alias_prefix'
  | 'exact_capital'
  | 'capital_prefix'
  | 'name_substring'
  | 'alias_substring'
  | 'capital_substring'
  | 'official_name'
  | 'multi_token'
  | 'region'
  | 'fuzzy_name'
  | 'fuzzy_capital';

export interface IndexedCountry {
  country: CountrySummary;
  normalizedName: string;
  nameTokens: string[];
  normalizedOfficial: string | null;
  normalizedAliases: string[];
  aliasTokens: string[];
  normalizedCode: string;
  normalizedCapitals: string[];
  capitalTokens: string[];
  normalizedRegion: string;
  searchableTokens: string[];
}

export interface CountrySearchResult {
  country: CountrySummary;
  score: number;
  matchSource: SearchMatchSource;
  matchHint?: string;
}

export interface CountrySearchCriteria {
  query: string;
  region: RegionFilter;
  savedOnly: boolean;
  sortBy: SearchSortOption;
}
