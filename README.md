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
- **Task 03 (Redux Toolkit, RTK Query & Storage Architecture):** Complete and verified.
- **Task 04 (Production Navigation Architecture):** Complete and verified.
- **Task 05 (Premium Authentication Experience & Secure Session Management):** Complete and verified (including hydration fix).
- **Task 06 (Production Country API Integration):** Complete and verified (`https://countries.dev`).
- **Task 07 (Premium Country Discovery Home Screen):** Complete and verified.
- **Task 08 (Premium Country Details Experience):** Complete and verified.
- **Task 09 (Advanced Favourites & Personal Collection):** Complete and verified.
- **Task 10 (Advanced Smart Search & Filters — Mandatory Twist):** Complete. Dedicated client-side Smart Search engine (`src/features/search/`) integrated directly into `DiscoverScreen` with Unicode/diacritic/punctuation normalization, multi-field search (common name, official name when available, capitals, ISO alpha-3 code, region), 8-tier deterministic relevance ranking, bounded Damerau-Levenshtein typo tolerance, 300ms debouncing with instant clear, top-5 quick suggestions, user-scoped AsyncStorage recent searches (max 8, deduped), dynamic region chips, `Saved only` favourites filter, 5 sort modes, and zero per-keystroke API calls.

## Smart Search & Filters Architecture (Mandatory Twist)

- **Pure Search Engine (`src/features/search/`):**
  - `searchNormalization.ts`: Normalizes whitespace, case, Unicode NFD diacritics (e.g., `Åland Islands`, `Côte d'Ivoire`), and punctuation/apostrophes without mutating original domain models. Implements bounded Damerau-Levenshtein edit distance (adjacent transpositions supported; disabled for queries `<4` characters and ISO codes; max distance `1` for `4–6` chars, `2` for `>=7` chars).
  - `searchEngine.ts`: Pre-indexes the validated RTK Query `CountrySummary[]` catalog once (`buildCountrySearchIndex`) and ranks matches across 8 deterministic tiers (`EXACT_NAME` / `EXACT_CODE` `1000` > `NAME_PREFIX` `850` > `EXACT_CAPITAL` `750` > `CAPITAL_PREFIX` `650` > `NAME_SUBSTRING` `520` > `CAPITAL_SUBSTRING` `460` > `OFFICIAL_NAME` `410` / `MULTI_TOKEN` `400` > `REGION` `300` > bounded fuzzy name/capital `<=155`) with alphabetical + ISO alpha-3 tie-breaking.
  - `searchFilters.ts`: Derives available region chips dynamically from the live catalog (`extractAvailableRegions`), combines text search with Region and `Saved only` (Redux `favouritesSlice`) filters, and supports `Relevance` (when a query is active), `Name A–Z`, `Name Z–A`, `Population: High`, and `Population: Low` (always sorting unavailable populations `<=0` last) without mutating the catalog.
- **Debouncing & State (`useDebouncedValue.ts`, `useCountrySearch.ts`):**
  - `300ms` debounce for typed queries with timer cleanup and instant `0ms` reset when cleared; zero network requests are fired per keystroke.
  - Reusable hook architecture designed so a future Search tab (Task 11) can share the same engine and UI components.
- **User-Scoped Recent Searches (`src/services/storage/searchHistoryPersistence.ts`):**
  - Persists only explicitly submitted queries or selected suggestions under `terraquest:search-history:v1:<userScope>`, separate from favourites and strictly free of credentials/tokens. Deduplicated by normalized text, capped at 8, cleared in-memory on logout/account switch, with non-blocking error reporting.
- **UI Components (`SearchBar.tsx`, `SearchSuggestions.tsx`, `RecentSearches.tsx`, `SearchFilterBar.tsx`):**
  - Integrated into `DiscoverScreen.tsx` with `>=48dp` interactive targets, `keyboardShouldPersistTaps="handled"`, preserved scroll position and input focus across search/filter/sort updates, dynamic `"Showing X of Y destinations"` count, `"Clear all filters"`, and a polished `"No destinations found."` empty state.
- **Performance:** Benchmarked against the live 250-country `https://countries.dev` catalog at ~`2.20 ms` one-time index build and ~`0.39 ms` average search/filter/sort per query.

## Favourites & Personal Collection Architecture

- **State & Storage (`src/features/favourites/`):**
  - Redux `favouritesSlice` stores only normalized ISO alpha-3 `CountryCode[]`, `isHydrated`, `hydratedScope`, `lastUpdatedAt`, and `storageError` — never duplicating full country objects or storing auth secrets in AsyncStorage.
  - User-scoped persistence (`terraquest:favourites:v1:user-<encodedId>`) runs via `favouritesPersistenceMiddleware` with a FIFO write queue, stale-hydration sequence guard, `resetFavouritesState` on logout/account switch, and explicit `storageError` reporting if a read or write fails.
