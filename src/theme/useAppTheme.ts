import { useSyncExternalStore } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { selectAppearancePreference } from '@/features/appearance/appearanceSlice';
import { useAppSelector } from '@/store/hooks';
import { resolveAppearance, type ResolvedAppearance } from '@/theme/appearanceTypes';
import { getTheme, lightTheme, type AppTheme } from '@/theme/theme';

const emptySubscribe = () => () => {};
const getClientHydratedSnapshot = () => true;
const getServerHydratedSnapshot = () => Platform.OS !== 'web';

/**
 * Returns the resolved `'light' | 'dark'` appearance derived from Redux
 * `appearance.preference` and the platform's system colour scheme.
 *
 * Uses `useSyncExternalStore` so Expo Web SSR and the initial client hydration
 * pass both deterministically render `'light'` before applying the browser's
 * system scheme or hydrated AsyncStorage preference, preventing React hydration
 * mismatch warnings.
 */
export function useResolvedAppearance(): ResolvedAppearance {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientHydratedSnapshot,
    getServerHydratedSnapshot,
  );
  const preference = useAppSelector(selectAppearancePreference);
  const systemColorScheme = useColorScheme();

  if (!isHydrated) {
    return 'light';
  }

  return resolveAppearance(preference, systemColorScheme);
}

/**
 * Returns the active TerraQuest design system theme (`lightTheme` or `darkTheme`).
 * Updates immediately whenever the user changes appearance preference or when
 * the platform system colour scheme changes in System mode.
 */
export function useAppTheme(): AppTheme {
  const resolved = useResolvedAppearance();
  return resolved === 'dark' ? getTheme('dark') : lightTheme;
}
