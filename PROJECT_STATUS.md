# TerraQuest — Project Status

**Last Updated:** 2026-12-10
**Current Phase:** Task 03 — Redux Toolkit, RTK Query & Storage Architecture (Verified & Closed)
**Current Branch:** `feat/state-management`

## Completed Tasks

- **Task 01 — Project Initialization (Verified & Closed)**
  - Initialized Expo SDK `58` (`expo@~58.1.2`), TypeScript, Expo Router, ESLint, and web support.
- **Task 02 — Project Architecture & Premium UI Design System (Approved & Closed)**
  - Established feature-based structure, light/dark design tokens, `useResponsiveLayout`, 10 reusable accessible UI/layout components, Feather icons (`@expo/vector-icons@^15.0.2`), and temporary Design System Preview (visually approved on desktop and `390 × 844` mobile browser screenshots).
- **Task 03 — Redux Toolkit, RTK Query & Storage Architecture (Verified & Closed)**
  - Installed required dependencies via `npx expo install`:
    - `@reduxjs/toolkit@^2.16.0`
    - `react-redux@^9.3.1`
    - `expo-secure-store@~58.0.4` (also registered `expo-secure-store` config plugin in `app.json`)
    - `@react-native-async-storage/async-storage@2.2.0`
  - Configured strongly typed Redux Toolkit store (`src/store/store.ts`), typed hooks (`src/store/hooks.ts`), and SSR-safe `StoreProvider` (`src/store/StoreProvider.tsx`) integrated into `src/app/_layout.tsx` without altering the Design System Preview.
  - Created authentication state foundation (`src/features/auth/authTypes.ts`, `src/features/auth/authSlice.ts`) storing only non-sensitive user profile metadata and session status (no tokens or passwords in Redux).
  - Created favourites state foundation (`src/features/favourites/favouritesTypes.ts`, `src/features/favourites/favouritesSlice.ts`, `src/features/favourites/favouritesPersistenceMiddleware.ts`) using normalized ISO alpha-3 country codes, duplicate prevention, typed selectors, `resetFavouritesState` for safe logout/account switching, serialized AsyncStorage writes, stale-hydration request guards, and an `isHydrated` persistence guard.
  - Created separated RTK Query API bases (`src/services/api/apiConfig.ts`, `src/services/api/authApi.ts` for DummyJSON, `src/services/api/countriesApi.ts` for REST Countries) using RTK Query's query-result caching by endpoint and serialized arguments, ensuring auth headers are never sent to the public REST Countries API.
  - Created platform-specific storage adapters (`src/services/storage/types.ts`, `tokenStorage.native.ts`, `tokenStorage.web.ts`, `tokenStorage.ts`, `asyncStorage.ts`, `favouritesPersistence.ts`).

## Task 03 Final Review Findings & Fixes

- **Async Write Ordering Fixed:** Added a serialized FIFO write queue (`enqueuePersistFavourites`) in `favouritesPersistenceMiddleware.ts` so rapid consecutive favourite mutations cannot finish out of order in AsyncStorage.
- **Hydration Race Guard Added:** Added a monotonic sequence counter (`latestHydrationSequence`) in `hydrateFavouritesFromStorage` so stale in-flight storage reads are discarded during rapid scope/account switching.
- **Safe Logout / Account-Switch Reset Added:** Added `resetFavouritesState` to `favouritesSlice.ts` (excluded from the persistence listener) so logout or account switching clears Redux favourites memory without overwriting the previous user's persisted AsyncStorage favourites.
- **User Scope Encoding Hardened:** Updated `buildFavouritesScope` in `favouritesPersistence.ts` to URI-encode `userId` (`user-<encoded>`) so keys cannot collide or break namespace delimiters.
- **RTK Query Caching Wording Corrected:** Clarified in `README.md` and `PROJECT_STATUS.md` that RTK Query uses **query-result caching** (by endpoint and serialized arguments) rather than globally normalized entity caching.

## Requirements Documented for Task 05 & Task 09

- **Task 05 — Preventing Credential & Token Leaks:**
  - Do not pass passwords or tokens into persisted Redux state or long-lived RTK Query cache entries.
  - Execute login/refresh calls via a dedicated auth service (or strip tokens in `transformResponse`, save immediately to `tokenStorage`, and set `keepUnusedDataFor: 0`) so tokens never remain in RTK Query cache.
  - Add Redux DevTools `actionSanitizer` and `stateSanitizer` in `configureStore` if any auth mutation/action handles sensitive payloads in development.
- **Task 05 — Logout & Auth-Dependent Hydration Flow:**
  - **Logout:** Clear tokens via `tokenStorage.clearTokens()`, dispatch `clearSession()`, dispatch `resetFavouritesState()` (never `clearFavourites()`, which would wipe persisted user data), and call `authApi.util.resetApiState()`.
  - **Startup / Login / Account Switch:** Resolve session first, dispatch `resetFavouritesState()`, then dispatch `hydrateFavouritesFromStorage(buildFavouritesScope(user?.id))` (falling back to `'guest'` when unauthenticated).
- **Task 09 — Production Favourites UI & Integration:**
  - Wire favourites screen, country card/detail toggle buttons, and end-to-end user-scoped persistence verification.

## Verification Results

| Check | Command / Source | Status | Notes |
| --- | --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** | 0 errors (strict mode) |
| ESLint | `npm run lint` | **PASS** | 0 errors, 0 warnings (`eslint-config-expo/flat`) |
| Expo Doctor | `npx expo-doctor` | **PASS** | 20/20 checks passed; no issues detected |
| Expo Dependency Compatibility | `npx expo install --check` | **PASS** | Dependencies are up to date (Expo SDK 58) |
| Security & Storage Audit | Code inspection + Node runtime checks | **PASS** | Zero tokens/passwords in Redux/API caches; web adapter is SSR-safe and memory-only; native SecureStore has no insecure fallback; write ordering, stale hydration guard, and `resetFavouritesState` verified |
| Expo Web Server & Preview Rendering | `npx expo start --web --port 8081` + HTTP probe | **PASS** | HTTP 200; unchanged Design System Preview verified |
| Git Hygiene | `git status --short` | **PASS** | No temporary verification scripts or compiled outputs in repo; work strictly on `feat/state-management` |
| Formal Jest Unit Test Suite | Planned | **PENDING** | Planned for Task 13 (Jest not installed prematurely) |
| Physical Mobile & Real SecureStore Testing | Expo Go on real device | **DEFERRED** | Deferred to Task 14 (physical phone currently unavailable) |

## Known Limitations

- **Web Session Loss on Reload:** By security design, the web token adapter stores tokens only in browser tab memory (never in `localStorage`, `sessionStorage`, or `IndexedDB`), so web sessions do not survive page reloads and are not equivalent to native Keychain/Keystore hardware security.
- **Physical Mobile & SecureStore Testing Deferred:** Actual `expo-secure-store` behavior on iOS Keychain / Android Keystore has not been tested on a real device yet (deferred to Task 14).
- **Transitive `npm audit` Advisories:** 3 moderate tooling advisories in `minimatch` (`@expo/fingerprint` -> `expo`); `npm audit fix --force` was not run to preserve Expo SDK 58 compatibility.
- **Temporary Preview Active:** `src/app/index.tsx` still renders the Task 02 Design System Preview unchanged until navigation is implemented.
