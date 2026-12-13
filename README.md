# TerraQuest

**Discover beyond borders.**

TerraQuest is a cross-platform mobile application for discovering countries and managing a personal travel wishlist. Built for IN3210 Mobile Applications Development (Assignment 2), the app demonstrates authentication, navigation, state management, persistent data, Smart Search, and theming in a real-world travel domain.

**Mandatory Twist:** Smart Search
**Selected Bonus:** Persistent Dark Mode
**Student Index:** 234218M

## Application Screenshots

### Required Assignment Screenshots

| Login | Discover (Home) | Country Details |
|-------|-----------------|-----------------|
| ![Login screen](docs/screenshots/01-login.jpeg) | ![Discover screen](docs/screenshots/02-discover.jpeg) | ![Country details](docs/screenshots/03-country-details.jpeg) |

| Favourites | Smart Search |
|------------|--------------|
| ![Favourites tab](docs/screenshots/04-favourites.jpeg) | ![Smart Search](docs/screenshots/05-smart-search.jpeg) |

### Additional Screens

| Welcome & Onboarding | Registration | Search Filters |
|----------------------|--------------|----------------|
| ![Welcome](docs/screenshots/06-welcome.jpeg) | ![Registration](docs/screenshots/07-registration.jpeg) | ![Search filters](docs/screenshots/08-search-filters.jpeg) |

| Dark Mode | Profile | Appearance Settings |
|-----------|---------|---------------------|
| ![Dark mode](docs/screenshots/09-dark-mode.jpeg) | ![Profile](docs/screenshots/10-profile.jpeg) | ![Appearance](docs/screenshots/11-appearance.jpeg) |

All 11 screenshots were captured from the running application on a physical Android device. No sensitive credentials or personal data are visible.

## Core Features

- **Authentication & Registration**: Login with DummyJSON (`POST /auth/login`) and simulated registration (`POST /users/add`) with form validation and onboarding flow. Simulated registration creates a local session only; no permanent external account is created on DummyJSON.
- **Welcome & Onboarding**: First-time user experience with persistent completion state.
- **Discover**: Browse 250 country and territory records (at the time of verification) with cards showing flags, names, and regions. Supports loading, error, and empty states.
- **Country Details**: Independent data loading by ISO alpha-3 code with favourite toggle.
- **Persistent Favourites**: Add/remove favourites from list or details view. Survives app restarts and supports multi-account isolation.
- **Profile & Account Management**: View current user and logout.
- **Recently Viewed**: Automatic tracking of viewed destinations.
- **Destination Photography**: High-quality images from Wikimedia Commons with attribution.
- **Appearance Preferences**: Light, Dark, and System modes with persistent storage.

## Mandatory Twist — Smart Search

The Smart Search implementation provides a responsive, typo-tolerant search experience over the full country catalog without repeated network requests.

**Core Behaviours (Assignment Requirements):**
- 300 ms debounced input to avoid excessive filtering on every keystroke.
- Filter chips for region and "Saved only".
- Clear empty state when no results match the current query and filters.

**Additional Enhancements:**
- Text normalization and country alias registry (`countryAliases.ts`) for common alternative names (e.g., "Côte d'Ivoire", "Ivory Coast", "Cote d'Ivoire").
- Exact, partial, and typo-tolerant matching with relevance ranking.
- Sorting options and search history suggestions.
- Dedicated Search tab with persistent recent searches.

**Why local search?**
All 250 country and territory records are fetched once via RTK Query and cached. Subsequent searches operate on the in-memory catalog, delivering instant results while respecting rate limits. Smart Search requires the catalog to be loaded; full offline-first operation is not implemented.

```mermaid
flowchart TD
    Input[SearchInput onChangeText] -->|300ms debounce| Debounce[useDebouncedValue]
    Debounce --> LoadCheck{Catalog loaded?}
    LoadCheck -->|No| Fetch[RTK Query fetches catalog]
    LoadCheck -->|Yes| Normalize[normalize + toLowerCase]
    Fetch --> Normalize
    Normalize --> Match{alias / canonical / capital / code match?}
    Match -->|Yes| Expand[Expand aliases + canonical names]
    Match -->|No| Partial[Bounded typo-tolerant partial match]
    Expand --> Filter[Apply region + savedOnly filters]
    Partial --> Filter
    Filter --> Rank[Relevance ranking]
    Rank --> Sort[Apply sort option]
    Sort --> Render{Results?}
    Render -->|Yes| Results[Render CountryCard list]
    Render -->|No| Empty[Clear empty state message]
```

## Bonus Feature — Persistent Dark Mode

TerraQuest supports Light, Dark, and System appearance modes. Semantic colour tokens are defined centrally in `theme/tokens.ts` and applied through `useAppTheme`. User preference is persisted via Redux and AsyncStorage and restored on launch.

