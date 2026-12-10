import { useWindowDimensions } from 'react-native';

import { breakpoints, spacing } from '@/theme/tokens';

export interface ResponsiveLayout {
  width: number;
  height: number;
  isSmallMobile: boolean;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  horizontalPadding: number;
  maxContentWidth: number;
  columns: number;
}

export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();

  const isSmallMobile = width <= breakpoints.smallMobileMax;
  const isMobile = width <= breakpoints.mobileMax;
  const isTablet = width > breakpoints.mobileMax && width <= breakpoints.tabletMax;
  const isDesktop = width >= breakpoints.desktopMin;

  let horizontalPadding: number = spacing.md;
  if (isSmallMobile) {
    horizontalPadding = spacing.sm;
  } else if (isTablet) {
    horizontalPadding = spacing.xl;
  } else if (isDesktop) {
    horizontalPadding = spacing.xxl;
  }

  const columns = isDesktop ? 3 : isTablet ? 2 : 1;

  return {
    width,
    height,
    isSmallMobile,
    isMobile,
    isTablet,
    isDesktop,
    horizontalPadding,
    maxContentWidth: breakpoints.maxContentWidth,
    columns,
  };
}
