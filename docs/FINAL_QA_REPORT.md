# TerraQuest — Final Quality Assurance Report (Task 14)

- **Application:** TerraQuest (*Discover beyond borders.*)
- **Module / Student:** IN3210 Mobile Applications Development · Index `234218M`
- **Branch Audited:** `feat/final-quality-assurance`
- **Audit Date:** 2026-12-11
- **Stack:** Expo SDK 58 (`expo@~58.1.2`), React Native `0.88.2`, React `19.3.0`, TypeScript `~6.0.3`, Expo Router `~58.0.35`, Redux Toolkit `^2.16.0`, Jest `~30.5.2` + `jest-expo@~58.0.16`
- **Audit Scope Note:** Original assignment brief PDF is not stored in the repository; the traceability matrix below verifies all known IN3210 Assignment 2 requirements established across Tasks 01–13.

---

## 1. Assignment Requirement Traceability Matrix

| Requirement | Implementation Files | Verification Method | Evidence | Status | Limitations |
| --- | --- | --- | --- | --- | --- |
| DummyJSON Login & Validation | `src/features/auth/LoginScreen.tsx`, `authSchemas.ts`, `authService.ts`, `authSessionManager.ts` | Jest unit tests + source audit | `auth.test.ts` (7/7 pass); tokens excluded from Redux & AsyncStorage | **PASS** | Live browser/device E2E sign-off pending |
| Registration Form & Simulated Registration Notice | `src/features/auth/RegisterScreen.tsx`, `authSchemas.ts`, `authService.ts` | Jest schema tests + source audit | `registerSchema` email/password/confirm tests pass; demo notice present | **PASS** | Live browser/device E2E sign-off pending |
| Native SecureStore & Web Memory-Only Tokens | `src/services/storage/tokenStorage.native.ts`, `tokenStorage.web.ts` | Jest unit tests + source audit | `auth.test.ts` confirms web memory-only never touches AsyncStorage | **PASS** | Physical device SecureStore restart pending |
| Protected Routes & Auth Flow Separation | `src/app/_layout.tsx`, `src/app/welcome.tsx`, `src/app/(auth)/`, `src/app/(app)/` | Expo Web SSR probe (8 routes) + startup unit & UI tests | 8/8 routes HTTP `200`, `LEAKED: False`, `SSR16: True`; permanent cold-launch Welcome entry + logout -> Welcome verified in Jest | **PASS** | Interactive browser/device check pending |
| Four-Tab Navigation (`Discover`, `Search`, `Favourites`, `Profile`) + Details Stack | `src/app/(app)/(tabs)/_layout.tsx`, `src/app/(app)/_layout.tsx`, `country/[id].tsx` | Production Web export + SSR probe + Jest route validation | `EXPORT_EXIT: 0`, `navigationValidation.test.ts` (3/3 pass) | **PASS** | Physical Android 320px/390px visual check pending |
| Live Country Catalog & Independent Details by ID | `src/features/countries/countriesEndpoints.ts`, `countryTransformers.ts`, `CountryDetailsScreen.tsx` | Live API audit (`qa-live-audit.cjs`) + Jest unit tests | `countries.dev`: `250` records, 8/8 countries HTTP `200`, `ZZZ` HTTP `404`; `countryTransformers.test.ts` (4/4 pass) | **PASS** | Provider `name.official` is `null`; handled safely |
| Redux Toolkit + RTK Query + Persistent Favourites | `src/store/store.ts`, `src/features/favourites/*`, `favouritesPersistence.ts` | Jest unit + integration tests | `favourites.test.ts` (5/5 pass), `accountIsolation.test.ts` pass | **PASS** | Physical device restart check pending |
| Mandatory Twist: Smart Search | `src/features/search/*`, `searchHistoryPersistence.ts` | Jest unit tests + coverage | `smartSearch.test.ts` (8/8 pass; `92.11%` Stmts / `100%` Funcs) | **PASS** | Interactive keyboard/scroll check pending |
| Bonus Feature: Persistent Dark Mode (`Light`/`Dark`/`System`) | `src/theme/*`, `src/features/appearance/*`, `appearancePersistence.ts` | Jest unit + UI tests + coverage | `appearance.test.ts` (4/4 pass; `93.54%` Stmts), `uiInteractions.test.tsx` pass | **PASS** | Expo Go Android system nav bar tint limitation |
| Global Verified Photography (`228/250`, `91.2%`) + Flag Fallbacks | `src/features/media/*`, `assets/travel/`, `docs/IMAGE_CREDITS.md` | Live 212-URL HEAD audit + Jest unit & UI fallback tests | `212/212` remote HTTP `200` (`0` broken), `20` local JPEGs (`3.57 MB`), `DestinationImage` error fallback pass | **PASS** | `22` territories use flag fallback; full visual inspection of all 212 remote photos not performed |
| Engineering Quality (TS, ESLint, Expo Doctor, Automated Tests) | `tsconfig.json`, `eslint.config.js`, `jest.config.js`, `tests/` | CLI verification suite | `TSC_EXIT: 0`, `LINT_EXIT: 0`, `DOCTOR_EXIT: 0` (20/20), `INSTALL_CHECK_EXIT: 0`, `46/46` Jest tests | **PASS** | None |

