import { resolveRecentlyViewedCountries } from '@/features/recently-viewed/recentlyViewedHelpers';
import {
  clearRecentlyViewed,
  hydrateRecentlyViewed,
  recordRecentlyViewed,
  resetRecentlyViewedState,
  selectRecentlyViewedCount,
  selectRecentlyViewedIds,
} from '@/features/recently-viewed/recentlyViewedSlice';
import {
  buildRecentlyViewedScope,
  createRecentlyViewedPersistence,
  MAX_RECENTLY_VIEWED,
} from '@/services/storage/recentlyViewedPersistence';
import { createAppStore } from '@/store/store';
import { COUNTRIES_FIXTURE } from '../../fixtures/countriesFixture';
import { createInMemoryKeyValueStore } from '../../mocks/inMemoryKeyValueStore';

describe('Recently Viewed Destinations', () => {
  it('records, deduplicates, orders most-recent-first, caps at 8, ignores invalid IDs, and resolves from catalog', () => {
    const store = createAppStore();
    const codes = ['AAA', 'BBB', 'CCC', 'DDD', 'EEE', 'FRA', 'JPN', 'LKA', 'THA', 'DEU'];
    for (const c of codes) {
      store.dispatch(recordRecentlyViewed(c.toLowerCase()));
    }
    store.dispatch(recordRecentlyViewed('invalid-code'));

    expect(selectRecentlyViewedCount(store.getState())).toBe(MAX_RECENTLY_VIEWED);
    expect(selectRecentlyViewedIds(store.getState())[0]).toBe('DEU');

    // Re-viewing FRA moves it to the front without duplicating
    store.dispatch(recordRecentlyViewed('FRA'));
    expect(selectRecentlyViewedIds(store.getState())[0]).toBe('FRA');
    expect(selectRecentlyViewedCount(store.getState())).toBe(MAX_RECENTLY_VIEWED);

    const resolved = resolveRecentlyViewedCountries(
      selectRecentlyViewedIds(store.getState()),
      COUNTRIES_FIXTURE,
    );
    expect(resolved[0].code).toBe('FRA');

    store.dispatch(clearRecentlyViewed());
    expect(selectRecentlyViewedIds(store.getState())).toEqual([]);
  });

  it('persists per user, resets in-memory on logout non-destructively, and reports storage errors', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createRecentlyViewedPersistence(kv.store);
    const scope = buildRecentlyViewedScope(9);

    await persistence.saveRecentlyViewed(['LKA', 'JPN'], scope);
    expect(await persistence.loadRecentlyViewed(scope)).toEqual({ ok: true, data: ['LKA', 'JPN'] });

    const store = createAppStore();
    store.dispatch(hydrateRecentlyViewed({ ids: ['LKA', 'JPN'], scope }));
    store.dispatch(resetRecentlyViewedState());
    expect(selectRecentlyViewedIds(store.getState())).toEqual([]);
    // Persisted storage remains intact after logout reset
    expect(await persistence.loadRecentlyViewed(scope)).toEqual({ ok: true, data: ['LKA', 'JPN'] });

    kv.failNextRead('Storage unavailable');
    expect((await persistence.loadRecentlyViewed(scope)).ok).toBe(false);
  });
});
