# AI Usage Log — TerraQuest

This document records the actual AI assistance used during the development of **TerraQuest** (`terraquest-mobile`) for IN3210 Mobile Applications Development (Assignment 2).

## Task 01 — Project Initialization & Closure

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified the empty workspace directory and checked installed Node.js, npm, and Git versions.
  - Initialized the Expo TypeScript + Expo Router project using `npx create-expo-app@latest . --yes`.
  - Updated `app.json`, `package.json`, `.gitignore`, removed starter demo files/assets, and authored the initial minimal welcome screen (`src/app/_layout.tsx`, `src/app/index.tsx`).
  - Configured ESLint via `npx expo lint` and verified `npx tsc --noEmit`, `npx expo lint`, `npm audit`, `app.json` assets, and Expo web server startup.
  - Authored and updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.

## Task 02 — Project Architecture & Premium UI Design System

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Performed pre-implementation verification on branch `feat/project-architecture` (clean working tree, existing Expo SDK 58 configuration, and existing docs/config files).
  - Installed `@expo/vector-icons` via `npx expo install @expo/vector-icons` to provide SDK-compatible Feather icons.
  - Designed and implemented the centralized design token system (`src/theme/tokens.ts`, `src/theme/theme.ts`, `src/theme/useAppTheme.ts`) covering brand colors, accessible light and dark semantic color tokens, typography scale, spacing, border radii, elevation, icon sizes, touch target minimums (`48dp`), and responsive breakpoints.
  - Implemented `src/hooks/useResponsiveLayout.ts` using `useWindowDimensions`.
  - Built 10 reusable, strongly typed, accessible components: `AppIcon`, `AppText`, `AppButton`, `AppInput`, `AppCard`, `FilterChip`, `LoadingState`, `ErrorState`, `EmptyState`, and `ScreenContainer`.
  - Implemented the temporary Design System Preview screen (`src/features/design-system/DesignSystemPreviewScreen.tsx`) and connected it via `src/app/index.tsx`.
  - Executed `npm run typecheck`, `npm run lint`, `npx expo-doctor`, `npx expo install --check`, and Expo Web server startup/HTTP verification (`http://localhost:8081`).
  - Attempted automated Chrome DevTools responsive browser verification; when Chrome remote debugging was unavailable (`DevToolsActivePort` `ENOENT`), verified Metro bundling and HTTP 200 SSR output directly and recorded visual viewport verification as pending manual check.
  - Updated `README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`.
- **Corrections / Adjustments During Task 02:**
  - Confirmed `@expo/vector-icons` was absent from `package.json` before writing `AppIcon` and installed it via `npx expo install @expo/vector-icons` to preserve SDK 58 compatibility.
  - Avoided mint green (`#69C6A0`) as text on white surfaces by introducing a dedicated high-contrast `accentText` token (`#1E6B52`) in `lightColors` while keeping `#69C6A0` for dark-surface accents and badges.
  - No fabricated AI correction examples or testing evidence are included.
