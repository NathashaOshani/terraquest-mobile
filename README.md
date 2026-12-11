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
- **Task 10 (Advanced Smart Search & Filters — Mandatory Twist):** Complete and verified (including scroll-position preservation UX fix).
- **Task 11 (Premium App Experience & Personalization):** Complete and verified (including native flag-container layout fix).
- **Task 12 (Persistent Dark Mode & Appearance Settings — Assignment Bonus Feature):** Complete and verified.
- **Task 12B (Premium Visual, Global Photography & Navigation Transformation):** Complete. Built a 4-tier hybrid photography architecture covering **228 / 250 countries & territories (91.2%)** across all 6 regions (`16` curated local JPEGs + `4` editorial scenes = `3.57 MB` plus `212` authoritative Wikidata ISO-code-matched, Wikimedia Commons license-verified remote 640px JPEGs with `0 MB` added bundle size), photographic Welcome & 3-step Onboarding, photographic `ExploreByRegionSection`, four-tab navigation (`Discover`, `Search`, `Favourites`, `Profile`), dedicated Smart Search screen with sticky `SearchBar` and collapsible advanced filters, photographic `CountryCard` / `DestinationOfTheDayCard` / `RecentlyViewedSection`, and immersive photographic `CountryDetailsScreen` with gallery & accessible photo credits.

## Premium Visual, Global Photography & Four-Tab Navigation Architecture (Task 12B)

- **4-Tier Hybrid Destination Photography (`src/features/media/`, `assets/travel/`, `docs/IMAGE_CREDITS.md`):**
  1. **Tier 1 (Local Curated — `destinationMediaRegistry.ts`):** `16` verified ISO alpha-3 countries (`LKA`, `JPN`, `FRA`, `CHE`, `ITA`, `AUS`, `EGY`, `GRC`, `PER`, `CAN`, `NZL`, `ISL`, `IND`, `BRA`, `JOR`, `NOR`) + `4` editorial Welcome/Onboarding scenes (`20` local JPEGs, `3.57 MB` total).
  2. **Tier 2 (Remote Verified Manifest — `destinationMediaManifest.ts`):** `212` additional countries & territories matched via authoritative Wikidata ISO 3166-1 alpha-3 (`wdt:P298`) -> capital/entity associations and individually license-verified on Wikimedia Commons (CC0 / Public Domain / CC BY / CC BY-SA, 640px landscape JPEG thumbnails, `0 MB` added bundle size).
  3. **Tier 3 & 4 (Flag & Placeholder Fallback):** The remaining `22` territories cleanly render their verified country flag via `CountryFlagImage` (and neutral globe placeholder if a flag also fails)—never displaying unrelated imagery.
  - Kept strictly separate from `CountrySummary` / `CountryDetails` API models. All 232 media records (20 local + 212 remote) are documented with creator, license URL, and Wikimedia Commons source in `docs/IMAGE_CREDITS.md`.
  - `DestinationImage.tsx` uses `expo-image` (`contentFit="cover"`, `cachePolicy="memory-disk"`, explicit bounded heights, key-based error-state reset) and `ExploreByRegionSection.tsx` renders photographic region tiles for all 6 regions (`Africa`, `Americas`, `Asia`, `Europe`, `Oceania`, `Antarctic`).
- **Four-Tab Navigation (`src/app/(app)/(tabs)/_layout.tsx`):**
  - **Discover** (`compass`), **Search** (`search`), **Favourites** (`heart`), and **Profile** (`user`) tabs with `320px`-safe icon/label sizing, `>=48dp` touch targets, preserved native horizontal icon-clipping fix, and Android safe-area handling.
  - `Country Details` (`src/app/(app)/country/[id].tsx`) remains a protected stack screen accessible from all four tabs by ISO alpha-3 ID only.
- **Dedicated Smart Search Screen (`src/features/search/SearchScreen.tsx`):**
  - **Sticky SearchBar:** Mounted outside the virtualized `FlatList` so users can search anytime without scrolling to the top, preserving input focus, keyboard stability, and scroll position.
  - **Collapsible Advanced Filters:** Compact `"Filters"` toggle with active badge count and collapsed active-filter summary pills; expands Region chips, `Saved only`, Sort modes, `Clear all`, and `Done` without remounting `SearchBar`.
  - Accepts validated `region` route parameters (`parseSearchRegionParam`) from Discover's **Explore by Region** tiles.

## Persistent Dark Mode & Appearance Architecture (Task 12 — Bonus Feature)

- **Preference vs. Resolved Theme (`src/theme/appearanceTypes.ts`, `src/theme/useAppTheme.ts`):**
  - Keeps `AppearancePreference` (`'light' | 'dark' | 'system'`, default `'system'`) separate from `ResolvedAppearance` (`'light' | 'dark'`). System mode follows `useColorScheme()` and safely falls back to `'light'` if unavailable.
  - `useAppTheme()` uses React 19 `useSyncExternalStore` so Expo Web SSR and initial client hydration deterministically render `lightTheme` with zero React hydration mismatches, then immediately apply the hydrated/system resolved theme.
- **Persistence & Ordering (`src/services/storage/appearancePersistence.ts`, `src/features/appearance/`):**
  - Stored under `terraquest:appearance:v1:app` as a device-level preference independent of auth tokens, favourites, search history, and recently viewed items—so the chosen theme survives app restarts and logouts.
  - `appearancePersistenceMiddleware` serializes rapid `Light`/`Dark`/`System` changes through a FIFO write queue, protects against stale startup hydration via a monotonic revision counter, and surfaces `storageError` transparently if storage fails.
