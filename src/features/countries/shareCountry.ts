import { Platform, Share } from 'react-native';

import {
  formatArea,
  formatCapitals,
  formatPopulation,
} from '@/features/countries/countryFormatters';
import type { CountryDetails } from '@/features/countries/countryTypes';

export interface ShareCountryResult {
  status: 'shared' | 'copied' | 'dismissed' | 'unavailable' | 'failed';
  message?: string;
}

/**
 * Builds a concise, validated plain-text country summary for sharing.
 * Excludes private user data, localhost links, and unavailable fields.
 */
export function buildCountryShareText(country: CountryDetails): string {
  const lines: string[] = [];
  const locationParts = [country.region, country.subregion].filter(Boolean);
  lines.push(`${country.name.common} (${country.code}) — ${locationParts.join(', ')}`);

  if (country.capitals.length > 0) {
    lines.push(`Capital: ${formatCapitals(country.capitals)}`);
  }
  if (country.population > 0) {
    lines.push(`Population: ${formatPopulation(country.population)}`);
  }
  if (country.area !== null) {
    lines.push(`Area: ${formatArea(country.area)}`);
  }
  if (country.languages.length > 0) {
    lines.push(`Languages: ${country.languages.join(', ')}`);
  }
  if (country.currencies.length > 0) {
    const currencySummary = country.currencies
      .map((c) => (c.symbol ? `${c.name} (${c.code}, ${c.symbol})` : `${c.name} (${c.code})`))
      .join(', ');
    lines.push(`Currencies: ${currencySummary}`);
  }

  lines.push('Discovered on TerraQuest — Discover beyond borders.');
  return lines.join('\n');
}

/**
 * Shares a country summary using the native React Native Share sheet on
 * Android/iOS, or the Web Share API with a safe clipboard fallback on Web.
 * Guards browser-only globals so Expo Web SSR remains safe.
 */
export async function shareCountrySummary(country: CountryDetails): Promise<ShareCountryResult> {
  const text = buildCountryShareText(country);
  const title = `${country.name.common} — TerraQuest`;

  if (Platform.OS !== 'web') {
    try {
      const result = await Share.share({
        title,
        message: text,
      });
      if (result.action === Share.dismissedAction) {
        return { status: 'dismissed' };
      }
      return { status: 'shared' };
    } catch {
      return {
        status: 'failed',
        message: 'Unable to open the share sheet right now.',
      };
    }
  }

  // Web runtime (SSR-safe check)
  if (typeof navigator === 'undefined') {
    return {
      status: 'unavailable',
      message: 'Sharing is unavailable in this environment.',
    };
  }

  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return { status: 'shared' };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return { status: 'dismissed' };
      }
      // Fall through to clipboard fallback if Web Share rejects.
    }
  }

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return {
        status: 'copied',
        message: 'Country summary copied to clipboard.',
      };
    } catch {
      return {
        status: 'failed',
        message: 'Could not copy the country summary to your clipboard.',
      };
    }
  }

  return {
    status: 'unavailable',
    message: 'Sharing and clipboard access are not supported in this browser.',
  };
}
