import type { Href } from 'expo-router';

import {
  normalizeCountryCode,
  type CountryCode,
} from '@/features/favourites/favouritesTypes';

export type CountryIdParseResult =
  | { valid: true; code: CountryCode }
  | { valid: false; reason: 'missing' | 'invalid'; rawValue: string };

/**
 * Validates and normalizes the dynamic `[id]` route parameter for Country Details.
 * Accepts only a single 3-letter ISO alpha-3 country code.
 */
export function parseCountryIdParam(rawId: string | string[] | undefined): CountryIdParseResult {
  const value = Array.isArray(rawId) ? rawId[0] : rawId;
  if (typeof value !== 'string' || value.trim().length === 0) {
    return { valid: false, reason: 'missing', rawValue: '' };
  }

  const normalized = normalizeCountryCode(value);
  if (!normalized) {
    return { valid: false, reason: 'invalid', rawValue: value.trim() };
  }

  return { valid: true, code: normalized };
}

/**
 * Builds a type-safe Expo Router Href for Country Details using only a validated
 * ISO alpha-3 country code. Never pass full country objects through route params.
 */
export function buildCountryDetailsHref(code: CountryCode): Href | null {
  const normalized = normalizeCountryCode(code);
  if (!normalized) {
    return null;
  }

  return {
    pathname: '/(app)/country/[id]',
    params: { id: normalized },
  };
}
