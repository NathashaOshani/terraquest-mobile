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

## Task 07 — Premium Country Discovery Home Screen

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/discovery-home` and inspected existing country models, RTK Query endpoints, route params, and design system primitives.
  - Implemented `src/features/countries/countryFormatters.ts`, reusable `src/features/countries/CountryCard.tsx`, `src/features/countries/CountryCardSkeleton.tsx`, and production `src/features/countries/DiscoverScreen.tsx` using virtualized `FlatList` and `useGetCountriesQuery()`.
  - Wired `DiscoverScreen` into `src/app/(app)/(tabs)/index.tsx` and retired `DiscoverScreenShell.tsx`.
  - Ran `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, executable formatter/live-count checks, and Expo Web bundling + SSR hydration padding verification.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 07:**
  - `npm run typecheck` flagged `ListEmptyComponent` in `DiscoverScreen.tsx` returning `null` instead of `undefined` under React Native 0.88 types; changed the fallback return to `undefined` and memoized `ItemSeparatorComponent` with `useCallback`, after which TypeScript and ESLint passed cleanly.
  - When user browser testing of Discover reported a `Network error`, inspected the redirect chain with `redirect: 'manual'` and discovered that `https://www.apicountries.com/countries` issued a `301` redirect to `https://countries.dev/countries` without `Access-Control-Allow-Origin` on the redirect response (which Node `fetch` followed silently in Task 06 but browsers block under CORS). Updated `COUNTRIES_API_BASE_URL` in `src/services/api/apiConfig.ts` to `https://countries.dev` directly and re-verified live RTK Query endpoints, `typecheck`, `lint`, `expo-doctor`, and `expo install --check`.
  - When user screenshots revealed the 250th card (Zimbabwe) expanding across the full 3-column desktop row and Afghanistan (`AFG`) showing its fallback placeholder, inspected all 250 flag URLs and confirmed `AFG` was the only Wikimedia-hosted flag (PNG thumbnail returned HTTP `400` while SVG returned HTTP `200 image/svg+xml`). Fixed incomplete grid rows using `buildCountryGridItems` non-interactive spacer slots in `DiscoverScreen.tsx` (verified for list sizes `1`, `2`, `3`, `4`, `5`, and `250`) and switched `CountryCard.tsx` to already-installed `expo-image` with `contentFit="contain"`, neutral padded container, ordered `[svgUrl, url]` provider fallback, and key-based error state reset.
  - When physical smartphone testing revealed horizontal right-half clipping on both Discover and Favourites bottom tab icons, inspected `node_modules/expo-router/build/react-navigation/bottom-tabs/views/TabBarIcon.js` and confirmed React Navigation's `24px`–`31px` icon wrapper constrained `TabIcon`'s `paddingHorizontal: 14` pill on native Yoga layout. Fixed in `src/app/(app)/(tabs)/_layout.tsx` by setting `tabBarIconStyle: { width: 56, height: 30 }` and explicit centered `iconPill` dimensions (`width: 52, height: 28`).
  - No fabricated AI correction examples or testing evidence are included.