- **Semantic Design Tokens & Contrast (`src/theme/tokens.ts`):**
  - Layered dark forest palette (`#101B19` background, `#182A26` surface, `#203630` subtle surface, `#EFF8F2` primary text, `#ABC4B8` secondary text, `#69C6A0` primary accent with `#0B231F` dark text on primary buttons for 9.5:1 contrast, `#D9AF70` warm sand accent).
  - Updated `FavouriteButton` and `ExploreByRegionSection` selected states to use `onPrimary` in Dark Mode so icons and labels maintain WCAG AA+ contrast.
- **Profile Appearance Controls (`src/features/appearance/AppearanceSettingsCard.tsx`):**
  - Accessible `radiogroup` inside `ProfileScreen` (`Light` / `Dark` / `System`, `>=48dp` targets, Feather `sun`/`moon`/`smartphone` icons, live System mode indicator).
- **Navigation & Status Bar:**
  - Root, `(auth)`, and `(app)` Stack layouts and `(tabs)` bottom tabs consume `useAppTheme()` for backgrounds, headers, borders, and `StatusBar` style (`'light'` in Dark Mode, `'dark'` in Light Mode). Note: Android system navigation bar button tint customization beyond Expo Go's defaults is a known Expo Go limitation.
- **Deferred / Upcoming Features:** Real-world travel photography, photographic destination galleries, Sticky Search Bar, dedicated Search tab, collapsible search filters, and four-tab navigation (deferred to a future Premium Visual & Navigation Enhancement task); formal Jest test suite (Task 13).

## Welcome, Onboarding & Personalization Architecture (Task 11)

- **Welcome & First-Time Onboarding (`src/features/onboarding/`):**
  - `WelcomeScreen.tsx` (`/(auth)/welcome`) introduces TerraQuest with `Get started` (opens onboarding) and `Sign in` (marks onboarding complete and opens Login).
  - `OnboardingScreen.tsx` (`/(auth)/onboarding`) presents 3 concise steps (*"Discover the world."*, *"Find your next adventure."*, *"Make it yours."*) with accessible progress indicators, `Next`, `Back`, `Skip`, and Step 3 `"Get started"` / `"Create account"` actions.
  - **Persistence (`src/services/storage/onboardingPersistence.ts`, `onboardingSlice.ts`):** Persists non-sensitive completion state under `terraquest:onboarding:v1:app` in AsyncStorage (strictly separate from auth tokens). Root bootstrap (`src/app/_layout.tsx`) hydrates both auth session and onboarding preference before mounting routes so there are no navigation flashes; restored valid native sessions take precedence over onboarding, first-time unauthenticated visitors land on Welcome, and returning/logged-out users land on Login.
- **Visual Assets & Licensing (`src/features/onboarding/TravelEditorialArtwork.tsx`):**
  - Uses original in-app geometric travel artwork authored specifically for TerraQuest with React Native primitives, Feather icons, and centralized brand tokens (`#103F38`, `#69C6A0`, `#D9AF70`, `#F5F7F2`). No third-party copyrighted travel photography or unverified external image URLs are used. Country flags remain live provider-supplied FlagCDN/Wikimedia assets via `CountryFlagImage`.
- **Enhanced Discover Home (`src/features/countries/DiscoverScreen.tsx`, `discoverHelpers.ts`):**
  - **Personalized Greeting & Profile Entry:** Displays the authenticated user's actual `firstName` and an accessible Profile entry button (`/(app)/profile`).
  - **Destination of the Day (`DestinationOfTheDayCard.tsx`):** Deterministic daily selection via FNV-1a hash of the local `YYYY-MM-DD` date against the validated live catalog, navigating by ISO alpha-3 code only.
  - **Explore by Region (`ExploreByRegionSection.tsx`):** Dynamic region tiles with exact live catalog counts wired directly to `useCountrySearch`'s `region` filter.
  - **Surprise Me (`selectSurpriseCountry`):** Randomly selects a valid country while avoiding immediate repeats, disabled when no catalog is loaded.
  - **Smart Search Preservation:** Curated discovery sections render below the Smart Search panel and hide cleanly when active search/filters are applied, preserving search input focus, scroll position, 300ms debouncing, and FlatList virtualization.
- **Recently Viewed Destinations (`src/features/recently-viewed/`, `src/services/storage/recentlyViewedPersistence.ts`):**
  - Records normalized ISO alpha-3 codes only after valid details load on `CountryDetailsScreen`, deduplicates with most-recently-viewed first, caps at 8, resolves metadata from existing RTK Query cache, and persists per user (`terraquest:recently-viewed:v1:<scope>`) with FIFO writes, stale-hydration guard, and in-memory reset on logout.
- **Protected Profile Screen (`src/app/(app)/profile.tsx`, `src/features/profile/ProfileScreen.tsx`):**
  - Protected stack screen (preserving the existing two-tab navigation) showing actual user full name, `@username`, email, validated avatar with initials fallback, live Saved and Recently Viewed counts, and real actions: *View saved destinations*, *Clear recently viewed history*, *Clear recent searches*, and *Sign out*.
- **Deferred / Upcoming Features:** Sticky Search Bar, dedicated Search tab, collapsible search filters (deferred to a follow-up task); persistent Dark Mode (Task 12); formal Jest test suite (Task 13).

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
