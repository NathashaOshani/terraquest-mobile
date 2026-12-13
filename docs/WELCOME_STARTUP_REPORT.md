# Permanent Welcome startup flow verification

Verified 2026-12-11 on `feat/final-quality-assurance`.

## Files and scope

This continuation modified:

- `src/app/_layout.tsx`: also gate unknown routes behind Welcome, closing the unknown-URL startup bypass.
- `jest.config.js`: transform the already-installed `standard-navigation` dependency so real Expo Router integration tests can run in Jest.

This continuation created:

- `tests/integration/startupNavigation.test.tsx`: nine regression cases using the actual root, auth, app and tab navigators, Welcome, and Onboarding screens. Unrelated destination screen content is stubbed; the Redux provider supplies an isolated store per test.
- `docs/WELCOME_STARTUP_REPORT.md`: this report.

The existing, uncommitted startup implementation was inspected and retained:

- `src/app/_layout.tsx`
- `src/app/(auth)/_layout.tsx`
- `src/app/+not-found.tsx`
- `src/features/onboarding/WelcomeScreen.tsx`
- `src/features/onboarding/onboardingSlice.ts`
- `tests/integration/uiInteractions.test.tsx`
- `tests/unit/onboarding/onboarding.test.ts`
- Added `src/app/welcome.tsx`; removed the former `src/app/(auth)/welcome.tsx` route to avoid duplicate Welcome routes.

All other pre-existing working changes, including Smart Search / Bug 01 and QA documentation, were left untouched. No authentication API, token storage, country API, collections, theme persistence, media registry, or dependency implementation was changed. No temporary onboarding reset call was found. The existing unused persistence clearing API was retained; startup never calls it.

## Previous and updated flows

| Session | Previous entry policy | Updated primary flow |
| --- | --- | --- |
| First-time, logged out | Welcome in auth group, then onboarding | Welcome -> Onboarding -> Login or Registration |
| Returning, logged out | Login | Welcome -> Login |
| Returning, verified authentication | Discover | Welcome -> Discover, retaining the verified session |
| Existing session, background/resume | Current screen | Current screen; no Welcome reset |
| Tabs and ordinary navigation | Requested screen | Requested screen; no Welcome reset |
| Logout | Login | Login; Welcome stays dismissed |
| Unknown URL at cold startup | Not-found screen could appear | Welcome first |

Existing explicit tour/skip actions remain available. Native authentication restoration is unchanged. Web tokens remain memory-only, so a full browser reload shows Welcome and then Login even if the preceding page session was authenticated.

## State and initialization

`hasDismissedWelcome` and `welcomeExitDestination` are in-memory fields, separate from persistent `hasCompletedOnboarding`. A fresh store starts with Welcome undismissed; a running store retains dismissal across navigation, appearance changes and logout. There is no foreground listener that resets this state.

The original onboarding key remains `terraquest:onboarding:v1:app`, with schema version 1. No onboarding records are reset or deleted. Regression tests assert the literal key and unchanged stored bytes when leaving Welcome.

Root navigation waits for all three readiness conditions: authentication initialization, onboarding hydration and appearance hydration. Until then, the existing loading/recovery UI is shown. Welcome actions update Redux and the protected navigator performs the transition, avoiding a competing imperative navigation call. Both auth and app route groups require Welcome dismissal; app routes additionally require verified authentication. Unknown routes are now also gated until dismissal.

Welcome uses the existing theme hook and existing photographs, typography, branding and responsive styles. The appearance persistence and Light/Dark/System resolution implementations are unchanged.

## Automated verification

All checks passed on the final implementation:

| Command | Result |
| --- | --- |
| `npm test -- --runInBand` | 12 suites, 60 tests passed |
| `npm run test:coverage -- --runInBand` | 12 suites, 60 tests passed |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npx --no-install expo-doctor` | 20/20 checks passed |
| `npx --no-install expo install --check` | Dependencies up to date |
| `git diff --check` | Passed |

On Windows the final commands used `npm.cmd` / `npx.cmd` so PowerShell forwarded the options correctly. Serial execution avoids worker contention observed in the first test attempt. The original 48 tests remain, alongside prior in-progress additions and nine new router regression cases. No tests were removed or skipped.

Final coverage: statements 75.21%, branches 58.84%, functions 81.31%, lines 75.22%. Existing coverage configuration does not instrument `src/app`; those navigators are exercised through integration assertions rather than included in the percentage.

New cases cover both logged-out startup states, verified-session startup, tab/detail navigation, remount with the same store, logout guard behavior, protected deep links, unknown startup URLs, each of the three initialization gates, preserved onboarding storage, and completion to Login and Registration. Existing auth unit tests cover native verification, transient network failures and memory-only web tokens; existing onboarding tests execute the logout service and simulate a fresh store.

The first router test attempt exposed Jest module setup requirements; these were resolved. Initial sandbox network restrictions on Expo diagnostics were resolved by rerunning the read-only commands with approved network access. No dependencies were installed.

## Required browser retesting (pending)

Use a separate fresh browser profile for new-user checks; do not erase existing onboarding data.

- Fresh profile: Welcome -> all onboarding steps -> Login; repeat separately for Registration.
- Existing completed profile: reload -> Welcome -> Login; confirm onboarding remains completed.
- Login, switch all tabs, open country details, use Back, and return from another browser tab: Welcome must not reopen.
- Logout: Login immediately. Direct protected URLs must not expose protected content.
- Cold-open protected and invalid URLs: Welcome first; continue to the allowed destination.
- Test Light, Dark and System at mobile and desktop widths; check photographs, typography, button layout, theme transitions and absence of navigation flicker.
- Full reload while signed in must follow the existing web security policy: Welcome -> Login, without persistent browser tokens.

## Required physical Android retesting (pending)

- New install or separate test app data: complete both onboarding exit paths.
- Returning logged-out cold launch: Welcome -> Login.
- Login, terminate the app process, reopen with valid saved tokens: Welcome -> Discover without another login.
- From Search and country details, background and foreground without killing the process: preserve the exact screen and state.
- Switch tabs, navigate Back, and press Android Back after Welcome dismissal: Welcome must not return.
- Logout -> Login; subsequent cold launch -> Welcome -> Login.
- Repeat startup and resume in Light, Dark and System, including changing the OS appearance while backgrounded.
- Check expired tokens and offline startup: retain the existing verification/retry behavior and do not expose protected content while verification is unresolved.

## Limitations and completion boundary

Interactive browser and physical Android checks were not performed in this continuation. Jest remount/navigation tests do not establish real OS lifecycle behavior or visual smoothness. Native SecureStore is mocked in automated tests; physical restoration still needs verification. Offline verification can intentionally hold the existing recovery screen before Welcome until the user retries or continues to sign in. If Android kills the process while backgrounded, reopening is a new application session and should show Welcome.

The branch was not switched. No commit, push, merge, dependency installation, or unrelated refactoring was performed.

References consulted: [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), [Expo documentation index](https://docs.expo.dev/llms.txt), and [protected routes](https://docs.expo.dev/router/advanced/protected/).