## Task 08 — Premium Country Details Experience

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/country-details` and inspected existing details route, shell, formatters, endpoints, and `CountryCard`.
  - Extracted shared `src/features/countries/CountryFlagImage.tsx` and refactored `CountryCard.tsx` to reuse it.
  - Extended `src/features/countries/countryFormatters.ts` with `formatArea`, `formatTimezoneSummary`, `formatCurrencyLabel`, and deterministic `selectRelatedCountries`.
  - Implemented cross-platform SSR-safe `src/features/countries/shareCountry.ts`.
  - Implemented `src/features/countries/CountryDetailsSkeleton.tsx` and production `src/features/countries/CountryDetailsScreen.tsx`, wired `src/app/(app)/country/[id].tsx`, and retired `CountryDetailsScreenShell.tsx`.
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, Expo Web bundling/SSR probe, and live `countries.dev` RTK Query verification across 7 countries (`ALB`, `LKA`, `JPN`, `AFG`, `NPL`, `CHE`, `ATA`) plus `ZZZ` and `INVALID`.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 08:**
  - Removed unused `flagImage` and `flagFallback` style definitions from `CountryCard.tsx` after extracting `CountryFlagImage.tsx`.
  - Physical smartphone testing revealed severe text compression (~3 chars/line) in the `"Explore more countries"` CTA on `CountryDetailsScreen.tsx` caused by `flexDirection: 'row', flexWrap: 'wrap'` combined with `flex: 1, minWidth: 0` on the text container. Fixed by stacking the CTA and refresh error banner vertically with full-width buttons on mobile (`!isWide`) while keeping horizontal layout with `minWidth: 220` on tablet/desktop (`isWide`), adding `flexWrap: 'wrap'` to `geoRow`, and removing `numberOfLines={2}` on `QuickFactCard` values.
  - No fabricated AI correction examples or testing evidence are included.

## Task 09 — Advanced Favourites & Personal Collection

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/favourites` and inspected existing `favouritesSlice.ts`, `favouritesPersistenceMiddleware.ts`, `CountryCard.tsx`, `CountryDetailsScreen.tsx`, and `FavouritesScreenShell.tsx`.
  - Added `storageError` tracking to `favouritesTypes.ts`, `favouritesSlice.ts`, and `favouritesPersistenceMiddleware.ts`.
  - Created `src/features/favourites/favouritesHelpers.ts` (`resolveSavedCountries`) and reusable `src/features/favourites/FavouriteButton.tsx`.
  - Refactored `CountryCard.tsx` to use non-nested sibling `<Pressable>` elements so toggling favourites never triggers Country Details navigation on Web or native.
  - Integrated `FavouriteButton` into `DiscoverScreen.tsx` and `CountryDetailsScreen.tsx`, implemented production `src/features/favourites/FavouritesScreen.tsx`, wired `src/app/(app)/(tabs)/favourites.tsx`, and retired `FavouritesScreenShell.tsx`.
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, executable mocked storage/persistence/isolation checks (`verify-task09.cjs`), and Expo Web bundling/SSR probes.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 09:**
  - Refactored `CountryCard.tsx` from a single outer `<Pressable>` to a `<View>` containing sibling `<Pressable>` targets (primary card area, `Details` footer button, and `actionSlot`) to prevent invalid nested interactive elements on Web and accidental navigation on native when tapping the Favourite heart.
  - No fabricated AI correction examples or testing evidence are included.

## Task 10 — Advanced Smart Search & Filters

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Performed pre-implementation checks (paused when active branch was `develop` instead of `feat/smart-search`, and resumed after user created and switched to `feat/smart-search`).
  - Implemented the pure Smart Search feature module (`src/features/search/searchTypes.ts`, `searchNormalization.ts`, `searchEngine.ts`, `searchFilters.ts`, `useDebouncedValue.ts`, `useCountrySearch.ts`), user-scoped recent search persistence (`src/services/storage/searchHistoryPersistence.ts`), reusable search UI components (`SearchBar.tsx`, `SearchSuggestions.tsx`, `RecentSearches.tsx`, `SearchFilterBar.tsx`), and `DiscoverScreen.tsx` integration.
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, live 250-country functional + performance benchmark verification (`verify-task10.cjs` in scratch), and Expo Web SSR/bundling verification.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 10:**
  - **Windows case-insensitive filename collision (`TS1149` / `import/no-unresolved`):** Creating both `src/features/search/searchFilters.ts` and `src/features/search/SearchFilters.tsx` collided on Windows NTFS when importing `@/features/search/SearchFilters`; renamed the UI component file to `src/features/search/SearchFilterBar.tsx` and updated its import in `DiscoverScreen.tsx`.
  - **React 19 ESLint `react-hooks/set-state-in-effect` in `useCountrySearch.ts`:** Calling `setRecentSearches([])` synchronously inside `useEffect` when `!activeScope` failed ESLint; replaced separate state with a single scoped `historyState = { scope, items, error }` and derived `recentSearches` / `historyStorageError` from `activeScope && historyState.scope === activeScope` so logout/account switching clears in-memory history immediately without a synchronous `setState` in `useEffect`.
  - **Live catalog verification insight (`CIV` name):** Live verification against `https://countries.dev/countries` confirmed that `CIV` is returned as `"Ivory Coast"` while diacritic country names such as `"Åland Islands"` (`ALA`) are present; verified diacritic normalization against both the live catalog (`ALA`) and a controlled `"Côte d'Ivoire"` fixture.
  - **Smart Search Scroll Position UX Fix (`DiscoverScreen.tsx`):** User testing revealed that changing a region filter, sort option, `Saved only` toggle, or search query jumped the Discover screen back to the top of the page. Identified the root cause as a `useEffect` calling `flatListRef.current?.scrollToOffset({ offset: 0, animated: false })` on search/filter state changes; removed the `useEffect` and unused `flatListRef` while keeping `ListHeaderComponent` as a memoized React element and `key={`countries-grid-${numColumns}`}` stable so scroll position, `SearchBar` focus, and mobile keyboard stay preserved across filter/search updates.
  - No fabricated AI correction examples or testing evidence are included.

