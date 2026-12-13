import {
  buildCountryDetailsHref,
  parseCountryIdParam,
} from '@/features/countries/countryRouteParams';
import { parseSearchRegionParam } from '@/features/search/searchRouteParams';

describe('Navigation route parameter validation', () => {
  describe('parseCountryIdParam & buildCountryDetailsHref', () => {
    it('normalizes valid ISO alpha-3 identifiers and builds typed Country Details hrefs', () => {
      expect(parseCountryIdParam('lka')).toEqual({ valid: true, code: 'LKA' });
      expect(parseCountryIdParam('  JPN ')).toEqual({ valid: true, code: 'JPN' });
      expect(parseCountryIdParam(['fra', 'deu'])).toEqual({ valid: true, code: 'FRA' });
      expect(buildCountryDetailsHref('lka')).toEqual({
        pathname: '/(app)/country/[id]',
        params: { id: 'LKA' },
      });
    });

    it('rejects missing, malformed, wrong-length, or non-alphabetic identifiers', () => {
      expect(parseCountryIdParam(undefined).valid).toBe(false);
      expect(parseCountryIdParam('').valid).toBe(false);
      expect(parseCountryIdParam('US').valid).toBe(false);
      expect(parseCountryIdParam('USA1').valid).toBe(false);
      expect(parseCountryIdParam('123').valid).toBe(false);
      expect(buildCountryDetailsHref('INVALID')).toBeNull();
    });
  });

  describe('parseSearchRegionParam', () => {
    it('normalizes valid regions and falls back to ALL for invalid or missing values', () => {
      expect(parseSearchRegionParam('Asia')).toBe('Asia');
      expect(parseSearchRegionParam('  europe ')).toBe('Europe');
      expect(parseSearchRegionParam(['Americas', 'Africa'])).toBe('Americas');
      expect(parseSearchRegionParam('Atlantis')).toBe('ALL');
      expect(parseSearchRegionParam('')).toBe('ALL');
      expect(parseSearchRegionParam(undefined)).toBe('ALL');
    });
  });
});