---

## 2. Technical & Automated Verification Summary

| Check | Command | Exit Code | Result |
| --- | --- | --- | --- |
| Automated Test Suite | `npm test` | `0` | `13/13` suites, `64/64` tests passed (`0` failed, `0` skipped) — post-dependency-update verification; `welcomePresentation.test.tsx` confirmed executed (correction to prior exclusion statement) |
| Code Coverage | `npm run test:coverage` | `0` | Statements `75.9%` (`997/1314`), Branches `59.16%` (`549/928`), Functions `82.42%` (`211/256`), Lines `75.88%` (`969/1277`) — post-dependency-update |
| TypeScript | `npm run typecheck` | `0` | `0` errors |
| ESLint | `npm run lint` | `0` | `0` errors, `0` warnings |
| Expo Doctor | `npx expo-doctor` | `0` | `20/20` checks passed |
| Dependency Compatibility | `npx expo install --check` | `0` | Dependencies are up to date |
| Git Diff Hygiene | `git diff --check` | `0` | Clean |
| Production Web Export | `npx expo export --platform web --output-dir E:/temp/terraquest-web-export` | `0` | All 19 Web bundles & 39 assets exported cleanly (outside repo) |
| Localhost SSR & Protected Routes | `http://localhost:8092` (9 routes) | `0` | `/`, `/welcome`, `/onboarding`, `/login`, `/register`, `/search`, `/favourites`, `/profile`, `/country/JPN` all HTTP `200`, `LEAKED: False`, `SSR16: True` |
| Live Country API Audit | `https://countries.dev` | `0` | `250` catalog records; `LKA`, `JPN`, `DEU`, `THA`, `EGY`, `CAN`, `AUS`, `ATA` HTTP `200`; `ZZZ` HTTP `404` |
| Live 212-URL Remote Media Audit | `E:\DevCache\temp\qa-live-audit.cjs` | `0` | `212/212` HTTP `200` (`image/*`), `0` broken, `0` rate-limited, `0` network errors |
| Security & Repo Hygiene | File & pattern scan | `0` | `0` `.env` files, `0` `console.log`/`debug`/`info` in `src/`, `0` compiled `.js` in `src/`, `/coverage` git-ignored |

---

## 3. Defect Log

