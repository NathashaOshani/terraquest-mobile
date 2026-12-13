# TerraQuest — Automated Testing Guide & Results

## Framework & Tooling

- **Test Runner:** Jest (`jest@~30.5.2`) with Expo SDK 58 official preset (`jest-expo@~58.0.16`)
- **Type Definitions:** `@types/jest@30.0.0`
- **Component & Hook Testing:** `@testing-library/react-native@^14.1.1` (React 19 async `render` / `renderHook` API)
- **Configuration:** `jest.config.js` with `tests/setup/jest.setup.ts` (zero machine-specific paths; portable across developer machines and CI)

## Commands

```bash
npm test                # Run the complete Jest test suite non-interactively
npm run test:watch      # Run Jest in interactive watch mode
npm run test:coverage   # Run Jest with code coverage report (generated in /coverage, git-ignored)
```

## Test Directory Structure

```text
tests/
  unit/
    auth/auth.test.ts
    countries/countryTransformers.test.ts
    search/smartSearch.test.ts
    favourites/favourites.test.ts
    navigation/navigationValidation.test.ts
    appearance/appearance.test.ts
    media/destinationMedia.test.ts
    recently-viewed/recentlyViewed.test.ts
    onboarding/onboarding.test.ts
  integration/
    accountIsolation.test.ts
    countryCard.test.tsx
    startupNavigation.test.tsx
    uiInteractions.test.tsx
    welcomePresentation.test.tsx
  fixtures/
    countriesFixture.ts
  mocks/
    inMemoryKeyValueStore.ts
  setup/
    jest.setup.ts
```

## Verified Results

- **Test Suites:** `13 passed, 13 total` (`0` failed, `0` skipped)
- **Tests:** `64 passed, 64 total` (`0` failed, `0` skipped — includes `2` Bug 01 country-alias regression tests, `3` permanent Welcome startup & UI flow tests, `welcomePresentation.test.tsx`, `startupNavigation.test.tsx`, and `countryCard.test.tsx`)
- **Determinism:** Verified post-dependency-update (`~10 s` standard run, `~77 s` coverage run) with zero open handles or unhandled rejections.
- **Measured Coverage (`npm run test:coverage`):**
  - **Overall:** Statements `75.9%` (`997/1314`), Branches `59.16%` (`549/928`), Functions `82.42%` (`211/256`), Lines `75.88%` (`969/1277`)
- **Note on welcomePresentation.test.tsx:** This test file is discovered and executed by Jest (confirmed via `npm test` and `npm run test:coverage`). Any prior statement suggesting exclusion from Jest execution was inaccurate and is hereby corrected. The file is retained for the owner's upcoming commit.
  - **Onboarding & Welcome (`src/features/onboarding`):** Statements `85.29%`, Branches `67.34%`, Functions `83.33%`, Lines `85.29%`
  - **Smart Search (`src/features/search`):** Statements `92.69%`, Branches `84.51%`, Functions `100%`, Lines `92.15%` (`countryAliases.ts`: `100%`)
  - **Appearance (`src/features/appearance`):** Statements `93.54%`, Branches `82.92%`, Functions `88.88%`, Lines `95.08%`
  - **Destination Media (`src/features/media`):** Statements `93.93%`, Branches `68.75%`, Functions `92.3%`, Lines `93.93%`
  - **Countries (`src/features/countries`):** Statements `92.18%`, Branches `83.8%`, Functions `90.9%`, Lines `92.8%`
  - **Favourites (`src/features/favourites`):** Statements `86.84%`, Branches `52.94%`, Functions `84.61%`, Lines `86.48%`
  - **Recently Viewed (`src/features/recently-viewed`):** Statements `84.21%`, Branches `75%`, Functions `81.25%`, Lines `85.33%`
  - **Exclusions:** Generated `.d.ts` files, pure TypeScript type modules (`*Types.ts`), and static data manifests (`destinationMediaManifest.ts`, `destinationMediaRegistry.ts`) are excluded from coverage metrics so coverage accurately reflects executable application logic.

## Assignment Demonstration Scenarios

1. **Smart Search Typo Tolerance & Ranking (`tests/unit/search/smartSearch.test.ts`):** Verifies that searching `"Jpan"` (single-char omission), `"Tokoy"` (adjacent transposition), and `"Thialnad"` (2-char edit on an 8-char query) accurately rank Japan and Thailand, while short `<4`-character garbage queries (`"zxq"`) never produce fuzzy noise and exact/prefix matches outrank fuzzy matches.
2. **Favourites Restoration After Simulated Restart (`tests/unit/favourites/favourites.test.ts`):** Saves `['JPN', 'LKA']` under a user-scoped persistence key, instantiates a fresh Redux store (`createAppStore()`), hydrates from storage, and verifies exact restoration and non-destructive logout reset.
3. **Multi-Account Isolation & Device Dark Mode Retention (`tests/integration/accountIsolation.test.ts`):** Signs in synthetic User A, saves favourites (`LKA`, `JPN`), recently viewed (`FRA`), search history (`Tokyo`), and Dark Mode; logs out; signs in User B and confirms zero leakage of User A's collections while User B builds an independent collection (`DEU`, `THA`, `Berlin`); logs back into User A and confirms full restoration while Dark Mode persists across every logout and account switch.

## Mocking Strategy & Limitations

- External boundaries (`AsyncStorage`, `expo-secure-store`, `@expo/vector-icons`, `expo-image`, and auth network callbacks) are mocked so the suite is 100% deterministic, offline-safe, and free of real credentials or live API dependencies.
- Automated unit and component tests complement—and do not replace—physical smartphone (Expo Go) and interactive desktop browser verification scheduled for Task 14.
