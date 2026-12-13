import { act, renderHook } from '@testing-library/react-native';

import {
  buildCountrySearchIndex,
  SEARCH_SCORE,
  searchIndexedCountries,
} from '@/features/search/searchEngine';
import {
  extractAvailableRegions,
  filterAndSortCountries,
  sortSearchResults,
} from '@/features/search/searchFilters';
import {
  boundedEditDistance,
  getMaxFuzzyDistance,
  normalizeSearchText,
  tokenizeSearchText,
} from '@/features/search/searchNormalization';
import { useDebouncedValue } from '@/features/search/useDebouncedValue';
import {
  addRecentSearchTerm,
  buildSearchHistoryScope,
  createSearchHistoryPersistence,
  MAX_RECENT_SEARCHES,
} from '@/services/storage/searchHistoryPersistence';
import { COUNTRIES_FIXTURE } from '../../fixtures/countriesFixture';
import { createInMemoryKeyValueStore } from '../../mocks/inMemoryKeyValueStore';

describe('Smart Search Engine, Filters, Debounce & History', () => {
  const index = buildCountrySearchIndex(COUNTRIES_FIXTURE);

  describe('Query normalization', () => {
    it('normalizes case, surrounding/repeated whitespace, diacritics and apostrophes', () => {
      expect(normalizeSearchText('  JAPAN  ')).toBe('japan');
      expect(normalizeSearchText("Côte   d'Ivoire")).toBe('cote d ivoire');
      expect(normalizeSearchText('   ')).toBe('');
      expect(tokenizeSearchText('Sri   Lanka')).toEqual(['sri', 'lanka']);
    });
  });

  describe('Multi-field matching & deterministic relevance ranking', () => {
    it('matches by exact name, partial prefix, official name, capital, ISO alpha-3, region and multi-token', () => {
      expect(searchIndexedCountries(index, 'Japan')[0]).toMatchObject({
        country: { code: 'JPN' },
        score: SEARCH_SCORE.EXACT_NAME,
        matchSource: 'exact_name',
      });
      expect(searchIndexedCountries(index, 'Jap')[0]).toMatchObject({
        country: { code: 'JPN' },
        matchSource: 'name_prefix',
      });
      expect(searchIndexedCountries(index, 'Federal Republic')[0]).toMatchObject({
        country: { code: 'DEU' },
        matchSource: 'official_name',
      });
      expect(searchIndexedCountries(index, 'Tokyo')[0]).toMatchObject({
        country: { code: 'JPN' },
        matchSource: 'exact_capital',
      });
      expect(searchIndexedCountries(index, 'lka')[0]).toMatchObject({
        country: { code: 'LKA' },
        matchSource: 'exact_code',
      });
      expect(searchIndexedCountries(index, 'Europe').map((r) => r.country.code)).toEqual([
        'FRA',
        'DEU',
        'GBR',
      ]);
      expect(searchIndexedCountries(index, 'asia bangkok')[0].country.code).toBe('THA');
      expect(searchIndexedCountries(index, 'cote d ivoire')[0].country.code).toBe('CIV');
      expect(searchIndexedCountries(index, '').length).toBe(COUNTRIES_FIXTURE.length);
      expect(searchIndexedCountries(index, 'AtlantisNonexistent999')).toEqual([]);
    });

    it('ranks exact/prefix matches above substring and fuzzy matches with alphabetical tie-breaking', () => {
      const customIndex = buildCountrySearchIndex([
        { ...COUNTRIES_FIXTURE[3], code: 'AAA', name: { common: 'Japen', official: null } },
        { ...COUNTRIES_FIXTURE[3], code: 'BBB', name: { common: 'New Japania', official: null } },
        { ...COUNTRIES_FIXTURE[3], code: 'CCC', name: { common: 'Japana', official: null } },
        { ...COUNTRIES_FIXTURE[3], code: 'JPN', name: { common: 'Japan', official: null } },
      ]);
      const ranked = searchIndexedCountries(customIndex, 'Japan');
      expect(ranked.map((r) => r.country.code)).toEqual(['JPN', 'CCC', 'BBB', 'AAA']);
    });
  });

  describe('Controlled typo tolerance', () => {
    it('supports single-char typo, transposition, and 2-char typo on long queries while blocking short noise', () => {
      expect(getMaxFuzzyDistance(3)).toBe(0);
      expect(getMaxFuzzyDistance(4)).toBe(1);
      expect(getMaxFuzzyDistance(7)).toBe(2);
      expect(boundedEditDistance('tokoy', 'tokyo', 1)).toBe(1);

      // Single-char omission: "Jpan" -> Japan
      expect(searchIndexedCountries(index, 'Jpan')[0].country.code).toBe('JPN');
      // Adjacent transposition: "Tokoy" -> Tokyo (Japan)
      expect(searchIndexedCountries(index, 'Tokoy')[0].country.code).toBe('JPN');
      // 2-char typo on 8-char query: "Thialnad" -> Thailand
      expect(searchIndexedCountries(index, 'Thialnad')[0].country.code).toBe('THA');
      // Short 3-char garbage query must not fuzzy-match
      expect(searchIndexedCountries(index, 'zxq')).toEqual([]);
    });
  });

  describe('Region filter, Saved-only filter & sorting', () => {
    it('extracts available regions and combines region, savedOnly, and query filters cleanly', () => {
      expect(extractAvailableRegions(COUNTRIES_FIXTURE)).toEqual([
        'Africa',
        'Asia',
        'Europe',
        'Antarctic',
      ]);

      const asiaSaved = filterAndSortCountries(
        index,
        { query: '', region: 'Asia', savedOnly: true, sortBy: 'name_asc' },
        ['LKA', 'FRA', 'THA'],
      );
      expect(asiaSaved.map((r) => r.country.code)).toEqual(['LKA', 'THA']);

      const combined = filterAndSortCountries(
        index,
        { query: 'lanka', region: 'Asia', savedOnly: true, sortBy: 'relevance' },
        ['LKA', 'THA'],
      );
      expect(combined.map((r) => r.country.code)).toEqual(['LKA']);
    });

    it('sorts by name asc/desc and population desc/asc with unavailable population always sorted last', () => {
      const base = searchIndexedCountries(index, '');
      expect(sortSearchResults(base, 'name_asc', false)[0].country.code).toBe('ATA');
      expect(sortSearchResults(base, 'name_desc', false)[0].country.code).toBe('GBR');

      const popDesc = sortSearchResults(base, 'population_desc', false).map((r) => r.country.code);
      expect(popDesc[0]).toBe('JPN');
      expect(popDesc[popDesc.length - 1]).toBe('ATA');

      const popAsc = sortSearchResults(base, 'population_asc', false).map((r) => r.country.code);
      expect(popAsc[0]).toBe('LKA');
      expect(popAsc[popDesc.length - 1]).toBe('ATA');
    });
  });

  describe('Bug 01 regression: Country alias matching (live CIV record & alternatives)', () => {
    it('matches live CIV ("Ivory Coast") via Côte d’Ivoire, Cote d\'Ivoire, Cote, Ivory Coast, and CIV', () => {
      // Curly apostrophe + diacritic
      expect(searchIndexedCountries(index, 'Côte d’Ivoire')[0].country.code).toBe('CIV');
      // Straight apostrophe
      expect(searchIndexedCountries(index, "Cote d'Ivoire")[0].country.code).toBe('CIV');
      // Partial alias prefix
      expect(searchIndexedCountries(index, 'Cote')[0].country.code).toBe('CIV');
      // Canonical live API name
      expect(searchIndexedCountries(index, 'Ivory Coast')[0].country.code).toBe('CIV');
      // ISO alpha-3 code
      expect(searchIndexedCountries(index, 'CIV')[0].country.code).toBe('CIV');
    });

    it('supports curated alternative country names without duplicating results or overriding exact names', () => {
      expect(searchIndexedCountries(index, 'UK')[0].country.code).toBe('GBR');
      expect(searchIndexedCountries(index, 'Britain')[0].country.code).toBe('GBR');
      expect(searchIndexedCountries(index, 'Ceylon')[0].country.code).toBe('LKA');
      expect(searchIndexedCountries(index, 'Türkiye')[0].country.code).toBe('TUR');

      // No duplicate country entries in results
      const results = searchIndexedCountries(index, 'c');
      const uniqueCodes = new Set(results.map((r) => r.country.code));
      expect(uniqueCodes.size).toBe(results.length);

      // Exact canonical name (score 1000) outranks exact alias (score 920)
      const competitionIndex = buildCountrySearchIndex([
        { ...COUNTRIES_FIXTURE[0], code: 'GBR', name: { common: 'United Kingdom', official: null } },
        { ...COUNTRIES_FIXTURE[0], code: 'ZZZ', name: { common: 'Britain', official: null } },
      ]);
      const ranked = searchIndexedCountries(competitionIndex, 'Britain');
      expect(ranked.map((r) => r.country.code)).toEqual(['ZZZ', 'GBR']);
      expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
    });
  });

  describe('300ms Debounce & User-Scoped Recent Search History', () => {
    afterEach(() => {
      jest.useRealTimers();
    });

    it('debounces typed values by 300ms and resets immediately when cleared to empty', async () => {
      jest.useFakeTimers();
      const { result, rerender } = await renderHook(
        ({ val }: { val: string }) => useDebouncedValue(val, 300),
        { initialProps: { val: '' } },
      );

      await rerender({ val: 'Japan' });
      expect(result.current).toBe('');

      await act(async () => {
        jest.advanceTimersByTime(299);
      });
      expect(result.current).toBe('');

      await act(async () => {
        jest.advanceTimersByTime(1);
      });
      expect(result.current).toBe('Japan');

      // Clearing to empty resets at 0ms without waiting 300ms
      await rerender({ val: '' });
      await act(async () => {
        jest.advanceTimersByTime(0);
      });
      expect(result.current).toBe('');
    });

    it('deduplicates, caps at 8, persists per user, and clears recent searches', async () => {
      let terms: string[] = [];
      for (let i = 1; i <= 10; i += 1) {
        terms = addRecentSearchTerm(terms, `Query ${i}`);
      }
      expect(terms).toHaveLength(MAX_RECENT_SEARCHES);
      expect(terms[0]).toBe('Query 10');

      terms = addRecentSearchTerm(terms, '  query 5 ');
      expect(terms[0]).toBe('query 5');
      expect(terms).toHaveLength(MAX_RECENT_SEARCHES);

      const kv = createInMemoryKeyValueStore();
      const history = createSearchHistoryPersistence(kv.store);
      const scopeA = buildSearchHistoryScope(1);
      const scopeB = buildSearchHistoryScope(2);

      await history.saveHistory(['Japan', 'Tokyo'], scopeA);
      await history.saveHistory(['Berlin'], scopeB);

      expect(await history.loadHistory(scopeA)).toEqual({ ok: true, data: ['Japan', 'Tokyo'] });
      expect(await history.loadHistory(scopeB)).toEqual({ ok: true, data: ['Berlin'] });

      await history.clearHistory(scopeA);
      expect(await history.loadHistory(scopeA)).toEqual({ ok: true, data: [] });
      expect(await history.loadHistory(scopeB)).toEqual({ ok: true, data: ['Berlin'] });
    });
  });
});
