# AI Usage Log — TerraQuest

This document records the actual AI assistance used during the development of **TerraQuest** (`terraquest-mobile`) for IN3210 Mobile Applications Development (Assignment 2).

## Task 01 — Project Initialization

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Verified the empty workspace directory and checked installed Node.js, npm, and Git versions.
  - Initialized the Expo TypeScript + Expo Router project using `npx create-expo-app@latest . --yes`.
  - Updated `app.json` (`name: "TerraQuest"`, `slug: "terraquest-mobile"`, `scheme: "terraquest"`) and `package.json` (removed `reset-project` script, added `typecheck` script).
  - Removed starter template demonstration screens, components, hooks, constants, scripts, and unused demo image assets while preserving required app icons, splash screen, and favicon assets.
  - Authored the minimal cross-platform root layout (`src/app/_layout.tsx`) and temporary welcome screen (`src/app/index.tsx`) displaying the app name and tagline.
  - Updated `.gitignore` to ensure environment secret files and local cache files are excluded.
  - Configured ESLint via `npx expo lint` (which installed `eslint` and `eslint-config-expo` and generated `eslint.config.js`).
  - Executed verification commands (`npx tsc --noEmit`, `npx expo lint`, and `npx expo start --web`) and verified that the welcome screen compiled and responded with HTTP 200 without runtime errors.
  - Drafted initial documentation (`README.md`, `PROJECT_STATUS.md`, and `AI_USAGE.md`).

## Task 01 — Final Verification and Closure

- **Date:** 2026-12-10
- **Tool / Assistant:** Antigravity AI coding assistant
- **Scope of Assistance:**
  - Re-ran TypeScript (`npx tsc --noEmit`) and ESLint (`npx expo lint`) checks to confirm zero errors/warnings.
  - Verified all 7 asset paths referenced in `app.json` exist on disk.
  - Ran `npm audit` to inspect the 3 moderate advisories (`minimatch` via `@expo/fingerprint` -> `expo`) and documented their tooling-only impact without running forced breaking upgrades.
  - Reviewed `.gitignore` and `git status --short` (confirming Git ownership resolution, `master` branch, no remote, and no accidental file changes).
  - Updated `PROJECT_STATUS.md`, `AI_USAGE.md`, and `README.md` with confirmed Expo Doctor (20/20), web browser (`localhost:8081`), and deferred physical mobile testing (Task 14) statuses.
- **Corrections / Adjustments During Task 01:**
  - During initial setup, `npx expo lint` required installing `eslint` and `eslint-config-expo` because the Expo SDK 58 default template did not pre-install ESLint; running `npx expo lint` installed compatible versions and generated `eslint.config.js`.
  - During initial Git inspection, Windows reported a `dubious ownership` warning on `E:/terraquest-mobile`, which was subsequently resolved by the user before final closure.
  - No fabricated AI correction examples are included.
