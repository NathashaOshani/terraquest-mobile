import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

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

const SSR_DEFAULT_LAYOUT: ResponsiveLayout = {
  width: 0,
  height: 0,
  isSmallMobile: false,
  isMobile: true,
  isTablet: false,
  isDesktop: false,
  horizontalPadding: spacing.md,
  maxContentWidth: breakpoints.maxContentWidth,
  columns: 1,
};

const noopSubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => Platform.OS !== 'web';

export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();
  // On Web SSR, useWindowDimensions returns 0x0 on the server but live window
  // dimensions in the browser. useSyncExternalStore's server snapshot ensures
  // server HTML and initial client hydration produce identical attributes
  // before switching to live window dimensions immediately after hydration.
  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (!isHydrated) {
    return SSR_DEFAULT_LAYOUT;
  }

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
