import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { DestinationImage } from '@/features/media/DestinationImage';
import {
  formatAttributionLine,
  getEditorialPhoto,
} from '@/features/media/destinationMediaHelpers';
import { completeOnboardingPreference } from '@/features/onboarding/onboardingSlice';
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

  const heroPhoto = getEditorialPhoto('welcome');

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
        {/* Photographic Travel Hero */}
        <View style={isWide ? styles.visualColumn : styles.fullWidth}>
          <View
            style={[
              styles.heroFrame,
              {
                borderRadius: theme.radius.xl,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <DestinationImage
              photo={heroPhoto}
              height={isWide ? 420 : isSmallMobile ? 240 : 300}
              borderRadius={theme.radius.xl}
            />
            <View style={styles.heroScrim}>
              <View
                style={[
                  styles.brandPill,
                  {
                    backgroundColor: 'rgba(16, 63, 56, 0.86)',
                    borderColor: 'rgba(105, 198, 160, 0.45)',
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <AppIcon name="compass" size="sm" color={theme.brand.accent} />
                <AppText variant="overline" style={{ color: '#FFFFFF' }}>
                  TerraQuest
                </AppText>
              </View>

              <View style={{ gap: 4 }}>
                <AppText variant="overline" style={{ color: theme.brand.secondaryAccent }}>
                  Discover beyond borders.
                </AppText>
                <AppText variant="caption" style={{ color: '#E8F4EE' }}>
                  {heroPhoto.location}
                </AppText>
              </View>
            </View>
          </View>
          <AppText variant="caption" tone="muted" style={styles.creditText}>
            {formatAttributionLine(heroPhoto.attribution)}
          </AppText>
        </View>

        {/* Editorial Copy & Actions */}
        <View style={isWide ? styles.contentColumn : styles.fullWidth}>
          <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="sm">
            <View style={{ gap: theme.spacing.lg }}>
              <View style={{ gap: theme.spacing.sm }}>
                <AppText variant="overline" tone="accent">
                  Discover beyond borders.
                </AppText>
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
                    Authentic destination photography paired with live country profiles.
                  </AppText>
                </View>
                <View style={[styles.highlightRow, { gap: theme.spacing.xs }]}>
                  <AppIcon name="search" size="sm" color={theme.colors.accentText} />
                  <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
                    Typo-tolerant Smart Search with instant region and sorting filters.
                  </AppText>
                </View>
                <View style={[styles.highlightRow, { gap: theme.spacing.xs }]}>
                  <AppIcon name="heart" size="sm" color={theme.colors.accentText} />
                  <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
                    Save your favourite destinations in a personal collection.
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
    paddingVertical: 20,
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
    flex: 1.05,
    minWidth: 0,
  },
  contentColumn: {
    flex: 1,
    minWidth: 0,
  },
  fullWidth: {
    width: '100%',
  },
  heroFrame: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 23, 21, 0.34)',
    padding: 16,
    justifyContent: 'space-between',
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  creditText: {
    marginTop: 6,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flexShrink: 1,
  },
});
