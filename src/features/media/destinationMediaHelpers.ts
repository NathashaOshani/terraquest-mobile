import type { CountryRegion } from '@/features/countries/countryTypes';
import { normalizeCountryCode, type CountryCode } from '@/features/favourites/favouritesTypes';
import { DESTINATION_REMOTE_MEDIA_MANIFEST } from '@/features/media/destinationMediaManifest';
import {
  DESTINATION_MEDIA_REGISTRY,
  EDITORIAL_MEDIA_REGISTRY,
} from '@/features/media/destinationMediaRegistry';
import type {
  DestinationMediaEntry,
  DestinationPhoto,
  EditorialMediaKey,
  MediaAttribution,
} from '@/features/media/destinationMediaTypes';

/**
 * Hybrid ordered destination media resolution:
 * 1. Verified local photograph (`DESTINATION_MEDIA_REGISTRY`)
 * 2. Verified remote photograph (`DESTINATION_REMOTE_MEDIA_MANIFEST`)
 * 3. Returns `null` so `DestinationImage` renders `CountryFlagImage` (Tier 3)
 *    and neutral globe placeholder if flag also fails (Tier 4).
 */
export function getDestinationMedia(rawCode?: string | null): DestinationMediaEntry | null {
  if (!rawCode) {
    return null;
  }
  const code = normalizeCountryCode(rawCode);
  if (!code) {
    return null;
  }
  return DESTINATION_MEDIA_REGISTRY[code] ?? DESTINATION_REMOTE_MEDIA_MANIFEST[code] ?? null;
}

export function getDestinationHeroPhoto(rawCode?: string | null): DestinationPhoto | null {
  return getDestinationMedia(rawCode)?.hero ?? null;
}

export function getDestinationGallery(rawCode?: string | null): DestinationPhoto[] {
  const entry = getDestinationMedia(rawCode);
  if (!entry) {
    return [];
  }
  return [entry.hero, ...entry.gallery];
}

export function hasDestinationMedia(rawCode?: string | null): boolean {
  return getDestinationMedia(rawCode) !== null;
}

export function getEditorialPhoto(key: EditorialMediaKey): DestinationPhoto {
  return EDITORIAL_MEDIA_REGISTRY[key];
}

const REGION_REPRESENTATIVE_CODES: Partial<Record<CountryRegion, CountryCode>> = {
  Africa: 'EGY',
  Americas: 'CAN',
  Asia: 'JPN',
  Europe: 'CHE',
  Oceania: 'AUS',
  Antarctic: 'BVT',
};

/**
 * Returns a geographically accurate, verified representative photograph for a
 * catalog region by reusing the corresponding verified country entry.
 */
export function getRegionRepresentativePhoto(region: CountryRegion): DestinationPhoto | null {
  const code = REGION_REPRESENTATIVE_CODES[region];
  if (!code) {
    return null;
  }
  return getDestinationHeroPhoto(code);
}

export function getLocalVerifiedDestinationCodes(): CountryCode[] {
  return Object.keys(DESTINATION_MEDIA_REGISTRY) as CountryCode[];
}

export function getRemoteVerifiedDestinationCodes(): CountryCode[] {
  return Object.keys(DESTINATION_REMOTE_MEDIA_MANIFEST) as CountryCode[];
}

export function getVerifiedDestinationCodes(): CountryCode[] {
  return Array.from(
    new Set([
      ...getLocalVerifiedDestinationCodes(),
      ...getRemoteVerifiedDestinationCodes(),
    ]),
  );
}

export function formatAttributionLine(attribution: MediaAttribution): string {
  return `Photo: ${attribution.creator} · ${attribution.license} (Wikimedia Commons)`;
}