## Task 11 — Premium App Experience & Personalization

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/premium-experience` and inspected navigation layouts, auth bootstrap/session manager, Redux store, `DiscoverScreen`, `CountryDetailsScreen`, and storage adapters.
  - Implemented versioned onboarding persistence (`onboardingPersistence.ts`, `onboardingSlice.ts`), original geometric travel artwork (`TravelEditorialArtwork.tsx`), `WelcomeScreen.tsx`, `OnboardingScreen.tsx`, and updated `src/app/_layout.tsx` and `src/app/(auth)/` routes.
  - Implemented user-scoped Recently Viewed destinations (`recentlyViewedPersistence.ts`, `recentlyViewedSlice.ts`, `recentlyViewedPersistenceMiddleware.ts`, `recentlyViewedHelpers.ts`, `RecentlyViewedSection.tsx`) wired into `authSessionManager.ts` and `CountryDetailsScreen.tsx`.
  - Enhanced `DiscoverScreen.tsx` with personalized greeting + Profile entry, `DestinationOfTheDayCard.tsx`, `ExploreByRegionSection.tsx`, `Surprise me`, and `RecentlyViewedSection.tsx` (via `discoverHelpers.ts`).
  - Implemented protected `ProfileScreen.tsx` (`src/app/(app)/profile.tsx`) with live user info, collection stats, and real account actions including cross-screen sync when clearing recent searches (`subscribeSearchHistoryCleared`).
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, live 250-country functional verification (`verify-task11.cjs` in scratch), and Expo Web SSR/route-protection probes.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 11:**
  - `npm run typecheck` caught three real mismatches in the initial Task 11 implementation: (1) `StorageResult` failure shape is `result.error.message` (not `result.message`) in `onboardingSlice.ts`, `recentlyViewedPersistenceMiddleware.ts`, and `ProfileScreen.tsx`; (2) `CountryFlagImage` accepts `{ flag, code }` rather than `countryCode`/`countryName`/`aspectRatio` in `DestinationOfTheDayCard.tsx` and `RecentlyViewedSection.tsx`; and (3) design tokens use `theme.colors.onPrimary` and `variant="caption"` / `"body"` rather than `textOnPrimary` / `bodySmall`. Corrected all three and regenerated Expo Router typed routes via Metro startup, after which `npm run typecheck` and `npm run lint` passed with 0 errors and 0 warnings.
  - **Native `DestinationOfTheDayCard` & `RecentlyViewedSection` Flag Container Fix:** Physical Android testing revealed a large blank area below the header in `DestinationOfTheDayCard` (`Europe · JEY`). Root cause: `CountryFlagImage` renders `<Image style={{ width: '100%', height: '100%' }} />` and relies on its parent container having explicit height/`aspectRatio` (as in `CountryCard.flagFrame`), but both `DestinationOfTheDayCard.tsx` and `RecentlyViewedSection.tsx` rendered `CountryFlagImage` without a height-bounded wrapper, causing unconstrained Yoga layout expansion on Android. Fixed both components with explicit bounded `flagFrame` containers (`height: 156` mobile / `236×148` wide in `DestinationOfTheDayCard`, `height: 84` in `RecentlyViewedSection`) without modifying shared `CountryFlagImage.tsx`.
  - **Expo Web Gateway Timeout Investigation:** Verified all routes (`/`, `/welcome`, `/onboarding`, `/login`, `/register`, `/profile`) directly on `http://localhost:8087` (HTTP `200`, `762–929 ms` warm, zero SSR errors or `AbortController.abort()`), confirming the `Gateway Timeout` came from the public Expo tunnel proxy rather than application SSR code.
  - No fabricated AI correction examples or testing evidence are included.

