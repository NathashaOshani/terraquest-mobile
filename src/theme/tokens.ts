import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const brandPalette = {
  primary: '#103F38',
  primaryDark: '#0B2E29',
  accent: '#69C6A0',
  secondaryAccent: '#D9AF70',
  lightBackground: '#F5F7F2',
  lightSurface: '#FFFFFF',
  lightTextPrimary: '#142D2A',
} as const;

export interface SemanticColors {
  background: string;
  surface: string;
  surfaceSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  primarySoft: string;
  onPrimary: string;
  accent: string;
  accentText: string;
  secondaryAccent: string;
  border: string;
  borderStrong: string;
  borderFocus: string;
  success: string;
  successSurface: string;
  warning: string;
  warningSurface: string;
  error: string;
  errorSurface: string;
  disabledBackground: string;
  disabledBorder: string;
  disabledText: string;
}

export const lightColors: SemanticColors = {
  background: brandPalette.lightBackground,
  surface: brandPalette.lightSurface,
  surfaceSubtle: '#EDF2EC',
  textPrimary: brandPalette.lightTextPrimary,
  textSecondary: '#445E5A',
  textMuted: '#5D736F',
  primary: brandPalette.primary,
  primaryPressed: brandPalette.primaryDark,
  primarySoft: '#E4F1EC',
  onPrimary: '#FFFFFF',
  accent: brandPalette.accent,
  // High-contrast accessible green for text on light surfaces (avoid mint text on white)
  accentText: '#1E6B52',
  secondaryAccent: brandPalette.secondaryAccent,
  border: '#D6E0DC',
  borderStrong: '#B5C5BF',
  borderFocus: brandPalette.primary,
  success: '#1B6E4B',
  successSurface: '#E6F4EE',
  warning: '#8F5B00',
  warningSurface: '#FCF4E4',
  error: '#B42318',
  errorSurface: '#FDECEC',
  disabledBackground: '#E3E9E6',
  disabledBorder: '#CFD8D4',
  disabledText: '#788B87',
};

export const darkColors: SemanticColors = {
  background: '#101B19',
  surface: '#182A26',
  surfaceSubtle: '#203630',
  textPrimary: '#EFF8F2',
  textSecondary: '#ABC4B8',
  textMuted: '#89A499',
  primary: brandPalette.accent,
  primaryPressed: '#55B38D',
  primarySoft: '#1D3A33',
  onPrimary: '#0B231F',
  accent: brandPalette.accent,
  accentText: brandPalette.accent,
  secondaryAccent: brandPalette.secondaryAccent,
  border: '#27423B',
  borderStrong: '#385B52',
  borderFocus: brandPalette.accent,
  success: '#5FD1A1',
  successSurface: '#143328',
  warning: '#E6BE7E',
  warningSurface: '#332714',
  error: '#F97066',
  errorSurface: '#381817',
  disabledBackground: '#1C2E2A',
  disabledBorder: '#2A413B',
  disabledText: '#6F8880',
};

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export type SpacingToken = keyof typeof spacing;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export type RadiusToken = keyof typeof radius;

export const iconSizes = {
  xs: 14,
  sm: 18,
  md: 20,
  lg: 24,
  xl: 32,
} as const;

export type IconSizeToken = keyof typeof iconSizes;

export const touchTargets = {
  min: 48,
} as const;

export const breakpoints = {
  smallMobileMax: 359,
  mobileMax: 767,
  tabletMax: 1023,
  desktopMin: 1024,
  maxContentWidth: 960,
} as const;

const systemFontFamily = Platform.select({
  ios: 'System',
  android: 'Roboto',
  default: 'System',
});

export type TypographyVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'body'
  | 'bodyStrong'
  | 'caption'
  | 'label'
  | 'overline';

export const typography: Record<TypographyVariant, TextStyle> = {
  display: {
    fontFamily: systemFontFamily,
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  h1: {
    fontFamily: systemFontFamily,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  h2: {
    fontFamily: systemFontFamily,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily: systemFontFamily,
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  body: {
    fontFamily: systemFontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyStrong: {
    fontFamily: systemFontFamily,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  caption: {
    fontFamily: systemFontFamily,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  label: {
    fontFamily: systemFontFamily,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  overline: {
    fontFamily: systemFontFamily,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
};

export type ElevationLevel = 'none' | 'sm' | 'md';

export const elevation: Record<ElevationLevel, ViewStyle> = {
  none: {},
  sm: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#103F38',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 6,
    },
    android: {
      elevation: 2,
    },
    default: {
      boxShadow: '0px 2px 8px rgba(16, 63, 56, 0.06)',
    },
  }),
  md: Platform.select<ViewStyle>({
    ios: {
      shadowColor: '#103F38',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.1,
      shadowRadius: 14,
    },
    android: {
      elevation: 4,
    },
    default: {
      boxShadow: '0px 6px 18px rgba(16, 63, 56, 0.09)',
    },
  }),
};
