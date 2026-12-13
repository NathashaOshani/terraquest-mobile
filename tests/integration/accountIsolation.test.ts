import {
  flushAppearanceWriteQueue,
} from '@/features/appearance/appearancePersistenceMiddleware';
import {
  selectAppearancePreference,
  setAppearancePreference,
} from '@/features/appearance/appearanceSlice';
import {
  loginSession,
  logoutSession,
  type AuthSessionDependencies,
} from '@/features/auth/authSessionManager';
import {
  selectFavouriteIds,
  selectIsFavouritesHydrated,
  toggleFavourite,
} from '@/features/favourites/favouritesSlice';
import {
  recordRecentlyViewed,
  selectIsRecentlyViewedHydrated,
  selectRecentlyViewedIds,
} from '@/features/recently-viewed/recentlyViewedSlice';
import {
  buildSearchHistoryScope,
  searchHistoryPersistence,
} from '@/services/storage/searchHistoryPersistence';
import { createAppStore } from '@/store/store';
import { createMockTokenStorage } from '../mocks/inMemoryKeyValueStore';

const USER_A = {
  id: 201,
  username: 'user_a',
  email: 'user_a@example.test',
  firstName: 'Nadia',
  lastName: 'Silva',
};

const USER_B = {
  id: 202,
  username: 'user_b',
  email: 'user_b@example.test',
  firstName: 'Kenji',
  lastName: 'Sato',
};

async function waitForCondition(predicate: () => boolean, maxTicks = 30): Promise<void> {
  for (let i = 0; i < maxTicks; i += 1) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

describe('Account Isolation & Cross-Session Persistence Integration', () => {
  it('isolates favourites, recently viewed, and search history per user while retaining device Dark Mode across logout', async () => {
    const store = createAppStore();
    const tokenMock = createMockTokenStorage();

    const makeDeps = (user: typeof USER_A): AuthSessionDependencies => ({
      storage: tokenMock.adapter,
      login: jest.fn(async () => ({
        ok: true as const,
        data: { user, tokens: { accessToken: `tok-${user.id}` } },
      })),
      getCurrentUser: jest.fn(),
      refreshTokens: jest.fn(),
    });

    // 1. User A signs in, sets Dark Mode, saves favourites, recently viewed, and search history
    await loginSession({ username: 'user_a', password: 'synthetic-a' }, store.dispatch, makeDeps(USER_A));
    await waitForCondition(
      () =>
        selectIsFavouritesHydrated(store.getState()) &&
        selectIsRecentlyViewedHydrated(store.getState()),
    );

    store.dispatch(setAppearancePreference('dark'));
    store.dispatch(toggleFavourite('LKA'));
    store.dispatch(toggleFavourite('JPN'));
    store.dispatch(recordRecentlyViewed('FRA'));
    await searchHistoryPersistence.saveHistory(['Tokyo'], buildSearchHistoryScope(USER_A.id));
    await flushAppearanceWriteQueue();
    await new Promise((resolve) => setTimeout(resolve, 30));

    expect(selectFavouriteIds(store.getState())).toEqual(['LKA', 'JPN']);
    expect(selectRecentlyViewedIds(store.getState())).toEqual(['FRA']);
    expect(selectAppearancePreference(store.getState())).toBe('dark');

    // 2. User A logs out -> collections clear in-memory, appearance stays 'dark'
    await logoutSession(store.dispatch, makeDeps(USER_A));
    expect(selectFavouriteIds(store.getState())).toEqual([]);
    expect(selectRecentlyViewedIds(store.getState())).toEqual([]);
    expect(selectAppearancePreference(store.getState())).toBe('dark');

    // 3. User B signs in -> cannot access User A's data and maintains an independent collection
    await loginSession({ username: 'user_b', password: 'synthetic-b' }, store.dispatch, makeDeps(USER_B));
    await waitForCondition(
      () =>
        selectIsFavouritesHydrated(store.getState()) &&
        selectIsRecentlyViewedHydrated(store.getState()),
    );

    expect(selectFavouriteIds(store.getState())).toEqual([]);
    expect(selectRecentlyViewedIds(store.getState())).toEqual([]);
    expect(await searchHistoryPersistence.loadHistory(buildSearchHistoryScope(USER_B.id))).toEqual({
      ok: true,
      data: [],
    });

    store.dispatch(toggleFavourite('DEU'));
    store.dispatch(recordRecentlyViewed('THA'));
    await searchHistoryPersistence.saveHistory(['Berlin'], buildSearchHistoryScope(USER_B.id));
    await new Promise((resolve) => setTimeout(resolve, 30));

    expect(selectFavouriteIds(store.getState())).toEqual(['DEU']);
    expect(selectRecentlyViewedIds(store.getState())).toEqual(['THA']);

    // 4. User B logs out and User A signs back in -> User A's exact data restores cleanly
    await logoutSession(store.dispatch, makeDeps(USER_B));
    await loginSession({ username: 'user_a', password: 'synthetic-a' }, store.dispatch, makeDeps(USER_A));
    await waitForCondition(
      () =>
        selectIsFavouritesHydrated(store.getState()) &&
        selectIsRecentlyViewedHydrated(store.getState()),
    );

    expect(selectFavouriteIds(store.getState())).toEqual(['LKA', 'JPN']);
    expect(selectRecentlyViewedIds(store.getState())).toEqual(['FRA']);
    expect(await searchHistoryPersistence.loadHistory(buildSearchHistoryScope(USER_A.id))).toEqual({
      ok: true,
      data: ['Tokyo'],
    });
    expect(selectAppearancePreference(store.getState())).toBe('dark');
  });
});
