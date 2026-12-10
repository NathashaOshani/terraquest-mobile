# TerraQuest

**Discover beyond borders.**

TerraQuest is a cross-platform country discovery and travel wishlist mobile application built with React Native, Expo, TypeScript, and Expo Router.

## Project Context

- **Module:** IN3210 Mobile Applications Development
- **Assignment:** Assignment 2 — Build Your Own Discovery App
- **Student Index Number:** 234218M
- **Assigned Domain:** Travel & Countries
- **Mandatory Twist:** Smart Search
- **Repository:** `terraquest-mobile`

## Current Status

Task 01 (Project Initialization) is complete. The project is initialized with Expo SDK 58, TypeScript, Expo Router, ESLint, and web support, and currently displays a minimal cross-platform welcome screen. Application features will be implemented in subsequent tasks.

## Planned Architecture

The following technologies are planned for upcoming tasks (not yet installed):

- Redux Toolkit and RTK Query
- DummyJSON Authentication API
- REST Countries API
- Expo SecureStore (native token storage)
- AsyncStorage (favourites persistence)
- React Hook Form and Zod
- Feather Icons
- Jest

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

Run Expo project diagnostics:

```bash
npx expo-doctor
```

Run TypeScript typechecking:

```bash
npm run typecheck
```

Run ESLint checks:

```bash
npm run lint
```

## Testing with Expo Go

1. Install **Expo Go** from the Google Play Store (Android) or Apple App Store (iOS).
2. Ensure your phone and development computer are connected to the same Wi-Fi network.
3. Run `npm start` in the project directory (or `npx expo start --tunnel` if LAN connections are blocked).
4. Scan the QR code shown in the terminal using Expo Go (Android) or the Camera app (iOS).

## Project Structure

```text
terraquest-mobile/
├── assets/
│   ├── expo.icon/
│   └── images/
├── src/
│   └── app/
│       ├── _layout.tsx    # Root Expo Router stack layout
│       └── index.tsx      # Temporary welcome screen
├── app.json               # Expo app configuration (TerraQuest)
├── eslint.config.js       # ESLint flat config (eslint-config-expo)
├── package.json           # Dependencies and npm scripts
├── tsconfig.json          # Strict TypeScript configuration
├── PROJECT_STATUS.md      # Task progress and verification log
├── AI_USAGE.md            # Record of AI assistance used
└── README.md              # Project overview and setup guide
```
