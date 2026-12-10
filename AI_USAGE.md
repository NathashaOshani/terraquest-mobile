# AI Usage Log — TerraQuest

This document records the actual AI assistance used during the development of **TerraQuest** (`terraquest-mobile`) for IN3210 Mobile Applications Development (Assignment 2).

## Task 01 — Project Initialization & Closure

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified empty workspace and tool versions, initialized Expo SDK 58 with TypeScript/Expo Router/web, configured `app.json` and `.gitignore`, removed starter demo files/assets, configured ESLint, verified builds and `npm audit`, and authored initial documentation.

## Task 02 — Project Architecture & Premium UI Design System

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Installed `@expo/vector-icons`, implemented centralized light/dark design tokens (`src/theme/`), `useResponsiveLayout`, 10 reusable accessible UI/layout components, and the temporary Design System Preview, ran verification checks, and updated documentation.
- **Actual Adjustments:**
  - Installed `@expo/vector-icons` via `npx expo install` after confirming it was absent from `package.json`.
  - Added a dedicated high-contrast `accentText` token (`#1E6B52`) in `lightColors` to avoid low-contrast mint green text on white surfaces.

## Task 03 — Redux Toolkit, RTK Query & Storage Architecture

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Performed pre-implementation checks on branch `feat/state-management` (clean working tree, Task 02 structure present).
  - Installed `@reduxjs/toolkit`, `react-redux`, `expo-secure-store`, and `@react-native-async-storage/async-storage` via `npx expo install`.
  - Implemented platform-specific storage adapters (`src/services/storage/types.ts`, `tokenStorage.native.ts`, `tokenStorage.web.ts`, `tokenStorage.ts`, `asyncStorage.ts`, `favouritesPersistence.ts`).
  - Implemented separated RTK Query API bases (`src/services/api/apiConfig.ts`, `authApi.ts`, `countriesApi.ts`).
  - Implemented auth state foundation (`src/features/auth/authTypes.ts`, `authSlice.ts`), favourites state foundation (`src/features/favourites/favouritesTypes.ts`, `favouritesSlice.ts`, `favouritesPersistenceMiddleware.ts`), and Redux store/hooks/provider (`src/store/store.ts`, `hooks.ts`, `StoreProvider.tsx`).
  - Integrated `StoreProvider` into `src/app/_layout.tsx` without modifying the Design System Preview.
  - Verified TypeScript, ESLint, `npx expo-doctor`, `npx expo install --check`, executable runtime checks via compiled TypeScript in Node, and Expo Web server startup/HTTP response.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 03:**
  - ESLint (`react-hooks/refs`) flagged reading `storeRef.current` during render in `src/store/StoreProvider.tsx` (React 19 / React Compiler rule); replaced `useRef` with a lazy `useState(() => ...)` initializer, after which `npm run lint` passed with 0 errors and 0 warnings.
  - During the Task 03 final security & persistence review, identified and fixed three real edge cases: (1) added a serialized write queue (`enqueuePersistFavourites`) in `favouritesPersistenceMiddleware.ts` to prevent out-of-order AsyncStorage writes under rapid consecutive mutations, (2) added a monotonic sequence guard (`latestHydrationSequence`) in `hydrateFavouritesFromStorage` to ignore stale in-flight reads during account switching, and (3) added `resetFavouritesState` to `favouritesSlice.ts` (excluded from persistence) plus URI-encoded user scope keys in `favouritesPersistence.ts` so logout/account switching never overwrites a previous user's persisted favourites.
  - Corrected documentation wording in `README.md` and `PROJECT_STATUS.md` to accurately state that RTK Query uses query-result caching (by endpoint and serialized arguments) rather than globally normalized entity caching, and documented Task 05 credential/token leak-prevention and logout/hydration requirements.
  - No fabricated AI correction examples or testing evidence are included.

