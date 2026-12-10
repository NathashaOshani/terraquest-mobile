import { z } from 'zod';

import type {
  CountryCurrency,
  CountryDetails,
  CountryFlag,
  CountryRegion,
  CountrySummary,
} from '@/features/countries/countryTypes';
import {
  deduplicateCountryCodes,
  normalizeCountryCode,
} from '@/features/favourites/favouritesTypes';

const apiFlagsSchema = z
  .object({
    png: z.string().optional().nullable(),
    svg: z.string().optional().nullable(),
    alt: z.string().optional().nullable(),
  })
  .optional()
  .nullable();

const apiLanguageSchema = z.object({
  name: z.string().optional().nullable(),
});

const apiCurrencySchema = z.object({
  code: z.string().optional().nullable(),
  name: z.string().optional().nullable(),
  symbol: z.string().optional().nullable(),
});

/**
 * External APICountries (`https://www.apicountries.com`) record schema.
 * Keeps external API contracts isolated from internal domain models.
 */
const apiCountryRecordSchema = z.object({
  alpha3Code: z.string(),
  name: z.string(),
  nativeName: z.string().optional().nullable(),
  capital: z.union([z.string(), z.array(z.string())]).optional().nullable(),
  region: z.string().optional().nullable(),
  subregion: z.string().optional().nullable(),
  population: z.number().optional().nullable(),
  area: z.number().optional().nullable(),
  flags: apiFlagsSchema,
  languages: z.array(apiLanguageSchema).optional().nullable(),
  currencies: z.array(apiCurrencySchema).optional().nullable(),
  timezones: z.array(z.string()).optional().nullable(),
  borders: z.array(z.string()).optional().nullable(),
});

type ApiCountryRecord = z.infer<typeof apiCountryRecordSchema>;

export type TransformResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

const REGION_MAP: Record<string, CountryRegion> = {
  africa: 'Africa',
  americas: 'Americas',
  asia: 'Asia',
  europe: 'Europe',
  oceania: 'Oceania',
  antarctic: 'Antarctic',
  'antarctic ocean': 'Antarctic',
  polar: 'Antarctic',
};

export function normalizeCountryRegion(rawRegion?: string | null): CountryRegion {
  if (!rawRegion) {
    return 'Other';
  }
  const key = rawRegion.trim().toLowerCase();
  return REGION_MAP[key] ?? 'Other';
}

function sanitizeImageUrl(rawUrl?: string | null): string | null {
  if (!rawUrl) {
    return null;
  }
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return null;
}

function parseCapitals(rawCapital: ApiCountryRecord['capital']): string[] {
  if (!rawCapital) {
    return [];
  }
  const list = Array.isArray(rawCapital) ? rawCapital : [rawCapital];
  return list.map((item) => item.trim()).filter((item) => item.length > 0);
}

function parseFlag(rawFlags: ApiCountryRecord['flags'], countryName: string): CountryFlag {
  const pngUrl = sanitizeImageUrl(rawFlags?.png);
  const svgUrl = sanitizeImageUrl(rawFlags?.svg);
  const alt =
    typeof rawFlags?.alt === 'string' && rawFlags.alt.trim().length > 0
      ? rawFlags.alt.trim()
      : `Flag of ${countryName}`;

  return {
    url: pngUrl ?? svgUrl,
    svgUrl,
    alt,
  };
}

function parsePopulation(rawPopulation?: number | null): number {
  if (typeof rawPopulation !== 'number' || !Number.isFinite(rawPopulation) || rawPopulation < 0) {
    return 0;
  }
  return Math.round(rawPopulation);
}

function parseArea(rawArea?: number | null): number | null {
  if (typeof rawArea !== 'number' || !Number.isFinite(rawArea) || rawArea < 0) {
    return null;
  }
  return rawArea;
}

function parseLanguages(rawLanguages: ApiCountryRecord['languages']): string[] {
  if (!rawLanguages || rawLanguages.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const entry of rawLanguages) {
    const name = entry.name?.trim();
    if (name && !seen.has(name)) {
      seen.add(name);
      result.push(name);
    }
  }
  return result;
}

