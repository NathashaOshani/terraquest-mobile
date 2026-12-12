import { setAppearancePreference } from '@/features/appearance/appearanceSlice';
import { logoutSession, type AuthSessionDependencies } from '@/features/auth/authSessionManager';
import { setSession } from '@/features/auth/authSlice';
import {
  completeOnboardingPreference,
  dismissWelcome,
  hydrateOnboardingPreference,
  resolvePostWelcomeRoute,
  selectHasCompletedOnboarding,
  selectHasDismissedWelcome,
  selectIsOnboardingHydrated,
  selectWelcomeExitDestination,
} from '@/features/onboarding/onboardingSlice';
import {
  createOnboardingPersistence,
  getOnboardingStorageKey,
} from '@/services/storage/onboardingPersistence';
import { createAppStore } from '@/store/store';
import { createInMemoryKeyValueStore, createMockTokenStorage } from '../../mocks/inMemoryKeyValueStore';

describe('Onboarding preference, session Welcome & startup flows', () => {
  it('handles missing, valid, invalid persisted data, and simulated restart cleanly', async () => {
    const kv = createInMemoryKeyValueStore();
    const persistence = createOnboardingPersistence(kv.store);

    expect(await persistence.loadOnboardingCompleted()).toEqual({ ok: true, data: false });

    await persistence.saveOnboardingCompleted(true);
    expect(await persistence.loadOnboardingCompleted()).toEqual({ ok: true, data: true });

    kv.data.set(getOnboardingStorageKey(), JSON.stringify({ version: 1, completed: 'yes' }));
    const invalidRes = await persistence.loadOnboardingCompleted();
    expect(invalidRes.ok).toBe(false);

    kv.failNextRead('Disk error');
    expect((await persistence.loadOnboardingCompleted()).ok).toBe(false);
  });

  it('keeps persistent onboarding completion separate from session-only Welcome dismissal across restarts', async () => {
    const firstStore = createAppStore();
    expect(selectIsOnboardingHydrated(firstStore.getState())).toBe(false);
    expect(selectHasDismissedWelcome(firstStore.getState())).toBe(false);

    await hydrateOnboardingPreference(firstStore.dispatch);
    expect(selectIsOnboardingHydrated(firstStore.getState())).toBe(true);
    expect(selectHasCompletedOnboarding(firstStore.getState())).toBe(false);
    expect(selectHasDismissedWelcome(firstStore.getState())).toBe(false);

    await completeOnboardingPreference(firstStore.dispatch);
    firstStore.dispatch(dismissWelcome('/(auth)/login'));
    expect(selectHasCompletedOnboarding(firstStore.getState())).toBe(true);
    expect(selectHasDismissedWelcome(firstStore.getState())).toBe(true);

    // Simulated new app launch creates a fresh store: Welcome shows again while onboarding stays completed
    const secondStore = createAppStore();
    await hydrateOnboardingPreference(secondStore.dispatch);
    expect(selectHasCompletedOnboarding(secondStore.getState())).toBe(true);
    expect(selectHasDismissedWelcome(secondStore.getState())).toBe(false);
  });

  it('resolves startup routes safely for first-time, returning logged-out, and returning authenticated users', () => {
    // 1. First-time user: Welcome -> Onboarding
    expect(
      resolvePostWelcomeRoute({
        isAuthenticated: false,
        hasCompletedOnboarding: false,
        requestedDestination: null,
      }),
    ).toBe('/(auth)/onboarding');

    // 2. Returning logged-out user: Welcome -> Login
    expect(
      resolvePostWelcomeRoute({
        isAuthenticated: false,
        hasCompletedOnboarding: true,
        requestedDestination: null,
      }),
    ).toBe('/(auth)/login');

    // 3. Returning authenticated user: Welcome -> Discover Home directly without re-login
    expect(
      resolvePostWelcomeRoute({
        isAuthenticated: true,
        hasCompletedOnboarding: true,
        requestedDestination: null,
      }),
    ).toBe('/(app)/(tabs)');

    // 4. Security: unauthenticated session can NEVER resolve to protected (app) tabs
    expect(
      resolvePostWelcomeRoute({
        isAuthenticated: false,
        hasCompletedOnboarding: true,
        requestedDestination: '/(app)/(tabs)',
      }),
    ).toBe('/(auth)/login');
    expect(
      resolvePostWelcomeRoute({
        isAuthenticated: false,
        hasCompletedOnboarding: false,
        requestedDestination: '/(app)/(tabs)',
      }),
    ).toBe('/(auth)/onboarding');
  });

  it('does not reopen Welcome during in-session state transitions; logout resets Welcome state while preserving onboarding completion', async () => {
    const store = createAppStore();
    await completeOnboardingPreference(store.dispatch);
    store.dispatch(
      setSession({
        id: 1,
        username: 'emilys',
        email: 'emily@example.test',
        firstName: 'Emily',
        lastName: 'Johnson',
      }),
    );
    store.dispatch(dismissWelcome('/(app)/(tabs)'));

    expect(selectHasDismissedWelcome(store.getState())).toBe(true);
    expect(selectWelcomeExitDestination(store.getState())).toBe('/(app)/(tabs)');

    // Ordinary in-session changes (e.g., appearance toggle) preserve dismissed Welcome state
    store.dispatch(setAppearancePreference('dark'));
    expect(selectHasDismissedWelcome(store.getState())).toBe(true);

    // Logout clears session and resets Welcome dismissal state while preserving persistent onboarding
    const tokenMock = createMockTokenStorage({ accessToken: 'tok-1' });
    const deps: AuthSessionDependencies = {
      storage: tokenMock.adapter,
      login: jest.fn(),
      getCurrentUser: jest.fn(),
      refreshTokens: jest.fn(),
    };
    await logoutSession(store.dispatch, deps);

    expect(selectHasDismissedWelcome(store.getState())).toBe(false);
    expect(selectHasCompletedOnboarding(store.getState())).toBe(true);
  });
});