## Task 04 — Production Navigation Architecture

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/navigation` and inspected installed `expo-router@~58.0.35` type definitions (`Protected.d.ts`, `Tabs.d.ts`).
  - Implemented temporary session bootstrap (`src/features/auth/useAuthSessionBootstrap.ts`), typed Country Details route parameter helpers (`src/features/countries/countryRouteParams.ts`), and 5 temporary screen shells (`LoginScreenShell`, `RegisterScreenShell`, `DiscoverScreenShell`, `FavouritesScreenShell`, `CountryDetailsScreenShell`).
  - Implemented Expo Router route groups (`src/app/(auth)/`, `src/app/(app)/`, `src/app/(app)/(tabs)/`, `src/app/(app)/country/[id].tsx`, `src/app/+not-found.tsx`) and `Stack.Protected` root protection in `src/app/_layout.tsx`.
  - Retired the temporary Task 02 Design System Preview (`src/app/index.tsx`, `src/features/design-system/`).
  - Ran `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, Expo Web startup & HTTP route-protection probes, and Node runtime verification of `countryRouteParams.ts`.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 04:**
  - Metro logged an Expo Router SDK 58 deprecation warning for `unstable_settings.initialRouteName`; updated `(auth)/_layout.tsx` and `(app)/_layout.tsx` to use `unstable_settings.anchor` instead.
  - `npm run typecheck` caught a React Native 0.88 / Expo Router SDK 58 type mismatch in `(tabs)/_layout.tsx` where `tabBarIcon`'s `color` parameter is typed as `ColorValue` rather than `string`; updated `TabIconProps` to accept `ColorValue` and safely narrow to `string`.
  - No fabricated AI correction examples or testing evidence are included.

## Task 05 — Premium Authentication Experience & Secure Session Management

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/authentication` and installed `react-hook-form`, `zod`, and `@hookform/resolvers` via `npx expo install`.
  - Implemented Zod schemas (`src/features/auth/authSchemas.ts`), direct-`fetch` DummyJSON auth service (`src/services/api/authService.ts`), race-safe session manager (`src/features/auth/authSessionManager.ts`), and real `useAuthSessionBootstrap.ts`.
  - Built production `AuthBrandHeader.tsx`, `LoginScreen.tsx`, `RegisterScreen.tsx`, updated `DiscoverScreenShell.tsx` with authenticated user header + logout, wired bootstrap recovery UI in `src/app/_layout.tsx`, and retired `LoginScreenShell.tsx` and `RegisterScreenShell.tsx`.
  - Ran `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, executable Node checks (schemas, response parsing, mocked storage failure, session lifecycle, logout, race conditions, favourites account isolation), live DummyJSON API verification (without logging tokens/passwords), and Expo Web bundling verification.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 05:**
  - `npm run typecheck` caught a React Native 0.88 / React 19 `TextInput` ref type error when adding `inputRef?: Ref<TextInput>` to `AppInput.tsx` (`TextInput` is typed as a function component rather than a class instance); exported `AppInputHandle = ComponentRef<typeof TextInput>` from `AppInput.tsx` and updated `LoginScreen.tsx` and `RegisterScreen.tsx`, resolving all type errors cleanly.
  - During the Task 05 hydration warning investigation, inspecting live SSR HTML from `http://localhost:8081/login` revealed that `useWindowDimensions()` returned `0 × 0` on SSR (`paddingLeft/Right: 12px` in `ScreenContainer`) versus live browser dimensions (`32px`/`16px`) during client hydration. An initial `useEffect` + `useState` fix was flagged by ESLint (`react-hooks/set-state-in-effect`); replaced it with React 19's `useSyncExternalStore` (`getServerSnapshot` returning `Platform.OS !== 'web'`), which passed TypeScript and ESLint cleanly and produced deterministic `16px` SSR/hydration padding without any warning suppression.
  - Added small-mobile card padding (`md` at `<=359px`) and `32px` bottom scroll clearance in `RegisterScreen.tsx` to ensure all form controls remain reachable on compact viewports.
  - No fabricated AI correction examples or testing evidence are included.

## Task 06 — Production Country API Integration

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/countries-api` and probed `https://restcountries.com/v3.1` live, discovering it was deprecated (`countries.version_deprecated`).
  - Investigated free public alternatives and verified **APICountries** (`https://www.apicountries.com`) live across `/countries` (250 records), `/alpha/LKA`, `/alpha/JPN`, `/alpha/INVALID`, FlagCDN image URLs, and CORS headers (`Access-Control-Allow-Origin: *`).
  - Implemented internal country domain models (`src/features/countries/countryTypes.ts`), Zod runtime transformers (`src/features/countries/countryTransformers.ts`), updated `src/services/api/apiConfig.ts` and `src/services/api/countriesApi.ts`, and injected RTK Query endpoints (`src/features/countries/countriesEndpoints.ts`).
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, mocked unit/RTK Query cache/header checks, and live RTK Query integration checks.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 06:**
  - Live RTK Query testing of `getCountryByCode('ZZZ')` revealed that APICountries returns HTTP `404` with plain text (`"Country not found"`) instead of JSON, causing `fetchBaseQuery` to surface `status: 'PARSING_ERROR', originalStatus: 404` instead of `status: 404`; updated both `countriesEndpoints.ts` and `apiConfig.ts` to handle `originalStatus === 404` as `NOT_FOUND`, after which live verification passed cleanly.
  - No fabricated AI correction examples or testing evidence are included.
