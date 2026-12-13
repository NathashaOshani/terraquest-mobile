import {
  brandPalette,
  breakpoints,
  darkColors,
  elevation,
  iconSizes,
  lightColors,
  radius,
  spacing,
  touchTargets,
  typography,
  type SemanticColors,
} from '@/theme/tokens';

export type ThemeMode = 'light' | 'dark';

export interface AppTheme {
  mode: ThemeMode;
  brand: typeof brandPalette;
  colors: SemanticColors;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  elevation: typeof elevation;
  iconSizes: typeof iconSizes;
  touchTargets: typeof touchTargets;
  breakpoints: typeof breakpoints;
}

export const lightTheme: AppTheme = {
  mode: 'light',
  brand: brandPalette,
  colors: lightColors,
  spacing,
  radius,
  typography,
  elevation,
  iconSizes,
  touchTargets,
  breakpoints,
};

export const darkTheme: AppTheme = {
  mode: 'dark',
  brand: brandPalette,
  colors: darkColors,
  spacing,
  radius,
  typography,
  elevation,
  iconSizes,
  touchTargets,
  breakpoints,
};

export function getTheme(mode: ThemeMode = 'light'): AppTheme {
  return mode === 'dark' ? darkTheme : lightTheme;
}