function parseCurrencies(rawCurrencies: ApiCountryRecord['currencies']): CountryCurrency[] {
  if (!rawCurrencies || rawCurrencies.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const result: CountryCurrency[] = [];
  for (const entry of rawCurrencies) {
    const code = entry.code?.trim().toUpperCase();
    const name = entry.name?.trim();
    if (!code || !name || seen.has(code)) {
      continue;
    }
    seen.add(code);
    const symbol = entry.symbol?.trim() || null;
    result.push({ code, name, symbol });
  }
  return result;
}

function parseTimezones(rawTimezones: ApiCountryRecord['timezones']): string[] {
  if (!rawTimezones || rawTimezones.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const tz of rawTimezones) {
    const cleaned = tz.trim();
    if (cleaned && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
    }
  }
  return result;
}

export function transformCountrySummary(raw: unknown): CountrySummary | null {
  const parsed = apiCountryRecordSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }

  const record = parsed.data;
  const code = normalizeCountryCode(record.alpha3Code);
  const commonName = record.name.trim();
  if (!code || commonName.length === 0) {
    return null;
  }

  return {
    code,
    name: {
      common: commonName,
      // APICountries does not provide a separate English official name; never fabricate one.
      official: null,
    },
    capitals: parseCapitals(record.capital),
    region: normalizeCountryRegion(record.region),
    population: parsePopulation(record.population),
    flag: parseFlag(record.flags, commonName),
  };
}

export function transformCountryDetails(raw: unknown): CountryDetails | null {
  const parsed = apiCountryRecordSchema.safeParse(raw);
  if (!parsed.success) {
    return null;
  }

  const summary = transformCountrySummary(parsed.data);
  if (!summary) {
    return null;
  }

  const record = parsed.data;
  const subregion = record.subregion?.trim() || null;

  return {
    ...summary,
    subregion,
    languages: parseLanguages(record.languages),
    currencies: parseCurrencies(record.currencies),
    area: parseArea(record.area),
    timezones: parseTimezones(record.timezones),
    borders: record.borders ? deduplicateCountryCodes(record.borders) : [],
  };
}

/**
 * Validates and transforms the top-level country list response.
 * - Rejects non-array top-level payloads.
 * - Preserves valid records when partial malformed records exist.
 * - Rejects non-empty arrays where zero records pass validation so malformed
 *   payloads never turn into misleading successful empty results.
 * - Deduplicates by ISO alpha-3 code and sorts deterministically by common name.
 */
export function transformCountryListResponse(raw: unknown): TransformResult<CountrySummary[]> {
  if (!Array.isArray(raw)) {
    return {
      ok: false,
      message: 'Received an unexpected country list format from the server.',
    };
  }

  if (raw.length === 0) {
    return { ok: true, data: [] };
  }

  const byCode = new Map<string, CountrySummary>();
  for (const item of raw) {
    const summary = transformCountrySummary(item);
    if (summary && !byCode.has(summary.code)) {
      byCode.set(summary.code, summary);
    }
  }

  if (byCode.size === 0) {
    return {
      ok: false,
      message: 'Country data received from the server could not be validated.',
    };
  }

  const sorted = Array.from(byCode.values()).sort((a, b) =>
    a.name.common.localeCompare(b.name.common, 'en', { sensitivity: 'base' }),
  );

  return { ok: true, data: sorted };
}

/**
 * Validates and transforms a single-country detail response.
 * Accepts either a single JSON object (APICountries `/alpha/{code}`) or a
 * single-element array for defensive provider compatibility.
 */
export function transformCountryDetailsResponse(raw: unknown): TransformResult<CountryDetails> {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  const details = transformCountryDetails(candidate);

  if (!details) {
    return {
      ok: false,
      message: 'Received an unexpected country details format from the server.',
    };
  }

  return { ok: true, data: details };
}
