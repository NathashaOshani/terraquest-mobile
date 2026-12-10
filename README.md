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
- **Task 06 (Production Country API Integration):** Complete. Live public country API verified (`https://www.apicountries.com`), strongly typed internal country models (`CountrySummary`, `CountryDetails`), Zod runtime response validation/transformation, and RTK Query endpoints (`getCountries`, `getCountryByCode`) with typed hooks are implemented. Production Discover, Details, Favourites, and Smart Search UIs remain scheduled for Tasks 07–10.

## Country Data API & Integration Architecture

### API Provider Choice & Justification
- **Configured Provider:** **APICountries** (`https://www.apicountries.com`) — free, public, unauthenticated JSON API in the Travel & Countries domain with `Access-Control-Allow-Origin: *` and reliable FlagCDN (`https://flagcdn.com`) flag images.
- **Why REST Countries v3.1 was replaced:** Live verification on 2026-12-10 confirmed that `https://restcountries.com/v3.1` is deprecated and returns `countries.version_deprecated` (`success: false, data: null`), and `restcountries.com/v5` endpoints were unavailable without migration/account access. APICountries preserves the exact same Travel & Countries domain, ISO alpha-3 lookup contract, and zero-key public usage without introducing a paid service or custom backend.
- **Verified Live Endpoints:**
  - `GET https://www.apicountries.com/countries` — Returns 250 country records (`200 OK`, `Access-Control-Allow-Origin: *`).
  - `GET https://www.apicountries.com/alpha/{code}` — Returns a single country detail object by ISO alpha-3 code (`200 OK` for `LKA` / `JPN`, `404 Not Found` plain-text `"Country not found"` for unknown codes, `Access-Control-Allow-Origin: *`).

### Models, Validation & RTK Query Caching
- **Internal Models (`src/features/countries/countryTypes.ts`):** `CountrySummary` (`code`, `name`, `capitals`, `region`, `population`, `flag`), `CountryDetails` (adds `subregion`, `languages`, `currencies`, `area`, `timezones`, `borders`), `CountryRegion`, `CountryName`, `CountryFlag`, `CountryCurrency`. Official English names are left `null` when not provided by the API (never fabricated).
- **Runtime Validation (`src/features/countries/countryTransformers.ts`):** Uses `zod` to validate external API records, normalize ISO alpha-3 codes, deduplicate by code, sort deterministically by common name, preserve valid records when partial malformed entries appear, and reject malformed top-level payloads (never turning malformed responses into misleading empty lists).
- **RTK Query Endpoints (`src/features/countries/countriesEndpoints.ts`):** Extends `countriesApi` via `injectEndpoints` (`getCountries`, `getCountryByCode`; hooks `useGetCountriesQuery`, `useGetCountryByCodeQuery`) with a 12-second timeout (`API_REQUEST_TIMEOUT_MS`), 5-minute query-result caching (`keepUnusedDataFor: 300`), normalized cache keys (`'lka'` and `'LKA'` share one cache entry), `credentials: 'omit'`, and zero `Authorization` headers.
- **Error Handling (`src/services/api/apiConfig.ts`):** `normalizeApiError` distinguishes `NETWORK`, `TIMEOUT`, `NOT_FOUND` (including plain-text `404` `PARSING_ERROR` responses), `BAD_REQUEST`, `INVALID_RESPONSE`, and `HTTP_ERROR` with user-safe messages.

## Authentication & Session Security Architecture

- **Form Validation:** `react-hook-form@^7.93.0`, `zod@^4.6.7`, `@hookform/resolvers@^7.0.13` (`src/features/auth/authSchemas.ts`).
- **Sensitive Request Handling Outside Redux:** DummyJSON auth requests (`POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /users/add`) run via direct `fetch` (`src/services/api/authService.ts`, `credentials: 'omit'`) so credentials and tokens never enter Redux or RTK Query.
- **Storage Separation:** Native uses `expo-secure-store` (no insecure fallback); Web uses SSR-safe memory-only token storage (cleared on reload; not equivalent to native Keychain/Keystore). Favourites persist per user under `terraquest:favourites:v1:user-<encodedId>` via AsyncStorage with FIFO writes and stale-hydration guards.
- **Public Demo Account:** `emilys` / `emilyspass` (DummyJSON registration via `POST /users/add` is simulated and does not persist new accounts).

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
