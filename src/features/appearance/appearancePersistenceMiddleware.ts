import { createListenerMiddleware } from '@reduxjs/toolkit';

import {
  hydrateAppearance,
  setAppearancePreference,
  setAppearanceStorageError,
} from '@/features/appearance/appearanceSlice';
import {
  appearancePersistence,
  type createAppearancePersistence,
} from '@/services/storage/appearancePersistence';
import type { AppDispatch } from '@/store/store';
import {
  DEFAULT_APPEARANCE_PREFERENCE,
  type AppearancePreference,
} from '@/theme/appearanceTypes';

type AppearancePersistenceApi = ReturnType<typeof createAppearancePersistence>;

let activePersistence: AppearancePersistenceApi = appearancePersistence;
let writeQueue: Promise<void> = Promise.resolve();
let latestRevision = 0;

/**
 * Allows verification harnesses to inject a controlled persistence adapter
 * and reset internal queue/revision counters.
 */
export function configureAppearancePersistenceForTesting(
  persistence: AppearancePersistenceApi = appearancePersistence,
): void {
  activePersistence = persistence;
  writeQueue = Promise.resolve();
  latestRevision = 0;
}

export function flushAppearanceWriteQueue(): Promise<void> {
  return writeQueue;
}

function enqueuePersistAppearance(
  preference: AppearancePreference,
  dispatch: AppDispatch,
): Promise<void> {
  const task = writeQueue.then(async () => {
    const result = await activePersistence.saveAppearancePreference(preference);
    if (!result.ok) {
      dispatch(setAppearanceStorageError(result.error.message));
    }
  });
  writeQueue = task.catch(() => undefined);
  return task;
}

export const appearancePersistenceMiddleware = createListenerMiddleware();

appearancePersistenceMiddleware.startListening({
  actionCreator: setAppearancePreference,
  effect: async (action, listenerApi) => {
    latestRevision += 1;
    await enqueuePersistAppearance(action.payload, listenerApi.dispatch as AppDispatch);
  },
});

/**
 * Loads the persisted appearance preference during startup without blocking
 * indefinitely on storage errors. Uses a monotonic revision guard so a slow
 * startup read can never overwrite a newer user selection.
 */
export function hydrateAppearanceFromStorage() {
  return async (dispatch: AppDispatch): Promise<AppearancePreference> => {
    latestRevision += 1;
    const hydrationRevision = latestRevision;

    const result = await activePersistence.loadAppearancePreference();
    if (hydrationRevision !== latestRevision) {
      return DEFAULT_APPEARANCE_PREFERENCE;
    }

    if (!result.ok) {
      dispatch(
        hydrateAppearance({
          preference: DEFAULT_APPEARANCE_PREFERENCE,
          storageError: result.error.message,
        }),
      );
      return DEFAULT_APPEARANCE_PREFERENCE;
    }

    dispatch(
      hydrateAppearance({
        preference: result.data,
        storageError: null,
      }),
    );
    return result.data;
  };
}