## Task 12 — Persistent Dark Mode & Appearance Settings

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/dark-mode` and audited existing tokens, theme hook, layouts, and hardcoded colors across `src/`.
  - Refined `darkColors` in `src/theme/tokens.ts`, implemented `appearanceTypes.ts`, `appearancePersistence.ts` (`terraquest:appearance:v1:app`), `appearanceSlice.ts`, `appearancePersistenceMiddleware.ts` (FIFO write queue + monotonic revision stale-hydration guard), and registered them in `src/store/store.ts`.
  - Upgraded `src/theme/useAppTheme.ts` with `useSyncExternalStore` SSR hydration safety + Redux preference + `useColorScheme()` System mode resolution.
  - Wired appearance hydration and themed Stack/SafeArea/StatusBar configuration into `src/app/_layout.tsx`, `src/app/(auth)/_layout.tsx`, and `src/app/(app)/_layout.tsx`.
  - Built accessible `AppearanceSettingsCard.tsx` and integrated it into `ProfileScreen.tsx`.
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, `git diff --check`, executable Redux/persistence verification (`verify-task12.cjs`), and direct localhost Expo Web SSR probes (`port 8088`).
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 12:**
  - **Pre-implementation dark-mode contrast audit catches:** Found that `FavouriteButton.tsx` rendered `theme.brand.accent` (`#69C6A0`) on `theme.colors.primary` (`#69C6A0` in Dark Mode) and `ExploreByRegionSection.tsx` used hardcoded `#D3ECE2` / `theme.brand.accent` on selected tiles, which would produce invisible mint-on-mint icons/labels in Dark Mode. Fixed both to use `theme.colors.onPrimary` (`#0B231F`) in Dark Mode.
  - **Expo SDK 58 root layout type/dependency catches:** `npm run typecheck` and `npm run lint` flagged importing `@react-navigation/native` (not a direct dependency in `package.json`) and passing `backgroundColor` to `expo-status-bar` `StatusBar` in SDK 58. Removed the unneeded `@react-navigation/native` import and `StatusBar` `backgroundColor` prop, theming all Stack/SafeArea containers directly via `useAppTheme()`, after which `typecheck` and `lint` passed with 0 errors and 0 warnings.
  - No fabricated AI correction examples or testing evidence are included.

