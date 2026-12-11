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
- **Task 07 (Premium Country Discovery Home Screen):** Complete. Production `DiscoverScreen` powered by live `countries.dev` RTK Query data, reusable `CountryCard`, `CountryCardSkeletonGrid`, responsive virtualized `FlatList`, pull-to-refresh + web refresh, loading/error/empty states, and typed ISO alpha-3 Country Details navigation are implemented. Production Country Details UI (Task 08), Favourites UI (Task 09), and Smart Search (Task 10) remain scheduled for upcoming tasks.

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
