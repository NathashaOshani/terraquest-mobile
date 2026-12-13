import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Provider } from 'react-redux';

import { selectAppearancePreference } from '@/features/appearance/appearanceSlice';
import { selectHasDismissedWelcome } from '@/features/onboarding/onboardingSlice';
import { WelcomeScreen } from '@/features/onboarding/WelcomeScreen';
import { createAppStore } from '@/store/store';

it('opens existing appearance controls without leaving Welcome', async () => {
  const store = createAppStore();
  await render(<Provider store={store}><WelcomeScreen /></Provider>);
  await fireEvent.press(screen.getByRole('button', { name: 'Open appearance settings' }));
  await fireEvent.press(screen.getByRole('radio', { name: /Dark appearance/ }));
  expect(selectAppearancePreference(store.getState())).toBe('dark');
  await fireEvent.press(screen.getByRole('radio', { name: /Light appearance/ }));
  expect(selectAppearancePreference(store.getState())).toBe('light');
  await fireEvent.press(screen.getByRole('radio', { name: /System appearance/ }));
  expect(selectAppearancePreference(store.getState())).toBe('system');
  await fireEvent.press(screen.getByRole('button', { name: 'Close appearance settings' }));
  expect(screen.queryByRole('radiogroup')).toBeNull();
  expect(selectHasDismissedWelcome(store.getState())).toBe(false);
});

it('provides photo authorship, source, license and modification disclosure without leaving Welcome', async () => {
  const store = createAppStore();
  await render(<Provider store={store}><WelcomeScreen /></Provider>);
  expect(screen.getAllByText('Discover beyond borders.')).toHaveLength(1);
  await fireEvent.press(screen.getByRole('button', { name: 'Photo credits: OlhaSolodenko, CC BY-SA 4.0' }));
  expect(screen.getByText('Photograph by OlhaSolodenko')).toBeTruthy();
  expect(screen.getByText('Original photograph on Wikimedia Commons').props.href).toBe(
    'https://commons.wikimedia.org/wiki/File:Riffelsee_with_Matterhorn_behind.jpg',
  );
  expect(screen.getByText('CC BY-SA 4.0').props.href).toBe('https://creativecommons.org/licenses/by-sa/4.0');
  expect(screen.getByText(/cropped to fit your screen, with a gradient overlay/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Close photo credits' }));
  expect(selectHasDismissedWelcome(store.getState())).toBe(false);
});