## Technology Stack

| Category | Technology | Version / Purpose |
|----------|------------|-------------------|
| Framework | Expo SDK 58 + React Native | expo@58.1.3 (SDK major version 58) / Cross-platform mobile & web |
| Navigation | Expo Router | File-based routing with auth groups and typed params |
| State Management | Redux Toolkit + RTK Query | Global state + API caching |
| Forms & Validation | React Hook Form + Zod | Login, registration, search |
| Secure Storage (Native) | Expo SecureStore | Authentication tokens (Keychain/Keystore) |
| Persistence (Non-sensitive) | AsyncStorage | Favourites, appearance, onboarding, search history |
| Icons | @expo/vector-icons (Feather) | Consistent iconography |
| Testing | Jest + React Native Testing Library | 64 tests across unit and integration |
| Linting & Types | ESLint + TypeScript | Strict type safety and code quality |

## Architecture Overview

```
Presentation Layer (src/components, src/app)
          ↓
Feature Modules (src/features/*)
          ↓
State & API (Redux + RTK Query)
          ↓
Services & Persistence
    • DummyJSON authService + SecureStore (native) / in-memory (web)
    • countriesApi (RTK Query)
    • AsyncStorage adapters (favourites, appearance, etc.)
```

```mermaid
flowchart TD
    subgraph Presentation["Presentation & Navigation"]
        ExpoRouter["Expo Router\n(src/app)"]
        UI["UI Components\n(src/components)"]
    end

    subgraph Features["Feature Modules"]
        AuthFeat["auth/*"]
        CountryFeat["countries/*"]
        FavFeat["favourites/*"]
        SearchFeat["search/*"]
        AppearFeat["appearance/*"]
    end

    subgraph StateMgmt["State Management"]
        RTK["Redux Toolkit Store"]
        RTKQ["RTK Query\n(countriesApi)"]
    end

    subgraph AuthLayer["Authentication Layer"]
        AuthService["authService.ts\n(DummyJSON POST /auth/login)"]
        SecureStoreNative["Expo SecureStore\n(native)"]
        MemoryWeb["In-Memory Storage\n(web)"]
    end

    subgraph CountryAPI["External Country API"]
        APICountries["APICountries\n(countries.dev)"]
    end

    subgraph PersistenceLayer["AsyncStorage Persistence"]
        UserScoped["User-Scoped\n(Favourites, Search History,\nRecently Viewed)"]
        DeviceScoped["Device-Level\n(Appearance, Onboarding)"]
    end

    ExpoRouter --> AuthService
    AuthService --> SecureStoreNative
    AuthService --> MemoryWeb
    Discover[DiscoverScreen] --> RTKQ
    RTKQ --> APICountries
    Favourites[Favourites] --> UserScoped
    SearchHistory[Search History] --> UserScoped
    AppearancePref[Appearance] --> DeviceScoped
    Onboarding[Onboarding] --> DeviceScoped
    RTK --> UserScoped
    RTK --> DeviceScoped
```

**Key Distinctions:**
- Authentication uses a dedicated service (`authService.ts`) with platform-specific token storage.
- Country data uses RTK Query for caching and loading states.
- Non-sensitive data uses AsyncStorage: user-scoped keys (favourites, search history, recently viewed) for account isolation; device-level keys (appearance preference, onboarding completion) apply across accounts on the same device.

## Project Structure

```
terraquest-mobile/
├── src/
│   ├── app/                    # Expo Router screens (auth + protected groups)
│   ├── components/             # Reusable UI components
│   ├── features/               # Feature modules (auth, countries, favourites, search, appearance)
│   ├── hooks/                  # Custom hooks (responsive layout, debounce)
│   ├── services/               # API clients, storage adapters, auth service
│   ├── store/                  # Redux store + middleware
│   └── theme/                  # Design tokens and theming
├── tests/                      # Jest unit and integration tests
├── docs/                       # QA reports, screenshots, credits
└── package.json
```

## State Management Choice

Redux Toolkit + RTK Query was selected for the following reasons:

- **RTK Query** automatically manages loading, error, and success states for the countries API, provides built-in caching, and eliminates repetitive fetch logic. It is more maintainable than manually written thunks for read-heavy data.
- **Redux Toolkit** provides predictable global state for favourites, authentication status, appearance preference, and recently viewed items. It offers excellent TypeScript support and DevTools integration.
- **Comparison**: Manual thunks require more boilerplate for caching and loading states. Redux-Saga introduces additional complexity and a separate mental model that was unnecessary for this scope.

Persistence logic is intentionally separated from API caching so that favourites and appearance survive logout and app restarts independently of network data.

## API Selection Justification

