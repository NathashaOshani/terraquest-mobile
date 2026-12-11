import type { ImageSource } from 'expo-image';

import type { CountryCode } from '@/features/favourites/favouritesTypes';

export interface MediaAttribution {
  creator: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  fileTitle: string;
}

export interface DestinationPhoto {
  id: string;
  source: ImageSource | number;
  location: string;
  caption: string;
  alt: string;
  attribution: MediaAttribution;
}

export interface DestinationMediaEntry {
  code: CountryCode;
  hero: DestinationPhoto;
  gallery: readonly DestinationPhoto[];
}

export type EditorialMediaKey =
  | 'welcome'
  | 'onboarding_discover'
  | 'onboarding_search'
  | 'onboarding_favourites';
