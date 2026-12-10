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
- **Task 02 (Project Architecture & Design System):** Complete. Feature-based architectural conventions, centralized light/dark design tokens, 10 reusable accessible UI/layout components, and a temporary Design System Preview screen are implemented. Application features (auth, navigation flows, APIs, Redux, favourites, Smart Search) will be implemented in subsequent tasks.

## Architecture Conventions

TerraQuest uses a feature-based modular architecture with TypeScript path aliases (`@/*` -> `./src/*`, `@/assets/*` -> `./assets/*`) and direct imports (avoiding unnecessary barrel exports and circular dependencies):

- `src/app/` — Expo Router route files and layouts only (thin screens delegating to `src/features/`).
- `src/features/` — Feature-specific UI, hooks, and business logic.
  - Current: `src/features/design-system/` (temporary Task 02 preview).
  - Planned feature boundaries:
    - `src/features/auth/` — DummyJSON authentication, login/register forms (React Hook Form + Zod), SecureStore session handling.
    - `src/features/countries/` — REST Countries discovery feed, country cards, and country detail views.
    - `src/features/favourites/` — Saved travel wishlist management and AsyncStorage persistence.
    - `src/features/search/` — Mandatory Smart Search (debounced query input, region filter chips, combined filtering).
- `src/components/ui/` — Reusable, strongly typed UI primitives (`AppText`, `AppButton`, `AppInput`, `AppCard`, `AppIcon`, `FilterChip`, `LoadingState`, `ErrorState`, `EmptyState`).
- `src/components/layout/` — Shared screen and layout wrappers (`ScreenContainer`).
- `src/theme/` — Centralized design tokens (`tokens.ts`), light/dark theme objects (`theme.ts`), and `useAppTheme.ts`.
- `src/hooks/` — Shared reusable hooks (`useResponsiveLayout.ts`).
- `src/services/` — Planned shared API/storage services (created when needed).
- `src/store/` — Planned Redux Toolkit & RTK Query configuration (created when needed).
- `src/types/` — Planned shared TypeScript domain types (created when needed).
- `src/utils/` — Planned shared pure utility functions (created when needed).
- `assets/` — Application icons, splash screen, and static media.

## Design System Overview

- **Brand Palette:**
  - Primary: `#103F38` (Deep Forest Teal)
  - Accent: `#69C6A0` (Mint Green — used for badges/accents on dark surfaces, never as low-contrast text on white)
  - Secondary Accent: `#D9AF70` (Warm Sand Gold)
  - Light Background: `#F5F7F2`
  - Light Surface: `#FFFFFF`
  - Primary Light Text: `#142D2A`
- **Themes:** Both `lightTheme` and `darkTheme` semantic token sets are defined in `src/theme/tokens.ts` and `src/theme/theme.ts` (defaults to `lightTheme`; persistent dark mode toggle is planned for a later task).
- **Typography & Icons:** System fonts (`System` / `Roboto`) across 9 semantic variants (`display`, `h1`, `h2`, `h3`, `body`, `bodyStrong`, `caption`, `label`, `overline`) and centralized Feather icons via `@expo/vector-icons/Feather` (`AppIcon`).
- **Accessibility & Responsiveness:** Minimum `48dp` touch targets on interactive controls, semantic accessibility roles/labels/states, and responsive breakpoints (`useResponsiveLayout`) supporting small mobile (`320px`), standard/large mobile (`375px`–`390px`), tablet (`768px`), and centered desktop web (`1280px+`, max width `960px`).

## Prerequisites

- Node.js (verified with `v22.16.0`)
- npm (verified with `10.9.2`)
- Git (verified with `2.49.0`)
- Expo Go app on an Android or iOS physical device for mobile testing (no Android Studio, Android SDK, or emulator required)

## Setup & Commands

Install dependencies:

```bash
npm install
```

Start the Expo development server:

```bash
npm start
```

Start the web application in the browser (typically at `http://localhost:8081`):

```bash
npm run web
```

Run Expo project diagnostics and dependency check:

```bash
npx expo-doctor
npx expo install --check
```

Run TypeScript typechecking and ESLint:

```bash
npm run typecheck
npm run lint
```

## Testing with Expo Go

1. Install **Expo Go** from the Google Play Store (Android) or Apple App Store (iOS).
2. Ensure your phone and development computer are connected to the same Wi-Fi network.
3. Run `npm start` in the project directory (or `npx expo start --tunnel` if LAN connections are blocked).
4. Scan the QR code shown in the terminal using Expo Go (Android) or the Camera app (iOS).

## Current Project Structure

```text
terraquest-mobile/
├── assets/
│   ├── expo.icon/
│   └── images/
├── src/
│   ├── app/
│   │   ├── _layout.tsx
│   │   └── index.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   └── ScreenContainer.tsx
│   │   └── ui/
│   │       ├── AppButton.tsx
│   │       ├── AppCard.tsx
│   │       ├── AppIcon.tsx
│   │       ├── AppInput.tsx
│   │       ├── AppText.tsx
│   │       ├── EmptyState.tsx
│   │       ├── ErrorState.tsx
│   │       ├── FilterChip.tsx
│   │       └── LoadingState.tsx
│   ├── features/
│   │   └── design-system/
│   │       └── DesignSystemPreviewScreen.tsx
│   ├── hooks/
│   │   └── useResponsiveLayout.ts
│   └── theme/
│       ├── theme.ts
│       ├── tokens.ts
│       └── useAppTheme.ts
├── app.json
├── eslint.config.js
├── package.json
├── tsconfig.json
├── PROJECT_STATUS.md
├── AI_USAGE.md
└── README.md
```
