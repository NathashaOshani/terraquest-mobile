import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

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
import type { EditorialMediaKey } from '@/features/media/destinationMediaTypes';
import { completeOnboardingPreference, resetWelcomeState } from '@/features/onboarding/onboardingSlice';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

interface OnboardingStep {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  mediaKey: EditorialMediaKey;
}

const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    id: 'discover',
    eyebrow: 'Step 1 of 3 · Explore',
    title: 'Discover the world.',
    description:
      'Browse countries across every region with authentic travel photography, verified flags, capitals, languages, currencies and geography.',
    mediaKey: 'onboarding_discover',
  },
  {
    id: 'search',
    eyebrow: 'Step 2 of 3 · Smart Search',
    title: 'Find your next adventure.',
    description:
      'Search instantly by country name, capital city or ISO code with typo tolerance, collapsible filters, sorting and recent search history.',
    mediaKey: 'onboarding_search',
  },
  {
    id: 'favourites',
    eyebrow: 'Step 3 of 3 · Personal Collection',
    title: 'Make it yours.',
    description:
      'Save the destinations you want to revisit, keep your collection organized per account and customize Light, Dark or System appearance.',
    mediaKey: 'onboarding_favourites',
  },
];

export function OnboardingScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const [stepIndex, setStepIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);

  const currentStep = ONBOARDING_STEPS[stepIndex];
  const currentPhoto = getEditorialPhoto(currentStep.mediaKey);
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === ONBOARDING_STEPS.length - 1;

  const finishAndNavigate = useCallback(
    async (destination: '/(auth)/login' | '/(auth)/register') => {
      if (isCompleting) {
        return;
      }
      setIsCompleting(true);
      try {
        await completeOnboardingPreference(dispatch);
        router.replace(destination);
      } finally {
        setIsCompleting(false);
      }
    },
    [dispatch, isCompleting, router],
  );

  const handleNext = useCallback(() => {
    if (!isLastStep) {
      setStepIndex((current) => Math.min(current + 1, ONBOARDING_STEPS.length - 1));
    }
  }, [isLastStep]);

  const handleBack = useCallback(() => {
    if (!isFirstStep) {
      setStepIndex((current) => Math.max(current - 1, 0));
    } else {
      // First step: go back to Welcome, restoring Welcome state
      dispatch(resetWelcomeState());
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/welcome');
      }
    }
  }, [isFirstStep, dispatch, router]);

  // Handle Android system back button on first step → Welcome
  useFocusEffect(
    useCallback(() => {
      if (!isFirstStep) {
        return undefined;
      }

      const onBackPress = () => {
        handleBack();
        return true; // Prevent default back behavior
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [isFirstStep, handleBack]),
  );

  return (
    <ScreenContainer scrollable contentStyle={styles.scrollContent}>
      <View style={[styles.wrapper, { gap: theme.spacing.md }]}>
        {/* Top bar */}
        <View style={styles.topRow}>
          <AppText variant="overline" tone="accent">
            TerraQuest
          </AppText>
          <AppButton
            label="Skip"
            variant="ghost"
            disabled={isCompleting}
            accessibilityLabel="Skip onboarding and go to sign in"
            onPress={() => void finishAndNavigate('/(auth)/login')}
          />
        </View>

        <View
          style={[
            styles.layout,
            isWide ? styles.layoutWide : styles.layoutCompact,
            { gap: isWide ? theme.spacing.xl : theme.spacing.lg },
          ]}
        >
          {/* Photographic Step Scene */}
          <View style={isWide ? styles.visualColumn : styles.fullWidth}>
            <View
              style={[
                styles.photoCard,
                {
                  borderRadius: theme.radius.xl,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <DestinationImage
                photo={currentPhoto}
                height={isWide ? 360 : isSmallMobile ? 210 : 256}
                borderRadius={theme.radius.xl}
              />
              <View style={styles.photoOverlay}>
                <View
                  style={[
                    styles.locationBadge,
                    {
                      backgroundColor: 'rgba(16, 27, 25, 0.72)',
                      borderRadius: theme.radius.pill,
                    },
                  ]}
                >
                  <AppIcon name="map-pin" size="xs" color={theme.brand.accent} />
                  <AppText variant="caption" style={{ color: '#FFFFFF' }}>
                    {currentPhoto.location}
                  </AppText>
                </View>
              </View>
            </View>
            <AppText variant="caption" tone="muted" style={styles.creditText}>
              {formatAttributionLine(currentPhoto.attribution)}
            </AppText>
          </View>

          {/* Copy & Step Controls */}
          <View style={isWide ? styles.contentColumn : styles.fullWidth}>
            <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="sm">
              <View style={{ gap: theme.spacing.lg }}>
                <View style={{ gap: theme.spacing.sm }}>
                  <AppText variant="overline" tone="accent">
                    {currentStep.eyebrow}
                  </AppText>
                  <AppText variant={isSmallMobile ? 'h1' : 'display'}>{currentStep.title}</AppText>
                  <AppText variant="body" tone="secondary">
                    {currentStep.description}
                  </AppText>
                </View>

                <View
                  style={[styles.progressRow, { gap: theme.spacing.xs }]}
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityValue={{
                    min: 1,
                    max: ONBOARDING_STEPS.length,
                    now: stepIndex + 1,
                  }}
                  accessibilityLabel={`Onboarding step ${stepIndex + 1} of ${ONBOARDING_STEPS.length}`}
                >
                  {ONBOARDING_STEPS.map((step, index) => {
                    const isActive = index === stepIndex;
                    return (
                      <View
                        key={step.id}
                        style={[
                          styles.progressDot,
                          {
                            width: isActive ? 28 : 10,
                            backgroundColor: isActive
                              ? theme.colors.primary
                              : theme.colors.borderStrong,
                            borderRadius: theme.radius.pill,
                          },
                        ]}
                      />
                    );
                  })}
                </View>

                {isLastStep ? (
                  <View style={{ gap: theme.spacing.sm }}>
                    <AppButton
                      label={isCompleting ? 'Opening Sign in...' : 'Get started'}
                      variant="primary"
                      trailingIcon="arrow-right"
                      fullWidth
                      loading={isCompleting}
                      disabled={isCompleting}
                      accessibilityLabel="Complete onboarding and sign in"
                      onPress={() => void finishAndNavigate('/(auth)/login')}
                    />
                    <AppButton
                      label="Create account"
                      variant="secondary"
                      leadingIcon="user-plus"
                      fullWidth
                      disabled={isCompleting}
                      accessibilityLabel="Complete onboarding and create an account"
                      onPress={() => void finishAndNavigate('/(auth)/register')}
                    />
                    <AppButton
                      label="Back"
                      variant="ghost"
                      leadingIcon="arrow-left"
                      fullWidth
                      disabled={isCompleting}
                      accessibilityLabel="Go back to previous onboarding step"
                      onPress={handleBack}
                    />
                  </View>
                ) : (
                  <View
                    style={[
                      isSmallMobile ? styles.actionsStack : styles.actionsRow,
                      { gap: theme.spacing.sm },
                    ]}
                  >
                    <AppButton
                      label="Back"
                      variant="secondary"
                      leadingIcon="arrow-left"
                      fullWidth={isSmallMobile}
                      accessibilityLabel={
                        isFirstStep
                          ? 'Go back to Welcome screen'
                          : 'Go back to previous onboarding step'
                      }
                      onPress={handleBack}
                    />
                    <View style={isSmallMobile ? styles.fullWidth : styles.nextButtonFlex}>
                      <AppButton
                        label="Next"
                        variant="primary"
                        trailingIcon="arrow-right"
                        fullWidth
                        accessibilityLabel={`Continue to onboarding step ${stepIndex + 2}`}
                        onPress={handleNext}
                      />
                    </View>
                  </View>
                )}
              </View>
            </AppCard>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 16,
  },
  wrapper: {
    width: '100%',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  photoCard: {
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
    position: 'relative',
  },
  photoOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'flex-end',
    padding: 12,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  creditText: {
    marginTop: 6,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    height: 8,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionsStack: {
    flexDirection: 'column',
  },
  nextButtonFlex: {
    flex: 1,
  },
});
