import { configureStore } from '@reduxjs/toolkit';

import { appearancePersistenceMiddleware } from '@/features/appearance/appearancePersistenceMiddleware';
import { appearanceReducer } from '@/features/appearance/appearanceSlice';
import { authReducer } from '@/features/auth/authSlice';
import { favouritesPersistenceMiddleware } from '@/features/favourites/favouritesPersistenceMiddleware';
import { favouritesReducer } from '@/features/favourites/favouritesSlice';
import { onboardingReducer } from '@/features/onboarding/onboardingSlice';
import { recentlyViewedPersistenceMiddleware } from '@/features/recently-viewed/recentlyViewedPersistenceMiddleware';
import { recentlyViewedReducer } from '@/features/recently-viewed/recentlyViewedSlice';
import { authApi } from '@/services/api/authApi';
import { countriesApi } from '@/services/api/countriesApi';

export function createAppStore() {
  return configureStore({
    reducer: {
      appearance: appearanceReducer,
      auth: authReducer,
      favourites: favouritesReducer,
      onboarding: onboardingReducer,
      recentlyViewed: recentlyViewedReducer,
      [authApi.reducerPath]: authApi.reducer,
      [countriesApi.reducerPath]: countriesApi.reducer,
    },
    // Default Redux Toolkit serializability and immutability checks remain enabled.
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware()
        .prepend(
          appearancePersistenceMiddleware.middleware,
          favouritesPersistenceMiddleware.middleware,
          recentlyViewedPersistenceMiddleware.middleware,
        )
        .concat(authApi.middleware, countriesApi.middleware),
  });
}

export const store = createAppStore();

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