## Task 12B — Premium Visual & Navigation Transformation

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/premium-visual-navigation` and queried the Wikimedia Commons MediaWiki API to verify individual file licenses, geographic locations, and creators for `20` optimized JPEGs (`16` countries + `4` editorial scenes, `3.57 MB` total) stored in `assets/travel/` and credited in `docs/IMAGE_CREDITS.md`.
  - Implemented `src/features/media/` (`destinationMediaTypes.ts`, `destinationMediaRegistry.ts`, `destinationMediaHelpers.ts`, `DestinationImage.tsx`, `DestinationGallery.tsx`).
  - Upgraded bottom navigation to four tabs (`Discover`, `Search`, `Favourites`, `Profile`), removed superseded `(app)/profile.tsx`, and built dedicated `SearchScreen.tsx` with sticky `SearchBar`, collapsible advanced filters, and validated `region` route param intake (`searchRouteParams.ts`).
  - Redesigned `WelcomeScreen.tsx`, `OnboardingScreen.tsx`, `DiscoverScreen.tsx`, `DestinationOfTheDayCard.tsx`, `RecentlyViewedSection.tsx`, `CountryCard.tsx`, `CountryDetailsScreen.tsx`, and `ProfileScreen.tsx` for photographic presentation and four-tab navigation.
  - Executed `tsc --noEmit`, `eslint .`, `git diff --check`, and Node runtime verification of media assets, registry, credits, and `parseSearchRegionParam`.
  - Updated `README.md`, `PROJECT_STATUS.md`, `AI_USAGE.md`, and `docs/IMAGE_CREDITS.md`.
- **Actual Corrections / Adjustments During Task 12B:**
  - **Wikimedia Commons image audit:** Inspecting downloaded metadata caught 3 unsuitable initial matches (a vintage Rijksmuseum print for Amalfi, a 1890s Photochrom print for Switzerland, and a tourist portrait for Brazil), plus a MediaWiki `OR` query mismatch; replaced all three with verified modern landscape photographs (`File:Positano-Amalfi Coast-Italy.jpg`, `File:Matterhorn-EastAndNorthside-viewedFromZermatt landscapeformat.jpg`, `File:Rio-panorama-Botafogo-Sugarloaf.jpg`) after verifying titles and licenses.
  - **React Native 0.88 TypeScript checks:** `tsc --noEmit` caught `StyleSheet.absoluteFillObject` (replaced with explicit absolute fill coordinates in `WelcomeScreen.tsx` and `OnboardingScreen.tsx`), `normalizeCountryCode` nullable input guard in `destinationMediaHelpers.ts`, and `ListHeaderComponent` returning `null` instead of `undefined` in `SearchScreen.tsx`. Fixed all four so `tsc --noEmit` passed with 0 errors.
  - **Host disk space (`ENOSPC` on `C:`):** Windows `C:` drive hit `0 MB` free during final Expo CLI verification; cleaned temporary scratch build outputs and ran local `tsc`, `eslint`, `git diff --check`, and Node checks cleanly while honestly reporting `expo-doctor` / `expo install --check` / Metro `--clear` as blocked by `ENOSPC`.
  - **Task 12B Global Photography Extension:** After freeing disk space and routing temporary caches to `E:\DevCache\temp` and `E:\DevCache\npm`, queried Wikidata SPARQL by authoritative ISO 3166-1 alpha-3 (`wdt:P298`) -> capital (`wdt:P36`) / entity (`wdt:P18`) image associations and batch-verified licenses, MIME types, and landscape ratios via Wikimedia Commons `imageinfo`, expanding coverage from `16/250` (`6.4%`) to `228/250` (`91.2%` — `16` local + `212` remote) with `0 MB` added bundle size. Upgraded `destinationMediaHelpers.ts` (4-tier hybrid resolution + `getRegionRepresentativePhoto`) and `ExploreByRegionSection.tsx` (photographic region cards across all 6 regions), updated `docs/IMAGE_CREDITS.md`, and verified `typecheck`, `lint`, `expo-doctor` (20/20), `expo install --check`, `git diff --check`, 5-region live HTTP 200 spot-checks, and all 7 Expo Web `--clear` SSR routes (`200`, `LEAKED: False`, `SSR16: True`).
  - No fabricated AI correction examples or testing evidence are included.

## Task 13 — Automated Testing & Regression Protection

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified clean branch `feat/automated-testing` and installed SDK 58-compatible `jest@~30.5.2`, `jest-expo@~58.0.16`, `@types/jest@30.0.0`, and `@testing-library/react-native@^14.1.1` via `npx expo install --dev`.
  - Configured `jest.config.js`, `tests/setup/jest.setup.ts`, `tsconfig.json`, `.gitignore`, `eslint.config.js`, and `package.json` test scripts.
  - Authored `11` Jest test suites (`46` tests) across `tests/unit/` and `tests/integration/`, plus `docs/TESTING.md`, and updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Actual Corrections / Adjustments During Task 13:**
  - **Jest mock hoisting rule in `jest.setup.ts`:** Initial run threw `ReferenceError` because `asyncStoreMap` / `secureStoreMap` were referenced inside `jest.mock()` factories; renamed them with the Jest-permitted `mock` prefix (`mockAsyncStoreMap`, `mockSecureStoreMap`, `mockReact`).
  - **React Native Testing Library v14 async API (`^14.1.1`):** Initial UI and hook tests called `render` / `renderHook` synchronously; updated to `await render(...)`, `await renderHook(...)`, `await fireEvent...`, and `jest.advanceTimersByTime(0)` for `useDebouncedValue`'s `0ms` clear timer.
  - **TypeScript 6 global Jest types (`tsconfig.json`):** Added `"types": ["jest"]` to `tsconfig.json` and removed an unneeded `node:fs` import in `destinationMedia.test.ts` (verifying static `require()` resolution directly via `DESTINATION_MEDIA_REGISTRY` and `EDITORIAL_MEDIA_REGISTRY`), after which `npm run typecheck`, `npm run lint`, and `npm test` all passed with 0 errors and 0 warnings.
  - No fabricated AI correction examples or testing evidence are included.

## Task 14 — Final Quality Assurance, Bug Fixing & Production Readiness

- **Date:** 2026-12-11
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Performed pre-audit checks (paused when active branch was `develop`, resumed after user created and switched to `feat/final-quality-assurance`).
  - Executed repository security & hygiene scans (`0` `.env` files, `0` `console.log`/`debug`/`info` in `src/`, `0` accidental `.js` files in `src/`).
  - Ran live Country API audit (`countries.dev`: `250` catalog + 8 countries + `ZZZ` 404) and polite live `HEAD` audit of all `212` remote photography URLs (`212/212` HTTP `200`, `0` broken).
  - Executed production Expo Web export to `E:/temp/terraquest-web-export` (outside repo on E:), full verification suite (`npm test`/`test:coverage` 64 tests @75.9%, typecheck/lint 0 errs, expo-doctor 20/20, expo install --check clean, git diff --check), npm audit --omit=dev (20 moderate vulns in dev/transitive build tools only; runtime relevance low, no fixes applied per requirements).
  - Confirmed `welcomePresentation.test.tsx` is discovered/executed by Jest (corrected prior inaccurate exclusion statement); retained untracked for owner commit.
  - Updated QA docs, PROJECT_STATUS.md, README.md, TESTING.md, AI_USAGE.md to reflect post-dependency-update results (installed: @expo/ui@58.1.2, expo@58.1.3, expo-router@58.1.0) while preserving prior manual QA; added recommended concise smoke test (browser/Android: navigation, auth, Welcome, logout, favourites persistence).
  - Authored/updated `docs/FINAL_QA_REPORT.md`, `docs/TESTING.md` and related status files.
- **Actual Corrections / Findings During Task 14:**
  - Confirmed zero new production defects across automated tests, static checks, live API, 212-URL media availability, and production Web export; explicitly marked interactive browser viewport checks and physical smartphone (Expo Go) E2E testing as `PENDING` manual user sign-off.
  - **Bug 01 Resolution (Smart Search Country Alias Matching):** User's manual browser QA caught that `"Côte d’Ivoire"`, `"Cote d'Ivoire"`, and `"Cote"` returned no match while `"Ivory Coast"` and `"CIV"` passed. Verified against live `https://countries.dev/alpha/CIV` that the API returns `name: "Ivory Coast"` (whereas our earlier unit fixture had `"Côte d'Ivoire"`). Created `src/features/search/countryAliases.ts` (10 validated ISO alpha-3 countries), integrated normalized aliases into `searchEngine.ts` (ranked below exact canonical names), updated the `CIV` fixture to match live API data, added 2 regression tests (`64/64` passing), and verified against the live 250-country API; manual browser retesting remains pending user confirmation.
  - **Permanent Welcome Screen Entry Flow:** Separated session-scoped `hasDismissedWelcome` and `welcomeExitDestination` from persistent `hasCompletedOnboarding` (`terraquest:onboarding:v1:app`) in `onboardingSlice.ts`, moved `welcome.tsx` to `src/app/welcome.tsx` with three coordinated `<Stack.Protected>` blocks (`welcome`, `(auth)`, `(app)`), updated `WelcomeScreen.tsx` and `+not-found.tsx` for new, returning logged-out, and returning authenticated sessions (preserving in-session background returns, tab navigation, and logout-to-Welcome behavior), added regression tests (`64/64` passing), and re-verified `test:coverage`, `typecheck`, `lint`, `expo-doctor`, `expo install --check`, `git diff --check`, and 8-route Expo Web SSR (`8093`).
  - No fabricated AI correction examples or testing evidence are included.

