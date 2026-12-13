import type { CountryCode } from '@/features/favourites/favouritesTypes';

export type CountryRegion =
  | 'Africa'
  | 'Americas'
  | 'Asia'
  | 'Europe'
  | 'Oceania'
  | 'Antarctic'
  | 'Other';

export interface CountryName {
  common: string;
  official: string | null;
}

export interface CountryFlag {
  url: string | null;
  svgUrl: string | null;
  alt: string;
}

export interface CountryCurrency {
  code: string;
  name: string;
  symbol: string | null;
}

export interface CountrySummary {
  code: CountryCode;
  name: CountryName;
  capitals: string[];
  region: CountryRegion;
  population: number;
  flag: CountryFlag;
}

export interface CountryDetails extends CountrySummary {
  subregion: string | null;
  languages: string[];
  currencies: CountryCurrency[];
  area: number | null;
  timezones: string[];
  borders: CountryCode[];
}
