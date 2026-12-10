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