---

## Task 15 — Final Documentation & Submission Preparation

**Documentation Preparation (Grok in VS Code)**

- Performed mandatory source verification of actual implementation before editing any documentation:
  - Confirmed `expo-secure-store` in `src/services/storage/tokenStorage.native.ts` for native auth tokens.
  - Confirmed in-memory adapter in `src/services/storage/tokenStorage.web.ts` for web auth tokens.
  - Confirmed dedicated `src/services/api/authService.ts` (DummyJSON `POST /auth/login`) separate from RTK Query.
  - Confirmed `src/services/storage/favouritesPersistence.ts` uses AsyncStorage (user-scoped keys).
  - Confirmed country alias file is `src/features/search/countryAliases.ts`.
  - Confirmed alias regression tests reside in `tests/unit/search/smartSearch.test.ts`.
  - Confirmed dedicated Search screen at `src/app/(app)/(tabs)/search.tsx`.
  - Confirmed registration + onboarding flow in `src/app/(auth)/register.tsx` and `src/app/(auth)/onboarding.tsx`.
  - Confirmed independent country details fetching via `useGetCountryByCodeQuery` in `CountryDetailsScreen.tsx`.
  - Confirmed RTK Query (`countriesApi`) used only for country data, not authentication.
- Created complete professional `README.md` with:
  - All 11 actual screenshots organized into required and additional galleries.
  - Accurate architecture diagram distinguishing Expo Router, auth service, SecureStore vs memory, RTK Query, and AsyncStorage scopes.
  - Accurate Smart Search Mermaid diagram reflecting 300 ms debounce, cached catalog, normalization, alias/canonical/capital/code matching, bounded typo tolerance, relevance ranking, filtering, sorting, and empty state.
  - Technology stack with correct package versions and purposes.
  - State management explanation distinguishing RTK Query caching from Redux Toolkit shared state.
  - API justification avoiding unsupported stability claims.
  - Installation commands including `npx expo install --check`.
  - Five Key Decisions drafted for owner review (explicit owner-review notice retained).
  - Testing results clearly distinguishing automated vs owner-confirmed manual results.
  - Known limitations accurately preserved.
