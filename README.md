# TerraQuest

**Discover beyond borders.**

TerraQuest is a cross-platform country discovery and travel wishlist mobile application built with React Native, Expo, TypeScript, and Expo Router.

## Project Context

- **Module:** IN3210 Mobile Applications Development
- **Assignment:** Assignment 2 — Build Your Own Discovery App
- **Student Index Number:** 234218M
- **Assigned Domain:** Travel & Countries
- **Mandatory Twist:** Smart Search
- **Repository:** `https://github.com/NathashaOshani/terraquest-mobile.git`

## Current Status

- **Task 01 (Project Initialization):** Complete and verified.
- **Task 02 (Project Architecture & Design System):** Complete and visually approved.
- **Task 03 (Redux Toolkit, RTK Query & Storage Architecture):** Complete. Strongly typed Redux store, auth & favourites state foundations, separated RTK Query API bases (`authApi` and `countriesApi`), platform-specific token storage adapters, and versioned AsyncStorage persistence infrastructure are in place. Production screens, navigation flows, and live API endpoints will be implemented in subsequent tasks.

## Architecture Conventions

TerraQuest uses a feature-based modular architecture with TypeScript path aliases (`@/*` -> `./src/*`, `@/assets/*` -> `./assets/*`) and direct imports (avoiding unnecessary barrel exports and circular dependencies):

- `src/app/` — Expo Router route files and layouts only (`_layout.tsx` integrates `StoreProvider` + `SafeAreaProvider`; `index.tsx` delegates to the temporary Design System Preview).
- `src/features/` — Feature-specific UI, state slices, hooks, and business logic:
  - `src/features/design-system/` — Temporary Task 02 Design System Preview.
  - `src/features/auth/` — Authentication state foundation (`authTypes.ts`, `authSlice.ts`). Login/register UI & API endpoints planned for Task 05.
  - `src/features/favourites/` — Favourites state foundation (`favouritesTypes.ts`, `favouritesSlice.ts`, `favouritesPersistenceMiddleware.ts`). Production UI & auth-scoped hydration wiring planned for Task 09.
  - Planned: `src/features/countries/`, `src/features/search/`.
- `src/store/` — Centralized Redux Toolkit store (`store.ts`), typed hooks (`hooks.ts`), and SSR-safe `StoreProvider.tsx`.
- `src/services/api/` — Separated RTK Query API bases (`apiConfig.ts`, `authApi.ts`, `countriesApi.ts`).
- `src/services/storage/` — Platform-specific storage adapters (`types.ts`, `tokenStorage.ts`, `tokenStorage.native.ts`, `tokenStorage.web.ts`, `asyncStorage.ts`, `favouritesPersistence.ts`).
- `src/components/ui/` — Reusable, strongly typed UI primitives (`AppText`, `AppButton`, `AppInput`, `AppCard`, `AppIcon`, `FilterChip`, `LoadingState`, `ErrorState`, `EmptyState`).
- `src/components/layout/` — Shared screen and layout wrappers (`ScreenContainer`).
- `src/theme/` — Centralized design tokens (`tokens.ts`), light/dark theme objects (`theme.ts`), and `useAppTheme.ts`.
- `src/hooks/` — Shared reusable hooks (`useResponsiveLayout.ts`).

## State Management, RTK Query & Storage Architecture

### Redux Toolkit & RTK Query
- **Store:** Configured via `createAppStore()` in `src/store/store.ts` with default Redux Toolkit serializability and immutability checks enabled, typed `RootState`/`AppDispatch` exports, and typed `useAppDispatch`/`useAppSelector` hooks in `src/store/hooks.ts`.
- **Why RTK Query:** Chosen over manual `fetch`/Axios thunks because it integrates natively with Redux Toolkit, provides built-in **query-result caching** (cached by endpoint and serialized arguments, not globally normalized entity caching), request deduplication, consistent loading/error state management, tag-based cache invalidation, and clean endpoint injection (`injectEndpoints`) without extra HTTP client dependencies.
- **API Separation:**
  - `authApi` (`https://dummyjson.com`, `reducerPath: 'authApi'`) reads session tokens exclusively from `tokenStorage` in `prepareHeaders`.
  - `countriesApi` (`https://restcountries.com/v3.1`, `reducerPath: 'countriesApi'`) never reads `tokenStorage` and never sends `Authorization` headers, preventing credential leakage to public third-party endpoints.