### BUG-01 — Smart Search Country Alias Matching (`CIV` / `Côte d’Ivoire`)
- **Screen / Feature:** Search (`Smart Search`)
- **Severity:** Medium
- **Reproduction Steps:** Open Search on Web/mobile and search `"Côte d’Ivoire"`, `"Cote d'Ivoire"`, or `"Cote"`.
- **Expected Behaviour:** `CIV` (`Ivory Coast`) appears as the top match, alongside `"Ivory Coast"` and `"CIV"`.
- **Actual Behaviour (Before Fix):** `"Côte d’Ivoire"`, `"Cote d'Ivoire"`, and `"Cote"` returned no match for `CIV`, while `"Ivory Coast"` and `"CIV"` passed.
- **Root Cause:** `searchNormalization.ts` worked correctly, but the live `https://countries.dev` API returns `name: "Ivory Coast"` (and `official: null`) for `CIV`, while `searchEngine.ts` had no country alias registry and the earlier test fixture used `"Côte d'Ivoire"` as `CIV`'s common name.
- **Files Changed:** `src/features/search/countryAliases.ts` (new), `src/features/search/searchTypes.ts`, `src/features/search/searchEngine.ts`, `tests/fixtures/countriesFixture.ts`, `tests/unit/search/smartSearch.test.ts`.
- **Correction:** Added a typed ISO alpha-3 country alias registry (`COUNTRY_SEARCH_ALIASES` for `CIV`, `USA`, `GBR`, `CZE`, `TUR`, `LKA`, `MMR`, `SWZ`, `CPV`, `TLS`) separate from API domain models, integrated normalized aliases into `buildCountrySearchIndex` with calibrated ranking (`EXACT_ALIAS: 920`, `ALIAS_PREFIX: 800`, `ALIAS_SUBSTRING: 500`, strictly below exact canonical name `1000`), and updated the `CIV` test fixture to match live API data (`"Ivory Coast"`).
- **Regression Verification:** Automated Jest regression tests (`48/48` passed, `countryAliases.ts` `100%` covered) and live `countries.dev` catalog check (`5/5` CIV queries passed) **PASS**; interactive browser retesting by the user remains **PENDING**.
- **Final Status:** **FIXED (Pending User Browser Retest)**

All previously resolved defects from Tasks 05–12B remain verified and intact.

---

## 4. Manual End-to-End Verification Checklist (PENDING User Sign-Off)

Run separate servers to avoid public tunnel Web timeouts:
- **Desktop Web:** `npx expo start --web --localhost --port 8082` -> open `http://localhost:8082` (test viewports `320px`, `375px`, `390px`, `768px`, `1024px`, `1280px`)
- **Physical Smartphone (Expo Go):** `npx expo start --go --tunnel --port 8081` -> scan QR in Expo Go

- [ ] **Flow A:** Fresh launch -> Welcome -> 3-step Onboarding -> Login
- [ ] **Flow B:** Login (`emilys` / `emilyspass`) -> Discover -> Search -> Country Details -> Back
- [ ] **Flow C:** Search with typo (`Jpan`, `Tokoy`, `Thialnad`) -> Suggestions -> Collapsible Filters -> Details
- [ ] **Flow D:** Save destination -> Favourites -> Restart app -> Restore saved destination
- [ ] **Flow E:** Profile -> Dark Mode -> Navigate all 4 tabs & Details -> Restart -> Light / System
- [ ] **Flow F:** Logout -> Welcome -> Sign in -> Login again -> Verify collections restored
- [ ] **Flow G:** Country with photo (`JPN`, `LKA`, `DEU`) -> Photo credits & gallery -> Country without photo (`ATA`) -> Flag fallback
- [ ] **Flow H:** Discover `Explore by Region` tile -> Filtered Search -> Clear filter

---

## 5. Known Limitations

- **Physical Smartphone & Interactive Browser E2E:** Automated Jest tests, HTTP SSR probes, and live API/media checks are complete and passing; interactive desktop browser viewport checks (`320px`–`1280px`) and physical smartphone (Expo Go) E2E testing remain **PENDING** manual user sign-off. No iOS device was tested.
- **Web Reload Session Model:** By security design, web authentication tokens are memory-only; a full browser reload requires signing in again, after which user-scoped favourites, recently viewed destinations, and recent searches restore from AsyncStorage.
- **22 Territories Without Verified Photographs:** `22/250` (`8.8%`) territories cleanly render their verified country flag via `CountryFlagImage`.
- **Expo Go Android System Navigation Bar:** Fine-grained Android system navigation bar button-tint customization requires a custom native build outside Expo Go.
