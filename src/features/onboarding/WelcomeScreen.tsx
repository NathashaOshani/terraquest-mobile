import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { completeOnboardingPreference } from '@/features/onboarding/onboardingSlice';
import { TravelEditorialArtwork } from '@/features/onboarding/TravelEditorialArtwork';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function WelcomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;
  const [isContinuing, setIsContinuing] = useState(false);

  const handleGetStarted = useCallback(() => {
    router.push('/(auth)/onboarding');
  }, [router]);

  const handleSignIn = useCallback(async () => {
    if (isContinuing) {
      return;
    }
    setIsContinuing(true);
    try {
      await completeOnboardingPreference(dispatch);
      router.replace('/(auth)/login');
    } finally {
      setIsContinuing(false);
    }
  }, [dispatch, isContinuing, router]);

  return (
    <ScreenContainer scrollable contentStyle={styles.scrollContent}>
      <View
        style={[
          styles.layout,
          isWide ? styles.layoutWide : styles.layoutCompact,
          { gap: isWide ? theme.spacing.xl : theme.spacing.lg },
        ]}
      >
        <View style={isWide ? styles.visualColumn : styles.fullWidth}>
          <TravelEditorialArtwork variant="welcome" compact={isSmallMobile} />
        </View>

        <View style={isWide ? styles.contentColumn : styles.fullWidth}>
          <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="sm">
            <View style={{ gap: theme.spacing.lg }}>
              <View style={{ gap: theme.spacing.sm }}>
                <View style={[styles.brandRow, { gap: theme.spacing.xs }]}>
                  <View
                    style={[
                      styles.brandBadge,
                      {
                        backgroundColor: theme.brand.primary,
                        borderRadius: theme.radius.md,
                      },
                    ]}
                  >
                    <AppIcon name="compass" size="sm" color={theme.brand.accent} />
                  </View>
                  <View style={styles.flexShrink}>
                    <AppText variant="h3">TerraQuest</AppText>
                    <AppText variant="caption" tone="accent">
                      Discover beyond borders.
                    </AppText>
                  </View>
                </View>

                <AppText variant={isSmallMobile ? 'h1' : 'display'}>
                  The world is yours to discover.
                </AppText>

                <AppText variant="body" tone="secondary">
                  Explore extraordinary destinations, discover new cultures and save the places you
                  love.
                </AppText>
              </View>

              <View style={{ gap: theme.spacing.xs }}>
                <View style={[styles.highlightRow, { gap: theme.spacing.xs }]}>
                  <AppIcon name="globe" size="sm" color={theme.colors.accentText} />
                  <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
                    Browse verified country profiles, flags, capitals and geography.
                  </AppText>
                </View>
                <View style={[styles.highlightRow, { gap: theme.spacing.xs }]}>
                  <AppIcon name="search" size="sm" color={theme.colors.accentText} />
                  <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
                    Find places fast with typo-tolerant Smart Search and region filters.
                  </AppText>
                </View>
                <View style={[styles.highlightRow, { gap: theme.spacing.xs }]}>
                  <AppIcon name="heart" size="sm" color={theme.colors.accentText} />
                  <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
                    Build a personal saved collection synced to your account.
                  </AppText>
                </View>
              </View>

              <View style={{ gap: theme.spacing.sm }}>
                <AppButton
                  label="Get started"
                  variant="primary"
                  trailingIcon="arrow-right"
                  fullWidth
                  accessibilityLabel="Get started with TerraQuest onboarding"
                  onPress={handleGetStarted}
                />
                <AppButton
                  label={isContinuing ? 'Opening Sign in...' : 'Sign in'}
                  variant="secondary"
                  leadingIcon="log-in"
                  fullWidth
                  loading={isContinuing}
                  disabled={isContinuing}
                  accessibilityLabel="Sign in to an existing TerraQuest account"
                  onPress={() => void handleSignIn()}
                />
              </View>
            </View>
          </AppCard>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  layout: {
    width: '100%',
    alignItems: 'center',
  },
  layoutWide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  layoutCompact: {
    flexDirection: 'column',
  },
  visualColumn: {
    flex: 1,
    minWidth: 0,
  },
  contentColumn: {
    flex: 1.05,
    minWidth: 0,
  },
  fullWidth: {
    width: '100%',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flexShrink: 1,
  },
});