**Country Data:** APICountries (`https://countries.dev`) was selected during early development after browser testing showed integration friction with the alternative REST Countries endpoint. It returns the required fields (name, region, capital, population, flags, etc.) in a clean JSON structure with no CORS restrictions in browser/Expo environments. No claim is made regarding long-term API stability.

**Authentication:** DummyJSON (`https://dummyjson.com`) provides a simple, free authentication endpoint suitable for demonstration. Registration is simulated locally; newly registered users are not persisted on the DummyJSON service.

## Installation and Setup

**Prerequisites:** Node.js 18+, Expo CLI or Expo Go app, Git.

```bash
git clone https://github.com/NathashaOshani/terraquest-mobile.git
cd terraquest-mobile
npm ci
```

**Running the App**

```bash
# Start development server
npx expo start

# Run on physical device (Expo Go)
# Scan the QR code from the terminal or Expo Dev Tools

# Run in web browser
npx expo start --web
```

**Public Demo Credentials (DummyJSON)**
Username: `emilys`
Password: `emilyspass`

These are public demonstration credentials provided by DummyJSON for testing.

**Quality Commands**

```bash
npm test                  # Run all 64 tests
npm run test:coverage     # Coverage report
npm run typecheck         # TypeScript check
npm run lint              # ESLint
npx expo-doctor           # Expo environment verification
npx expo install --check  # Verify SDK-compatible dependency versions
```

## Key Decisions

### 1. Redux Toolkit and RTK Query

I chose Redux Toolkit to manage shared application state easily. I used RTK Query to simplify API caching and handle loading and error states without writing repetitive code.

### 2. Feature-based Architecture

I chose a feature-based folder structure to organize the code separately for each feature. This makes it easier to find relevant files, maintain the application, and add new features in the future.

### 3. Local Debounced Smart Search

I chose local search to reduce unnecessary API requests, save network data, and provide faster search results using the already loaded country catalog. I implemented a 300 ms debounce to process the search after the user stops typing for 300 milliseconds. This reduces unnecessary processing and improves application performance and user experience.

### 4. SecureStore and AsyncStorage

I chose SecureStore to securely store sensitive data such as authentication tokens on native devices. I used AsyncStorage to store and retrieve non-sensitive data such as favourites and user preferences. Separating these storage methods improves application security and simplifies data management.

### 5. Expo Router

I chose Expo Router because file-based routing makes it easier to manage screens and navigation. Protected routes prevent unauthenticated users from accessing restricted screens. Organizing routes according to the folder structure also makes the code easier to maintain and allows new screens to be added easily.

## Testing and Quality Assurance

**Automated Verification (Latest Run)**
- Jest: **13 suites, 64/64 tests passed**
- TypeScript: **0 errors**
- ESLint: **0 errors / warnings**
- Expo Doctor: **20/20 checks passed**
- Production Web Export: Successful

**Coverage**
- Statements: 75.90%
- Branches: 59.16%
- Functions: 82.42%
- Lines: 75.88%

**Manual Verification**
- Initial Browser QA: 18/18 (owner)
- Physical Android (Expo Go): 18/18 (owner)
- Final Browser Regression: 29/29 (owner)
- Post-dependency-update Smoke Test: 22/22 (owner-confirmed)

Full details are available in [`docs/FINAL_QA_REPORT.md`](docs/FINAL_QA_REPORT.md) and [`docs/TESTING.md`](docs/TESTING.md).

## Known Limitations and Security

- DummyJSON registration is simulated; new accounts are not persisted on the external service.
- Web platform stores authentication tokens in memory only (no SecureStore equivalent in browser context).
- Live country data and remote photographs require an internet connection.
- iOS physical device scenarios were not manually verified.
- Fresh-install onboarding edge case on native was not exhaustively tested.
- The Task 14 production dependency audit (`npm audit --omit=dev`) reported 20 moderate-severity findings. No high or critical findings were reported. Many findings involve build and dependency tooling. Runtime impact has not been independently established. Automated remediation was intentionally not applied.

This application is an educational project and has not undergone professional security certification.

## Image Credits

All destination photographs are attributed in [`docs/IMAGE_CREDITS.md`](docs/IMAGE_CREDITS.md). Licensing information is preserved.

## AI Usage

See [`AI_USAGE.md`](AI_USAGE.md) for a complete record of AI assistance during development, including instances where the owner identified and corrected AI-generated output.

## Demo Video

The owner will record the required demonstration video (≈3 minutes) in the next step.

## Assignment Information

- **Module:** IN3210 Mobile Applications Development
- **Assignment:** Assignment 2 — Build Your Own Discovery App
- **Student Index:** 234218M
- **Domain:** Travel & Countries
- **Mandatory Twist:** Smart Search
- **Selected Bonus:** Persistent Dark Mode

---

*Repository: https://github.com/NathashaOshani/terraquest-mobile*
*Last updated: December 2026*