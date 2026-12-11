import {
  configureAppearancePersistenceForTesting,
  flushAppearanceWriteQueue,
  hydrateAppearanceFromStorage,
} from '@/features/appearance/appearancePersistenceMiddleware';
import {
  selectAppearancePreference,
  selectAppearanceStorageError,
  selectIsAppearanceHydrated,
  setAppearancePreference,
} from '@/features/appearance/appearanceSlice';
import { addFavourite, selectFavouriteIds } from '@/features/favourites/favouritesSlice';
import {
  createAppearancePersistence,
  getAppearanceStorageKey,
} from '@/services/storage/appearancePersistence';
import { createAppStore } from '@/store/store';
import {
  DEFAULT_APPEARANCE_PREFERENCE,
  resolveAppearance,
} from '@/theme/appearanceTypes';
import { createInMemoryKeyValueStore } from '../../mocks/inMemoryKeyValueStore';

describe('Appearance & Persistent Dark Mode', () => {
  afterEach(() => {
    configureAppearancePersistenceForTesting();
  });

  it('resolves Light, Dark, System, and unavailable system colour schemes safely', () => {
    expect(resolveAppearance('light', 'dark')).toBe('light');
    expect(resolveAppearance('dark', 'light')).toBe('dark');
    expect(resolveAppearance('system', 'dark')).toBe('dark');
    expect(resolveAppearance('system', 'light')).toBe('light');
    expect(resolveAppearance('system', null)).toBe('light');
    expect(resolveAppearance('system', undefined)).toBe('light');
  });

  it('handles missing, valid, invalid, and corrupted stored preferences safely', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createAppearancePersistence(kv.store);

    expect(await persistence.loadAppearancePreference()).toEqual({
      ok: true,
      data: DEFAULT_APPEARANCE_PREFERENCE,
    });

    for (const pref of ['light', 'dark', 'system'] as const) {
      await persistence.saveAppearancePreference(pref);
      expect(await persistence.loadAppearancePreference()).toEqual({ ok: true, data: pref });
    }

    kv.data.set(
      getAppearanceStorageKey(),
      JSON.stringify({ version: 1, preference: 'ultraviolet', updatedAt: '2026-12-11' }),
    );
    expect(await persistence.loadAppearancePreference()).toEqual({ ok: true, data: 'system' });

    kv.data.set(getAppearanceStorageKey(), '{corrupt-json');
    expect(await persistence.loadAppearancePreference()).toEqual({ ok: true, data: 'system' });
  });

  it('preserves FIFO write ordering during rapid switching and restores after simulated restart', async () => {
    const kv = createInMemoryKeyValueStore();
    const writeOrder: string[] = [];
    const trackedStore = {
      ...kv.store,
      async setItem(key: string, value: string) {
        const parsed = JSON.parse(value);
        await kv.store.setItem(key, value);
        writeOrder.push(parsed.preference);
      },
    };
    const persistence = createAppearancePersistence(trackedStore);
    configureAppearancePersistenceForTesting(persistence);

    const store = createAppStore();
    store.dispatch(addFavourite('JPN'));
    store.dispatch(setAppearancePreference('light'));
    store.dispatch(setAppearancePreference('dark'));
    store.dispatch(setAppearancePreference('system'));
    store.dispatch(setAppearancePreference('dark'));
    await flushAppearanceWriteQueue();

    expect(writeOrder).toEqual(['light', 'dark', 'system', 'dark']);
    expect(selectAppearancePreference(store.getState())).toBe('dark');
    // Changing appearance must not disturb unrelated favourites state
    expect(selectFavouriteIds(store.getState())).toEqual(['JPN']);

    // Simulated restart
    const restartedStore = createAppStore();
    expect(selectIsAppearanceHydrated(restartedStore.getState())).toBe(false);
    await restartedStore.dispatch(hydrateAppearanceFromStorage());
    expect(selectIsAppearanceHydrated(restartedStore.getState())).toBe(true);
    expect(selectAppearancePreference(restartedStore.getState())).toBe('dark');
  });

  it('prevents stale startup hydration from overwriting a newer user preference and reports storage errors', async () => {
    let resolveSlowRead!: (val: string | null) => void;
    const racePersistence = createAppearancePersistence({
      getItem: () =>
        new Promise((resolve) => {
          resolveSlowRead = resolve;
        }),
      setItem: async () => undefined,
      removeItem: async () => undefined,
    });
    configureAppearancePersistenceForTesting(racePersistence);

    const store = createAppStore();
    const hydratePromise = store.dispatch(hydrateAppearanceFromStorage());
    store.dispatch(setAppearancePreference('dark'));
    resolveSlowRead(
      JSON.stringify({ version: 1, preference: 'light', updatedAt: new Date().toISOString() }),
    );
    await hydratePromise;
    await flushAppearanceWriteQueue();
    expect(selectAppearancePreference(store.getState())).toBe('dark');

    // Storage failure surfaces error transparently without hanging
    const kv = createInMemoryKeyValueStore();
    configureAppearancePersistenceForTesting(createAppearancePersistence(kv.store));
    kv.failNextRead('Read error');
    const errStore = createAppStore();
    await errStore.dispatch(hydrateAppearanceFromStorage());
    expect(selectIsAppearanceHydrated(errStore.getState())).toBe(true);
    expect(selectAppearanceStorageError(errStore.getState())).toBeTruthy();
  });
});
