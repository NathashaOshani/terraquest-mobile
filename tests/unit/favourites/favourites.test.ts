import { setSession } from '@/features/auth/authSlice';
import { resolveSavedCountries } from '@/features/favourites/favouritesHelpers';
import {
  addFavourite,
  clearFavourites,
  hydrateFavourites,
  removeFavourite,
  resetFavouritesState,
  selectFavouriteCount,
  selectFavouriteIds,
  selectIsFavourite,
  toggleFavourite,
} from '@/features/favourites/favouritesSlice';
import {
  buildFavouritesScope,
  createFavouritesPersistence,
} from '@/services/storage/favouritesPersistence';
import { createAppStore } from '@/store/store';
import { COUNTRIES_FIXTURE } from '../../fixtures/countriesFixture';
import { createInMemoryKeyValueStore } from '../../mocks/inMemoryKeyValueStore';

describe('Favourites state, helpers & persistence', () => {
  it('adds, removes, toggles, normalizes, deduplicates, and counts saved countries', () => {
    const store = createAppStore();
    expect(selectFavouriteIds(store.getState())).toEqual([]);
    expect(selectFavouriteCount(store.getState())).toBe(0);

    store.dispatch(addFavourite('jpn'));
    store.dispatch(addFavourite('JPN')); // duplicate ignored
    store.dispatch(addFavourite('lka'));
    store.dispatch(addFavourite('invalid')); // invalid ignored

    expect(selectFavouriteIds(store.getState())).toEqual(['JPN', 'LKA']);
    expect(selectFavouriteCount(store.getState())).toBe(2);
    expect(selectIsFavourite(store.getState(), 'JPN')).toBe(true);

    store.dispatch(toggleFavourite('FRA'));
    expect(selectFavouriteIds(store.getState())).toEqual(['JPN', 'LKA', 'FRA']);

    store.dispatch(removeFavourite('LKA'));
    expect(selectFavouriteIds(store.getState())).toEqual(['JPN', 'FRA']);

    store.dispatch(clearFavourites());
    expect(selectFavouriteIds(store.getState())).toEqual([]);
  });

  it('resolves saved countries in most-recently-saved-first order and preserves unavailable IDs', () => {
    const result = resolveSavedCountries(['JPN', 'LKA', 'ZZZ'], COUNTRIES_FIXTURE);
    expect(result.resolved.map((c) => c.code)).toEqual(['LKA', 'JPN']);
    expect(result.missingCodes).toEqual(['ZZZ']);
  });

  it('persists and restores user-scoped favourites across a simulated app restart', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createFavouritesPersistence(kv.store);
    const scope = buildFavouritesScope(42);

    await persistence.saveFavourites(['JPN', 'LKA'], scope);

    // Simulated restart: fresh Redux store hydrates from storage
    const restartedStore = createAppStore();
    const loaded = await persistence.loadFavourites(scope);
    expect(loaded).toEqual({ ok: true, data: ['JPN', 'LKA'] });

    if (loaded.ok) {
      restartedStore.dispatch(hydrateFavourites({ ids: loaded.data, scope }));
    }
    expect(selectFavouriteIds(restartedStore.getState())).toEqual(['JPN', 'LKA']);
  });

  it('resets in-memory favourites on logout without deleting persisted storage', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createFavouritesPersistence(kv.store);
    const scope = buildFavouritesScope(42);
    await persistence.saveFavourites(['JPN', 'FRA'], scope);

    const store = createAppStore();
    store.dispatch(
      setSession({
        id: 42,
        username: 'u42',
        email: 'u42@example.test',
        firstName: 'Test',
        lastName: 'User',
      }),
    );
    store.dispatch(hydrateFavourites({ ids: ['JPN', 'FRA'], scope }));
    store.dispatch(resetFavouritesState());

    expect(selectFavouriteIds(store.getState())).toEqual([]);
    expect(await persistence.loadFavourites(scope)).toEqual({ ok: true, data: ['JPN', 'FRA'] });
  });

  it('reports storage read and write failures explicitly without throwing', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createFavouritesPersistence(kv.store);
    const scope = buildFavouritesScope(7);

    kv.failNextWrite('Disk full');
    const writeRes = await persistence.saveFavourites(['JPN'], scope);
    expect(writeRes.ok).toBe(false);

    kv.failNextRead('Disk unreadable');
    const readRes = await persistence.loadFavourites(scope);
    expect(readRes.ok).toBe(false);
  });
});