### Security & Storage Boundaries
- **Redux Auth State:** Holds only non-sensitive profile metadata (`id`, `username`, `email`, `firstName`, `lastName`, optional `image`), `status`, `isInitialized`, and `lastError`. Access tokens, refresh tokens, and passwords are never stored in Redux or AsyncStorage.
- **Future Task 05 Credential & Token Leak Prevention:** When implementing login/refresh flows in Task 05, credentials and tokens must not leak into RTK Query caches, Redux actions, or DevTools:
  - Prefer executing credentialed login requests through a dedicated auth service (or strip tokens in `transformResponse` / immediately store them in `tokenStorage` and avoid caching raw auth responses) so passwords and tokens never sit in RTK Query mutation state.
  - Add a Redux DevTools `actionSanitizer` and `stateSanitizer` in `configureStore` if any auth action carries sensitive arguments during development.
- **Future Task 05 Logout & Auth-Dependent Hydration Flow:**
  - On logout: call `tokenStorage.clearTokens()`, dispatch `clearSession()`, dispatch `resetFavouritesState()` (clearing Redux memory without overwriting the user's persisted AsyncStorage favourites), and call `authApi.util.resetApiState()`.
  - On startup / login / account switch: resolve auth session first, call `resetFavouritesState()`, then dispatch `hydrateFavouritesFromStorage(buildFavouritesScope(user?.id))`.
- **Native Token Storage (`tokenStorage.native.ts`):** Uses `expo-secure-store` (iOS Keychain / Android Keystore) with explicit availability and error handling and no silent fallback to insecure storage.
- **Web Token Storage (`tokenStorage.web.ts`):** Uses an isolated in-memory browser adapter (resolved automatically by Metro on Web). Never writes tokens to `localStorage`, `sessionStorage`, or `IndexedDB`, never shares module-level state across SSR requests, and clears tokens on page reload. *(Web memory storage is for development/preview only and is not equivalent to native Keychain/Keystore security.)*
- **General Persistence (`asyncStorage.ts` & `favouritesPersistence.ts`):** Uses `@react-native-async-storage/async-storage` for non-sensitive data only, with namespaced versioned keys (`terraquest:favourites:v1:<scope>`), runtime JSON/schema validation, duplicate-free ISO alpha-3 country codes, serialized asynchronous writes, stale-hydration request guards, and a hydration guard (`isHydrated === true`) so unhydrated empty state cannot overwrite persisted favourites.

## Design System Overview

- **Brand Palette:** Primary `#103F38`, Accent `#69C6A0` (dark-surface accents/badges only; light accent text uses `#1E6B52`), Secondary Accent `#D9AF70`, Light Background `#F5F7F2`, Light Surface `#FFFFFF`, Primary Light Text `#142D2A`.
- **Themes:** Light and dark token sets defined in `src/theme/tokens.ts` and `src/theme/theme.ts` (defaults to `lightTheme`).
- **Accessibility & Responsiveness:** Minimum `48dp` touch targets, Feather icons via `@expo/vector-icons`, and responsive breakpoints (`useResponsiveLayout`, max content width `960px`).

## Setup & Commands

```bash
npm install
npm start            # Start Expo development server
npm run web          # Start web app (http://localhost:8081)
npm run typecheck    # TypeScript strict check
npm run lint         # Expo ESLint check
npx expo-doctor      # Expo diagnostics
npx expo install --check
```

## Testing with Expo Go

1. Install **Expo Go** on Android (Play Store) or iOS (App Store).
2. Connect phone and computer to the same Wi-Fi network.
3. Run `npm start` (or `npx expo start --tunnel` if LAN is blocked) and scan the QR code.