- **Reusable `FavouriteButton` (`src/features/favourites/FavouriteButton.tsx`):** Supports `'icon'` (48×48dp card button) and `'button'` (`"Save to favourites"` / `"Saved to favourites"` on Details) using Feather `heart` with distinct saved/unsaved theme states and disabled guard until authenticated and hydrated.
- **Non-Nested Card Targets (`CountryCard.tsx`):** Renders the card body and `Details` button as separate sibling `<Pressable>` elements alongside `actionSlot` (`FavouriteButton`), preventing accidental navigation when toggling favourites on Web, Android, and iOS.
- **Favourites Screen (`src/features/favourites/FavouritesScreen.tsx`):** Resolves saved IDs against cached `useGetCountriesQuery` data in **most-recently-saved-first** order (`resolveSavedCountries`), preserves any temporarily missing codes without deleting them, handles hydration/loading/error/empty states cleanly, and reuses `buildCountryGridItems` for equal-width multi-column rows.

## Country Details Architecture

- **Screen & Route (`src/app/(app)/country/[id].tsx` -> `src/features/countries/CountryDetailsScreen.tsx`):**
  - Validates the dynamic `[id]` parameter via `parseCountryIdParam` (3-letter ISO alpha-3 only) and fetches independently using `useGetCountryByCodeQuery(requestedCode ?? skipToken)`.
  - Prevents stale data from a previous country route from flashing under a new route (`data.code === requestedCode`).
  - Configures a single native/web stack header via `<Stack.Screen options={...} />` with an accessible Back button (falling back to Discover when no back history exists) and a working Share button.
  - Sections: Editorial Country Hero (preserving an integration point for Task 09's Save to Favourites action), Quick Facts (`Capital`, `Population`, `Area`, `Time zones`), Culture & Local Info (`Languages`, `Currencies`, complete `UTC time zone offsets`), Geography (`Region`, `Subregion`, qualified provider-listed neighbouring ISO codes), Related Destinations (`selectRelatedCountries` from cached `useGetCountriesQuery` without blocking main details), and an `"Explore more countries"` action.
- **Shared Flag Renderer (`src/features/countries/CountryFlagImage.tsx`):** Shared between `CountryCard` and `CountryDetailsScreen` using `expo-image` (`contentFit="contain"`), SVG-first candidate ordering, PNG fallback, key-based error state reset, and neutral `globe` + ISO code placeholder.
- **Cross-Platform Share (`src/features/countries/shareCountry.ts`):** Uses React Native `Share.share` on Android/iOS and SSR-safe Web Share API with clipboard fallback on Web, sharing only validated public country data without localhost links or private user information.

## Country Discovery Screen Architecture

- **Discover Screen (`src/features/countries/DiscoverScreen.tsx`):**
  - Uses `ScreenContainer scrollable={false}` with a single virtualized `FlatList` whose `ListHeaderComponent` renders the Application Header (TerraQuest compass identity, authenticated user initials avatar & name, secure Sign out control), Compact Discovery Hero (`"A world waiting to be discovered."`), dynamic live summary (destinations & distinct regions derived from API data — never hardcoded), non-blocking refresh error banner (retaining cached data if a refresh fails), and the `"Explore countries"` section header with an accessible Web/mobile Refresh button.
  - Responsive `FlatList` columns via hydration-safe `useResponsiveLayout()`: `1` column on mobile (`<=767px`), `2` columns on tablet (`768px–1023px`), and `3` columns on desktop (`>=1024px`, centered within `960px` max width), keyed by `countries-grid-${numColumns}` to prevent React Native's changing-`numColumns` error.
  - States: `CountryCardSkeletonGrid` during initial loading, `ErrorState` with Retry on initial error, non-blocking refresh error banner when cached data exists, `EmptyState` with Refresh on genuine empty results, and `RefreshControl` for native pull-to-refresh.
- **Reusable `CountryCard` (`src/features/countries/CountryCard.tsx`):** Consumes validated `CountrySummary` only; renders `16:10` flag `Image` with graceful `globe` + code fallback on missing/failed images, region pill, country name, formatted capital(s), locale-formatted population (`countryFormatters.ts`), `"Details"` affordance, optional `actionSlot` reserved for Task 09's Favourite toggle, and minimum `48dp` accessible touch target.
- **Navigation:** Pressing any card navigates via `buildCountryDetailsHref(country.code)` (`/(app)/country/[id]`), passing only the validated ISO alpha-3 code.

## Country Data API & Authentication Architecture

- **Country API (`https://countries.dev`):** Selected after live verification confirmed `restcountries.com/v3.1` deprecation (`countries.version_deprecated`). Directly targets `https://countries.dev` (the canonical domain of `apicountries.com`) to avoid `www.apicountries.com`'s `301` redirect whose redirect response omitted `Access-Control-Allow-Origin` and caused browser CORS failures. Free, unauthenticated JSON API with zero redirects, `Access-Control-Allow-Origin: *`, live FlagCDN images, Zod validation (`countryTransformers.ts`), RTK Query query-result caching (`keepUnusedDataFor: 300`, 12s timeout), and zero `Authorization` headers.
- **Authentication (DummyJSON):** React Hook Form + Zod (`authSchemas.ts`), direct-`fetch` `authService.ts` (`credentials: 'omit'`, never passing tokens/passwords through Redux or RTK Query), native `expo-secure-store`, web SSR-safe memory-only tokens, and user-scoped AsyncStorage favourites (`terraquest:favourites:v1:user-<encodedId>`).
- **Public Demo Account:** `emilys` / `emilyspass`.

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
