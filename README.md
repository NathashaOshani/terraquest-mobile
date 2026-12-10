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
- **Task 04 (Production Navigation Architecture):** Complete. Expo Router file-based route groups (`(auth)` and `(app)`), `Stack.Protected` route guards, temporary session initialization, bottom tabs (`Discover` & `Favourites`), a type-safe dynamic Country Details stack (`country/[id]`), `+not-found` handling, and temporary screen shells are in place. The temporary Task 02 Design System Preview has been retired while preserving all shared UI components and design tokens.

## Navigation Architecture

```text
src/app/
├── _layout.tsx                  # StoreProvider, SafeAreaProvider, session bootstrap, Stack.Protected
├── +not-found.tsx               # Safe fallback for unknown routes
├── (auth)/
│   ├── _layout.tsx              # Unauthenticated stack (anchor: login)
│   ├── login.tsx                # -> LoginScreenShell
│   └── register.tsx             # -> RegisterScreenShell
└── (app)/
    ├── _layout.tsx              # Protected parent stack (anchor: (tabs), hides tabs on details)
    ├── (tabs)/
    │   ├── _layout.tsx          # Bottom tabs: Discover (compass) & Favourites (heart)
    │   ├── index.tsx            # -> DiscoverScreenShell
    │   └── favourites.tsx       # -> FavouritesScreenShell
    └── country/
        └── [id].tsx             # -> CountryDetailsScreenShell (validated ISO alpha-3 id)
```

### Route Protection & Session Initialization
- Uses Expo Router SDK 58 `Stack.Protected` in `src/app/_layout.tsx` backed by Redux auth selectors (`selectIsAuthInitialized`, `selectIsAuthenticated`):
  - While `!isInitialized`, renders an accessible `<LoadingState>` screen so protected content never flashes during startup or web SSR.
  - When unauthenticated, `(app)` routes (`/`, `/favourites`, `/country/[id]`) are blocked and redirected to `/(auth)/login`.
  - When authenticated, `(auth)` routes redirect to `/(app)/(tabs)`.
- **Temporary Task 04 Initialization:** `useAuthSessionBootstrap` (`src/features/auth/useAuthSessionBootstrap.ts`) explicitly initializes auth as unauthenticated (`setAuthInitialized(true)`) without fabricating a user or treating token presence alone as valid auth. Task 05 will replace this with real token restoration, DummyJSON `/auth/me` verification, and user-scoped favourites hydration.

### Bottom Tab Navigation & Country Details Contract
- **Bottom Tabs (`src/app/(app)/(tabs)/_layout.tsx`):** Two tabs — **Discover** (`compass`) and **Favourites** (`heart`) — styled with TerraQuest design tokens (`useAppTheme`), subtle active icon pill (`primarySoft`), `48dp` minimum touch targets, safe area bottom inset padding, and accessible tab labels.
- **Country Details (`src/app/(app)/country/[id].tsx`):** Nested as a sibling of `(tabs)` inside `(app)/_layout.tsx` so navigating from either Discover or Favourites automatically hides the bottom tab bar and provides back navigation.
- **Typed Parameters (`src/features/countries/countryRouteParams.ts`):** `buildCountryDetailsHref(code)` and `parseCountryIdParam(rawId)` enforce 3-letter ISO alpha-3 country codes only (never passing full country objects through route parameters) and render an accessible `ErrorState` on missing or malformed IDs.

## State Management, RTK Query & Storage Architecture

- **Redux Store (`src/store/`):** `createAppStore()`, typed `useAppDispatch`/`useAppSelector`, and SSR-safe `StoreProvider` with default serializability checks enabled.
- **RTK Query (`src/services/api/`):** Uses **query-result caching** (by endpoint and serialized arguments) with separated `authApi` (`https://dummyjson.com`) and `countriesApi` (`https://restcountries.com/v3.1`) so auth headers never leak to REST Countries.
- **Security & Storage (`src/services/storage/`):**
  - Native tokens use `expo-secure-store` (no silent insecure fallback, no token logging).
  - Web tokens use an SSR-safe in-memory adapter (cleared on reload; never uses `localStorage`/`sessionStorage`/`IndexedDB`; not equivalent to native Keychain/Keystore).
  - Non-sensitive favourites use versioned AsyncStorage (`terraquest:favourites:v1:<scope>`) with serialized FIFO writes, stale-hydration request guards, and `resetFavouritesState` for safe logout/account switching.
- **Task 05 Security & Hydration Requirements:** Strip tokens from RTK Query caches, sanitize sensitive auth payloads in DevTools, clear tokens + call `clearSession()` + `resetFavouritesState()` + `authApi.util.resetApiState()` on logout, and hydrate user-scoped favourites after session resolution.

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
