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
- **Task 05 (Premium Authentication Experience & Secure Session Management):** Complete. Production `LoginScreen` and `RegisterScreen` with React Hook Form + Zod, real DummyJSON authentication (`POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /users/add`), race-safe session restoration and logout, authenticated user header on Discover, and user-scoped favourites isolation are implemented.

## Authentication & Session Security Architecture

- **Form Validation:** Uses `react-hook-form@^7.93.0`, `zod@^4.6.7`, and `@hookform/resolvers@^7.0.13` with independently testable schemas in `src/features/auth/authSchemas.ts`. Username whitespace is trimmed; passwords are preserved verbatim without unintended trimming.
- **Sensitive Request Handling Outside Redux:** Credential-bearing requests (`POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /users/add`) run through `src/services/api/authService.ts` using direct `fetch` with `credentials: 'omit'` and explicit `Authorization: Bearer <token>` headers. Raw credentials, access tokens, and refresh tokens never enter RTK Query mutation arguments, Redux actions, Redux state, or query caches. Public user profile fields only (`id`, `username`, `email`, `firstName`, `lastName`, optional `image`) are extracted via `parseAuthUser`.
- **Session Lifecycle (`src/features/auth/authSessionManager.ts`):**
  - **Login:** Authenticates against DummyJSON -> saves tokens via `tokenStorage` -> only if storage succeeds, resets in-memory favourites (`resetFavouritesState`), dispatches `setSession(user)`, and hydrates user-scoped favourites (`hydrateFavouritesFromStorage`). If token storage fails, aborts sign-in and attempts safe cleanup without falling back to insecure storage.
  - **Restoration (`useAuthSessionBootstrap.ts`):** Reads stored tokens, verifies with `GET /auth/me`, refreshes via `POST /auth/refresh` on expired access tokens (saving replacement tokens before establishing session), clears confirmed invalid credentials, and separates transient network errors (offering Retry / Continue to Sign in recovery UI) without wiping potentially valid tokens.
  - **Logout:** Invalidates in-flight auth requests via a monotonic session epoch (`authSessionEpoch`), clears tokens via `tokenStorage`, clears Redux auth state, resets in-memory favourites (preserving persisted user favourites in AsyncStorage), resets `authApi` cache, and explicitly reports if native token deletion fails.
- **Native vs Web Token Storage:**
  - **Android/iOS (`tokenStorage.native.ts`):** Uses `expo-secure-store` (Keychain / Keystore) with no silent fallback to AsyncStorage.
  - **Web (`tokenStorage.web.ts`):** Uses an SSR-safe in-memory browser adapter (`localStorage`, `sessionStorage`, `IndexedDB`, and cookies are never used). Reloading the browser requires signing in again, while favourites remain persisted independently. *(Web memory storage is not equivalent to native Keychain/Keystore security.)*
- **Public Demo Account & Registration Limitation:**
  - Official public DummyJSON demo credentials: **Username:** `emilys` · **Password:** `emilyspass`. The Login screen includes an optional **"Fill demo credentials"** helper that only populates inputs and never bypasses the real API.
  - Registration calls `POST https://dummyjson.com/users/add` to simulate registration. DummyJSON does **not** permanently store new accounts for subsequent login; after simulated registration, users are redirected to Login with a clear notice to sign in using the public demo account.

## Navigation & State Architecture

- **Route Hierarchy (`src/app/`):**
  - `_layout.tsx` — `StoreProvider`, `SafeAreaProvider`, `useAuthSessionBootstrap` (with loading & network-error recovery), and Expo Router SDK 58 `Stack.Protected` guards.
  - `(auth)/login.tsx`, `(auth)/register.tsx` — Production `LoginScreen` and `RegisterScreen`.
  - `(app)/(tabs)/index.tsx`, `(app)/(tabs)/favourites.tsx` — Protected bottom tabs (`Discover` with authenticated user header + logout, `Favourites` shell).
  - `(app)/country/[id].tsx` — Protected Country Details stack hiding bottom tabs, validating ISO alpha-3 country codes only.
- **RTK Query (`src/services/api/`):** Uses **query-result caching** (by endpoint and serialized arguments) with separated `authApi` (`https://dummyjson.com`) and `countriesApi` (`https://restcountries.com/v3.1`).
- **Favourites Account Isolation:** Each authenticated account persists under `terraquest:favourites:v1:user-<encodedId>` with FIFO serialized writes, stale-hydration request guards, and `resetFavouritesState` on logout/account switch.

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
