import { createAsyncThunk, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit';

import {
  addFavourite,
  clearFavourites,
  hydrateFavourites,
  removeFavourite,
  setFavouritesStorageError,
  toggleFavourite,
} from '@/features/favourites/favouritesSlice';
import type { FavouritesState } from '@/features/favourites/favouritesTypes';
import {
  DEFAULT_FAVOURITES_SCOPE,
  favouritesPersistence,
} from '@/services/storage/favouritesPersistence';

interface FavouritesListenerState {
  favourites: FavouritesState;
}

/**
 * Monotonic sequence counter to discard stale in-flight hydration results
 * when scopes change rapidly (e.g., account switching).
 */
let latestHydrationSequence = 0;

/**
 * Serializes asynchronous AsyncStorage writes so rapid consecutive favourite
 * mutations always settle in dispatch order and never overwrite newer state
 * with an earlier slower write.
 */
let pendingPersistQueue: Promise<void> = Promise.resolve();

function enqueuePersistFavourites(
  ids: readonly string[],
  scope: string,
  onResult: (ok: boolean) => void,
): Promise<void> {
  const snapshot = [...ids];
  pendingPersistQueue = pendingPersistQueue
    .catch(() => undefined)
    .then(async () => {
      const saveResult = await favouritesPersistence.saveFavourites(snapshot, scope);
      onResult(saveResult.ok);
    });
  return pendingPersistQueue;
}

/**
 * Thunk to safely hydrate favourites from AsyncStorage for a given scope
 * (e.g., 'guest' or 'user-<id>').
 */
export const hydrateFavouritesFromStorage = createAsyncThunk(
  'favourites/hydrateFromStorage',
  async (scope: string = DEFAULT_FAVOURITES_SCOPE, { dispatch }) => {
    const requestSequence = ++latestHydrationSequence;
    const result = await favouritesPersistence.loadFavourites(scope);

    // Ignore stale hydration responses if a newer hydration started while this read was in flight.
    if (requestSequence !== latestHydrationSequence) {
      return null;
    }

    if (result.ok) {
      dispatch(setFavouritesStorageError(null));
      dispatch(hydrateFavourites({ ids: result.data, scope }));
      return result.data;
    }

    // On corrupt or unreadable storage, hydrate with empty list rather than crashing,
    // and surface a clear non-blocking storage warning.
    dispatch(
      setFavouritesStorageError(
        'Previously saved favourites could not be read from device storage.',
      ),
    );
    dispatch(hydrateFavourites({ ids: [], scope }));
    return [];
  },
);

/**
 * Listener middleware that persists favourite mutations to AsyncStorage
 * outside Redux reducers.
 *
 * Safety guards:
 * - Persistence only runs when `state.favourites.isHydrated` is true, preventing
 *   an unhydrated initial empty state from overwriting valid persisted data.
 * - `resetFavouritesState` is intentionally excluded so logout/account switching
 *   clears in-memory state without wiping the previous user's persisted favourites.
 * - Writes are serialized through `enqueuePersistFavourites` to preserve ordering
 *   under rapid consecutive mutations and surface write failures explicitly.
 */
export const favouritesPersistenceMiddleware = createListenerMiddleware();

favouritesPersistenceMiddleware.startListening({
  matcher: isAnyOf(addFavourite, removeFavourite, toggleFavourite, clearFavourites),
  effect: async (_action, listenerApi) => {
    const state = listenerApi.getState() as FavouritesListenerState;
    if (!state.favourites.isHydrated) {
      return;
    }
    const scope = state.favourites.hydratedScope ?? DEFAULT_FAVOURITES_SCOPE;
    await enqueuePersistFavourites(state.favourites.ids, scope, (ok) => {
      const currentState = listenerApi.getState() as FavouritesListenerState;
      // Only update storage error state if the user is still in the same scope.
      if (currentState.favourites.hydratedScope !== scope) {
        return;
      }
      listenerApi.dispatch(
        setFavouritesStorageError(
          ok
            ? null
            : 'Updated in this session, but saving favourites to device storage failed.',
        ),
      );
    });
  },
});
