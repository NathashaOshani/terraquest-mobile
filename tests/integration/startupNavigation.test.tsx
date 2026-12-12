import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { router } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { Provider as MockProvider } from 'react-redux';

import RootLayout from '@/app/_layout';
import AuthLayout from '@/app/(auth)/_layout';
import AppLayout from '@/app/(app)/_layout';
import TabsLayout from '@/app/(app)/(tabs)/_layout';
import * as authSessionManager from '@/features/auth/authSessionManager';
import WelcomeRoute from '@/app/welcome';
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen';
import { hydrateAppearance } from '@/features/appearance/appearanceSlice';
import { clearSession, setSession } from '@/features/auth/authSlice';
import { dismissWelcome, hydrateOnboarding, resetWelcomeState, selectHasCompletedOnboarding, selectHasDismissedWelcome } from '@/features/onboarding/onboardingSlice';
import { getOnboardingStorageKey } from '@/services/storage/onboardingPersistence';
import { createAppStore } from '@/store/store';

let mockStore: ReturnType<typeof createAppStore>;

jest.mock('@/store/StoreProvider', () => ({
  StoreProvider: ({ children }: { children: React.ReactNode }) => (
    <MockProvider store={mockStore}>{children}</MockProvider>
  ),
}));

const routes = {
  _layout: RootLayout,
  welcome: WelcomeRoute,
  '(auth)/_layout': AuthLayout,
  '(auth)/login': () => <Text>Login screen</Text>,
  '(auth)/register': () => <Text>Registration screen</Text>,
  '(auth)/onboarding': OnboardingScreen,
  '(app)/_layout': AppLayout,
  '(app)/(tabs)/_layout': TabsLayout,
  '(app)/(tabs)/search': () => <Text>Search screen</Text>,
  '(app)/(tabs)/favourites': () => <Text>Favourites screen</Text>,
  '(app)/(tabs)/profile': () => <Text>Profile screen</Text>,
  '(app)/(tabs)/index': () => <Text>Discover screen</Text>,
  '(app)/country/[id]': () => <Text>Protected country screen</Text>,
  '+not-found': () => <Text>Missing screen</Text>,
};

beforeEach(() => {
  mockStore = createAppStore();
  mockStore.dispatch(clearSession());
  mockStore.dispatch(hydrateAppearance({ preference: 'system' }));
});

it.each([false, true])('starts logged-out sessions at Welcome (onboarding completed: %s)', async (completed) => {
  const saved = JSON.stringify({ version: 1, completed, completedAt: null });
  await AsyncStorage.setItem('terraquest:onboarding:v1:app', saved);
  expect(getOnboardingStorageKey()).toBe('terraquest:onboarding:v1:app');
  await renderRouter(routes, { initialUrl: '/country/JPN' });
  await waitFor(() => expect(screen).toHavePathname('/welcome'));
  expect(screen.queryByText('Protected country screen')).toBeNull();
  await fireEvent.press(screen.getByRole('button', {
    name: completed ? 'Sign in to TerraQuest' : 'Get started with TerraQuest onboarding',
  }));
  await waitFor(() => expect(screen).toHavePathname(completed ? '/login' : '/onboarding'));
  expect(await AsyncStorage.getItem(getOnboardingStorageKey())).toBe(saved);
  await act(async () => router.push('/country/JPN'));
  await waitFor(() => expect(screen).toHavePathname('/login'));
  expect(screen.queryByText('Protected country screen')).toBeNull();
  expect(selectHasDismissedWelcome(mockStore.getState())).toBe(true);
});

it('keeps a verified session through Welcome, navigation and remount, then sends logout to Welcome', async () => {
  mockStore.dispatch(hydrateOnboarding({ completed: true }));
  mockStore.dispatch(setSession({ id: 1, username: 'emily', email: 'emily@example.test', firstName: 'Emily', lastName: 'Johnson' }));
  const rendered = await renderRouter(routes, { initialUrl: '/' });
  await waitFor(() => expect(screen).toHavePathname('/welcome'));
  await fireEvent.press(screen.getByRole('button', { name: 'Continue to Discover Home as Emily' }));
  await waitFor(() => expect(screen).toHavePathname('/'));
  await act(async () => router.navigate('/search'));
  await waitFor(() => expect(screen).toHavePathname('/search'));
  expect(selectHasDismissedWelcome(mockStore.getState())).toBe(true);
  await act(async () => router.push('/country/JPN'));
  await waitFor(() => expect(screen).toHavePathname('/country/JPN'));
  await rendered.unmount();
  await renderRouter(routes, { initialUrl: '/country/JPN' });
  expect(screen).toHavePathname('/country/JPN');
  expect(selectHasDismissedWelcome(mockStore.getState())).toBe(true);
  await act(async () => {
    mockStore.dispatch(clearSession());
    mockStore.dispatch(resetWelcomeState());
  });
  await waitFor(() => expect(screen).toHavePathname('/welcome'));
  expect(screen.queryByText('Protected country screen')).toBeNull();
});