- Updated `PROJECT_STATUS.md` to reflect Task 15 phase, completed screenshot capture, documentation preparation, and pending owner actions (Key Decisions review, demo video, final integration).
- Verified all 11 screenshot files exist in `docs/screenshots/` and contain no sensitive information.
- Executed final verification commands:
  - `npm test -- --watchAll=false --silent`: 13 suites, 64/64 tests passed (exit 0).
  - `npm run typecheck`: 0 errors (exit 0).
  - `npm run lint`: 0 errors/warnings (exit 0).
  - `git diff --check`: only CRLF line-ending warnings (no trailing whitespace in README.md after corrections).
- Corrected initial Grok audit inaccuracies identified during owner review:
  - Favourites use AsyncStorage, not SecureStore.
  - Authentication uses dedicated `authService.ts`, not countries RTK Query.
  - Country alias file is `countryAliases.ts`, not `countryAliasRegistry.ts`.
  - Alias tests are in `smartSearch.test.ts`, not a separate alias regression file.
  - Smart Search has a dedicated Search tab screen.
  - Authentication flow includes registration and onboarding, not only login.
  - GitHub release tag is not a mandatory assignment requirement.

**Owner Actions During Task 15**

- Owner captured all 11 screenshots on a physical Android device running the development build via Expo Go.
- Owner performed and reported manual testing results:
  - Initial Browser QA: 18/18 passed.
  - Physical Android Expo Go QA: 18/18 passed.
  - Final Browser Regression: 29/29 passed.
  - Post-dependency-update smoke testing: 22/22 passed.
  - Bug 01 (Smart Search alias matching) retesting passed on both browser and physical Android platforms.
