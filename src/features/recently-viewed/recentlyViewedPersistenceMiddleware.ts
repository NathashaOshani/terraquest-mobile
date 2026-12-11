import { createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import {
  clearRecentlyViewed,
  hydrateRecentlyViewed,
  recordRecentlyViewed,
  setRecentlyViewedStorageError,
} from '@/features/recently-viewed/recentlyViewedSlice';
import {
  buildRecentlyViewedScope,
  recentlyViewedPersistence,
} from '@/services/storage/recentlyViewedPersistence';
import type { AppDispatch, RootState } from '@/store/store';

export const recentlyViewedPersistenceMiddleware = createListenerMiddleware();

let writeQueue: Promise<void> = Promise.resolve();
let latestHydrationSequence = 0;

function enqueuePersistRecentlyViewed(
  ids: readonly RootState['recentlyViewed']['ids'][number][],
  scope: string,
  dispatch: AppDispatch,
): Promise<void> {
  const snapshot = [...ids];
  const task = writeQueue.then(async () => {
    const result = await recentlyViewedPersistence.saveRecentlyViewed(snapshot, scope);
    if (!result.ok) {
      dispatch(setRecentlyViewedStorageError(result.error.message));
    }
  });
  writeQueue = task.catch(() => undefined);
  return task;
}

recentlyViewedPersistenceMiddleware.startListening({
  matcher: isAnyOf(recordRecentlyViewed, clearRecentlyViewed),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as RootState;
    if (!state.recentlyViewed.isHydrated || !state.recentlyViewed.hydratedScope) {
      return;
    }

    const activeUserId = state.auth.user?.id;
    if (activeUserId === undefined || activeUserId === null) {
      return;
    }

    const activeScope = buildRecentlyViewedScope(activeUserId);
    if (state.recentlyViewed.hydratedScope !== activeScope) {
      return;
    }

    await enqueuePersistRecentlyViewed(
      state.recentlyViewed.ids,
      activeScope,
      listenerApi.dispatch as AppDispatch,
    );
  },
});

export function hydrateRecentlyViewedFromStorage(scope: string) {
  return async (dispatch: AppDispatch, getState: () => RootState): Promise<void> => {
    latestHydrationSequence += 1;
    const sequence = latestHydrationSequence;

    const result = await recentlyViewedPersistence.loadRecentlyViewed(scope);
    if (sequence !== latestHydrationSequence) {
      return;
    }

    const currentUserId = getState().auth.user?.id;
    if (currentUserId === undefined || currentUserId === null) {
      return;
    }
    if (buildRecentlyViewedScope(currentUserId) !== scope) {
      return;
    }

    if (!result.ok) {
      dispatch(
        hydrateRecentlyViewed({
          ids: [],
          scope,
          storageError: result.error.message,
        }),
      );
      return;
    }

    dispatch(
      hydrateRecentlyViewed({
        ids: result.data,
        scope,
        storageError: null,
      }),
    );
  };
}