it('routes unknown startup URLs through Welcome', async () => {
  mockStore.dispatch(hydrateOnboarding({ completed: true }));
  await renderRouter(routes, { initialUrl: '/does-not-exist' });
  await waitFor(() => expect(screen).toHavePathname('/welcome'));
});


it.each(['onboarding', 'appearance'] as const)('waits for %s storage before mounting any route', async (domain) => {
  mockStore = createAppStore();
  mockStore.dispatch(clearSession());
  let release!: (value: string | null) => void;
  const originalRead = jest.mocked(AsyncStorage.getItem).getMockImplementation()!;
  jest.mocked(AsyncStorage.getItem).mockImplementation((key) =>
    key === `terraquest:${domain}:v1:app`
      ? new Promise((resolve) => { release = resolve; })
      : originalRead(key),
  );
  try {
    await renderRouter(routes, { initialUrl: '/country/JPN' });
    expect(screen.getByText('Preparing your TerraQuest session...')).toBeTruthy();
    expect(screen.queryByText('Protected country screen')).toBeNull();
    expect(screen.queryByText('Discover beyond borders.')).toBeNull();
    await act(async () => release(null));
    await waitFor(() => expect(screen).toHavePathname('/welcome'));
  } finally {
    jest.mocked(AsyncStorage.getItem).mockImplementation(originalRead);
  }
});



it('waits for authentication verification before presenting Welcome or protected screens', async () => {
  mockStore = createAppStore();
  mockStore.dispatch(hydrateOnboarding({ completed: true }));
  mockStore.dispatch(hydrateAppearance({ preference: 'dark' }));
  let release!: () => void;
  const bootstrap = jest.spyOn(authSessionManager, 'bootstrapSession').mockImplementation(
    (dispatch) => new Promise((resolve) => {
      release = () => {
        dispatch(clearSession());
        resolve({ outcome: 'unauthenticated' });
      };
    }),
  );
  try {
    await renderRouter(routes, { initialUrl: '/country/JPN' });
    expect(screen.getByText('Preparing your TerraQuest session...')).toBeTruthy();
    expect(screen.queryByText('Protected country screen')).toBeNull();
    expect(screen.queryByText('Discover beyond borders.')).toBeNull();
    await act(async () => release());
    await waitFor(() => expect(screen).toHavePathname('/welcome'));
  } finally {
    bootstrap.mockRestore();
  }
});

it.each([
  ['Complete onboarding and sign in', '/login'],
  ['Complete onboarding and create an account', '/register'],
])('completes the new-user tour via %s', async (button, destination) => {
  await renderRouter(routes, { initialUrl: '/' });
  await waitFor(() => expect(screen).toHavePathname('/welcome'));
  await fireEvent.press(screen.getByRole('button', { name: 'Get started with TerraQuest onboarding' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continue to onboarding step 2' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Continue to onboarding step 3' }));
  await fireEvent.press(screen.getByRole('button', { name: button }));
  await waitFor(() => expect(screen).toHavePathname(destination));
  expect(JSON.parse((await AsyncStorage.getItem(getOnboardingStorageKey()))!).completed).toBe(true);
  expect(selectHasDismissedWelcome(mockStore.getState())).toBe(true);
});

describe('Back navigation regression', () => {
  it('Login screen back navigation restores Welcome state', async () => {
    mockStore = createAppStore();
    mockStore.dispatch(hydrateOnboarding({ completed: true }));
    mockStore.dispatch(hydrateAppearance({ preference: 'system' }));
    mockStore.dispatch(dismissWelcome('/(auth)/login'));

    await renderRouter(routes, { initialUrl: '/(auth)/login' });
    await waitFor(() => expect(screen).toHavePathname('/login'));

    // Simulate back navigation by dispatching resetWelcomeState and navigating
    await act(async () => {
      mockStore.dispatch(resetWelcomeState());
      router.replace('/welcome');
    });
    await waitFor(() => expect(screen).toHavePathname('/welcome'));
    // Welcome state restored, onboarding completion preserved
    expect(selectHasDismissedWelcome(mockStore.getState())).toBe(false);
    expect(selectHasCompletedOnboarding(mockStore.getState())).toBe(true);
  });

  it('Onboarding first step back navigation resets dismissal state', async () => {
    mockStore = createAppStore();
    mockStore.dispatch(hydrateOnboarding({ completed: false }));
    mockStore.dispatch(hydrateAppearance({ preference: 'system' }));
    mockStore.dispatch(dismissWelcome('/(auth)/onboarding'));

    await renderRouter(routes, { initialUrl: '/(auth)/onboarding' });
    await waitFor(() => expect(screen).toHavePathname('/onboarding'));

    // Simulate back navigation to Welcome
    await act(async () => {
      mockStore.dispatch(resetWelcomeState());
      router.replace('/welcome');
    });
    await waitFor(() => expect(screen).toHavePathname('/welcome'));
    expect(selectHasDismissedWelcome(mockStore.getState())).toBe(false);
  });
});