- Owner identified the following genuine corrections to AI-generated content during earlier tasks (documented here for assignment compliance):
  - **Côte d'Ivoire Smart Search Failure (Task 13/14):** During manual browser testing, owner observed that `"Côte d'Ivoire"`, `"Cote d'Ivoire"`, and `"Cote"` returned no results while `"Ivory Coast"` and `"CIV"` succeeded. Owner rejected the initial test fixture (which incorrectly used `"Côte d'Ivoire"` as the API name) and required correction against live `https://countries.dev/alpha/CIV` data. This directly caused creation of `countryAliases.ts` (10 validated ISO alpha-3 entries) and integration into `searchEngine.ts`. Owner's manual QA was the sole trigger for this fix.
  - **Welcome Screen and Navigation Redesign (Task 13):** Owner reviewed the initial Welcome Screen implementation and startup navigation logic, identified incorrect session vs persistent state separation and route protection behaviour, and explicitly requested a redesign. Owner specified the three `<Stack.Protected>` block requirements (welcome, (auth), (app)) and the desired behaviour for new users, returning logged-out users, and returning authenticated users. The final `WelcomeScreen.tsx`, `onboardingSlice.ts`, and route group structure reflect owner's requirements, not AI-generated defaults.
- Owner has not yet reviewed or rewritten the five Key Decisions in README.md. This section remains draft material pending owner personalization.

**AI Assistance Summary for Task 15**

- **ChatGPT:** Assisted with assignment requirement interpretation, task planning for documentation deliverables, implementation prompt drafting, technical review of architecture explanations, and testing guidance. ChatGPT did not write the final README or AI_USAGE content; all text was reviewed, corrected, and verified against actual source by the agent and owner.
- **Antigravity:** Provided earlier implementation and verification assistance (Tasks 03–14). No new code changes in Task 15.
- **Grok in VS Code:** Performed source verification, created the polished README.md, updated PROJECT_STATUS.md, prepared AI_USAGE.md Task 15 section, verified all 11 screenshots, ran final verification commands, and corrected the initial audit inaccuracies listed above. All edits were documentation-only; no application source was modified.

**Remaining Limitations (Preserved)**

- DummyJSON registration simulation: `POST /users/add` creates a local session only; no permanent external account is created.
- Web platform: Authentication tokens stored in memory only (no SecureStore equivalent).
- Live country data and remote photographs require internet connection.
- iOS physical device scenarios: not manually verified.
- Native fresh-install onboarding edge case: not exhaustively tested.
- 20 moderate-severity npm audit findings (development dependencies only): runtime impact not independently established; automated remediation intentionally not applied.
- Owner must still record demo video and perform final Git integration before submission.

All previous development history (Tasks 01–14) is preserved above. This Task 15 section was appended once using a safe append operation.

---

### Task 15.5 — Owner-Reviewed Key Decisions Finalization

**Owner Review Completed**

- Owner personally reviewed all five technical decisions in the draft Key Decisions section.
- Owner explained the reasons for each choice in Sinhala.
- ChatGPT translated the owner's Sinhala explanations into simple English while preserving the original meaning.
- Grok in VS Code replaced the previous draft content in README.md with the owner-approved explanations.
- Draft notice and AI-generated rationale removed.
- All five reviewed decisions now appear in the owner's own words (translated).

**Decisions Recorded (Owner-Approved)**

1. Redux Toolkit and RTK Query — chosen to manage shared state easily and simplify API caching/loading/error handling.
2. Feature-based Architecture — chosen to organize code by feature for easier maintenance and future additions.
3. Local Debounced Smart Search — chosen to reduce API requests, save network data, and provide faster results; 300 ms debounce reduces unnecessary processing.
4. SecureStore and AsyncStorage — chosen to securely store auth tokens (SecureStore) while using simpler storage for non-sensitive data (AsyncStorage).
5. Expo Router — chosen for file-based routing, protected routes, and easier screen management.

**Status Update**

- Key Decisions owner review: **Completed**.
- Demo video, final Git integration, and assignment submission remain pending (owner).
