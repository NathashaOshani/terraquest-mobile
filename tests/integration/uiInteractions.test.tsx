import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Provider } from 'react-redux';

import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { AppearanceSettingsCard } from '@/features/appearance/AppearanceSettingsCard';
import { selectAppearancePreference } from '@/features/appearance/appearanceSlice';
import { setSession } from '@/features/auth/authSlice';
import { FavouriteButton } from '@/features/favourites/FavouriteButton';
import { hydrateFavourites, selectFavouriteIds } from '@/features/favourites/favouritesSlice';
import { DestinationImage } from '@/features/media/DestinationImage';
import { getDestinationHeroPhoto } from '@/features/media/destinationMediaHelpers';
import {
  hydrateOnboarding,
  selectHasDismissedWelcome,
  selectWelcomeExitDestination,
} from '@/features/onboarding/onboardingSlice';
import { WelcomeScreen } from '@/features/onboarding/WelcomeScreen';
import { createAppStore } from '@/store/store';
import { COUNTRIES_FIXTURE } from '../fixtures/countriesFixture';

describe('Critical UI Component Interactions', () => {
  it('FavouriteButton toggles Redux favourite state and communicates accessible selected state', async () => {
    const store = createAppStore();
    store.dispatch(
      setSession({
        id: 1,
        username: 'u1',
        email: 'u1@example.test',
        firstName: 'A',
        lastName: 'B',
      }),
    );
    store.dispatch(hydrateFavourites({ ids: [], scope: 'user-1' }));

    await render(
      <Provider store={store}>
        <FavouriteButton countryCode="JPN" countryName="Japan" variant="button" />
      </Provider>,
    );

    const saveBtn = screen.getByRole('button', { name: 'Save Japan to favourites' });
    expect(saveBtn.props.accessibilityState.selected).toBe(false);

    await fireEvent.press(saveBtn);
    expect(selectFavouriteIds(store.getState())).toEqual(['JPN']);

    const removeBtn = screen.getByRole('button', { name: 'Remove Japan from favourites' });
    expect(removeBtn.props.accessibilityState.selected).toBe(true);
  });

  it('AppearanceSettingsCard updates Redux appearance preference when Dark or Light is selected', async () => {
    const store = createAppStore();

    await render(
      <Provider store={store}>
        <AppearanceSettingsCard />
      </Provider>,
    );

    const darkOption = screen.getByRole('radio', { name: /Dark appearance/i });
    await fireEvent.press(darkOption);
    expect(selectAppearancePreference(store.getState())).toBe('dark');

    const lightOption = screen.getByRole('radio', { name: /Light appearance/i });
    await fireEvent.press(lightOption);
    expect(selectAppearancePreference(store.getState())).toBe('light');
  });

  it('DestinationImage falls back to CountryFlagImage when destination photo fails to load', async () => {
    const store = createAppStore();
    const japan = COUNTRIES_FIXTURE.find((c) => c.code === 'JPN')!;
    const photo = getDestinationHeroPhoto('JPN');

    await render(
      <Provider store={store}>
        <DestinationImage
          photo={photo}
          fallbackFlag={japan.flag}
          fallbackCode={japan.code}
          height={152}
        />
      </Provider>,
    );

    // Trigger image load failure on the destination photo
    const img = screen.getByTestId('expo-image');
    await fireEvent(img, 'error');

    // Fallback CountryFlagImage should now be rendered with the country's flag alt text
    const fallbackImg = screen.getByLabelText('Flag of Japan');
    expect(fallbackImg).toBeTruthy();
  });

  it('ErrorState invokes Retry callback and EmptyState invokes Reset action callback', async () => {
    const store = createAppStore();
    const onRetry = jest.fn();
    const onReset = jest.fn();

    await render(
      <Provider store={store}>
        <>
          <ErrorState
            title="Unable to load countries"
            message="Network error"
            retryLabel="Try again"
            onRetry={onRetry}
          />
          <EmptyState
            icon="search"
            title="No destinations found."
            description="Try another query."
            actionLabel="Reset all filters"
            onAction={onReset}
          />
        </>
      </Provider>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole('button', { name: 'Reset all filters' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it('WelcomeScreen adapts actions for new, returning logged-out, and returning authenticated sessions', async () => {
    // 1. First-time user sees Get started -> Onboarding
    const firstTimeStore = createAppStore();
    firstTimeStore.dispatch(hydrateOnboarding({ completed: false }));
    await render(
      <Provider store={firstTimeStore}>
        <WelcomeScreen />
      </Provider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Get started with TerraQuest onboarding' }));
    expect(selectHasDismissedWelcome(firstTimeStore.getState())).toBe(true);
    expect(selectWelcomeExitDestination(firstTimeStore.getState())).toBe('/(auth)/onboarding');

    // 2. Returning logged-out user sees Sign in -> Login
    const returningLoggedOutStore = createAppStore();
    returningLoggedOutStore.dispatch(hydrateOnboarding({ completed: true }));
    await render(
      <Provider store={returningLoggedOutStore}>
        <WelcomeScreen />
      </Provider>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in to TerraQuest' }));
    expect(selectHasDismissedWelcome(returningLoggedOutStore.getState())).toBe(true);
    expect(selectWelcomeExitDestination(returningLoggedOutStore.getState())).toBe('/(auth)/login');

    // 3. Returning authenticated user sees Continue to Discover -> Discover without re-login
    const authedStore = createAppStore();
    authedStore.dispatch(hydrateOnboarding({ completed: true }));
    authedStore.dispatch(
      setSession({
        id: 1,
        username: 'emilys',
        email: 'emily@example.test',
        firstName: 'Emily',
        lastName: 'Johnson',
      }),
    );
    await render(
      <Provider store={authedStore}>
        <WelcomeScreen />
      </Provider>,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Continue to Discover Home as Emily' }),
    );
    expect(selectHasDismissedWelcome(authedStore.getState())).toBe(true);
    expect(selectWelcomeExitDestination(authedStore.getState())).toBe('/(app)/(tabs)');
  });
});
