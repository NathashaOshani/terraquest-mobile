import {
  normalizeCountryRegion,
  transformCountryDetailsResponse,
  transformCountryListResponse,
} from '@/features/countries/countryTransformers';
import { normalizeApiError } from '@/services/api/apiConfig';

describe('Country API response validation & transformation', () => {
  it('validates and transforms a valid country catalog, deduplicating codes and sorting alphabetically', () => {
    const raw = [
      {
        alpha3Code: 'jpn',
        name: 'Japan',
        capital: 'Tokyo',
        region: 'Asia',
        population: 125836021,
        flags: { png: 'https://flagcdn.com/w320/jp.png', svg: 'https://flagcdn.com/jp.svg' },
      },
      {
        alpha3Code: 'LKA',
        name: 'Sri Lanka',
        capital: ['Sri Jayawardenepura Kotte', 'Colombo'],
        region: 'Asia',
        population: 21919000,
        flags: { png: 'https://flagcdn.com/w320/lk.png', svg: 'https://flagcdn.com/lk.svg' },
      },
      // Duplicate JPN entry should be ignored
      {
        alpha3Code: 'JPN',
        name: 'Japan Duplicate',
        region: 'Asia',
        population: 100,
      },
    ];

    const result = transformCountryListResponse(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data).toHaveLength(2);
      expect(result.data.map((c) => c.code)).toEqual(['JPN', 'LKA']);
      expect(result.data[1].capitals).toEqual(['Sri Jayawardenepura Kotte', 'Colombo']);
      expect(result.data[0].flag.svgUrl).toBe('https://flagcdn.com/jp.svg');
      expect(result.data[0].flag.alt).toBe('Flag of Japan');
    }
  });

  it('validates a detailed country response including missing optional fields safely', () => {
    const raw = {
      alpha3Code: 'lka',
      name: 'Sri Lanka',
      capital: 'Sri Jayawardenepura Kotte',
      region: 'Asia',
      subregion: 'Southern Asia',
      population: 21919000,
      area: 65610,
      languages: [{ name: 'Sinhala' }, { name: 'Tamil' }, { name: 'Sinhala' }],
      currencies: [{ code: 'lkr', name: 'Sri Lankan rupee', symbol: 'Rs' }],
      timezones: ['UTC+05:30'],
      borders: ['ind', 'IND', 'invalid'],
    };

    const result = transformCountryDetailsResponse(raw);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.code).toBe('LKA');
      expect(result.data.languages).toEqual(['Sinhala', 'Tamil']);
      expect(result.data.currencies).toEqual([
        { code: 'LKR', name: 'Sri Lankan rupee', symbol: 'Rs' },
      ]);
      expect(result.data.borders).toEqual(['IND']);
    }

    // Minimal record with missing optional fields
    const minimal = transformCountryDetailsResponse({
      alpha3Code: 'ATA',
      name: 'Antarctica',
      region: 'Polar',
    });
    expect(minimal.ok).toBe(true);
    if (minimal.ok) {
      expect(minimal.data.capitals).toEqual([]);
      expect(minimal.data.currencies).toEqual([]);
      expect(minimal.data.languages).toEqual([]);
      expect(minimal.data.region).toBe('Antarctic');
      expect(minimal.data.area).toBeNull();
    }
  });

  it('handles empty catalogs and rejects malformed top-level or all-invalid payloads', () => {
    const empty = transformCountryListResponse([]);
    expect(empty).toEqual({ ok: true, data: [] });

    const notArray = transformCountryListResponse({ countries: [] });
    expect(notArray.ok).toBe(false);

    const allInvalid = transformCountryListResponse([
      { alpha3Code: 'INVALID_CODE', name: 'Nowhere' },
      { alpha3Code: '12', name: '' },
    ]);
    expect(allInvalid.ok).toBe(false);
  });

  it('maps regions and normalizes HTTP/network/parsing errors consistently', () => {
    expect(normalizeCountryRegion('Polar')).toBe('Antarctic');
    expect(normalizeCountryRegion('Antarctic Ocean')).toBe('Antarctic');
    expect(normalizeCountryRegion('UnknownRegion')).toBe('Other');

    expect(normalizeApiError({ status: 'FETCH_ERROR', error: 'Network down' }).kind).toBe('NETWORK');
    expect(normalizeApiError({ status: 'PARSING_ERROR', originalStatus: 404, data: '', error: '' }).kind).toBe('NOT_FOUND');
    expect(normalizeApiError({ status: 500, data: null }).kind).toBe('HTTP_ERROR');
  });
});
