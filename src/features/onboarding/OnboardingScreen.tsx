import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { completeOnboardingPreference } from '@/features/onboarding/onboardingSlice';
import {
  TravelEditorialArtwork,
  type EditorialArtworkVariant,
} from '@/features/onboarding/TravelEditorialArtwork';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

interface OnboardingStep {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  artwork: EditorialArtworkVariant;
}

const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    id: 'discover',
    eyebrow: 'Step 1 of 3 · Explore',
    title: 'Discover the world.',
    description:
      'Browse countries across every region with verified flags, capitals, languages, currencies and geography in a clean travel guide.',
    artwork: 'discover',
  },
  {
    id: 'search',
    eyebrow: 'Step 2 of 3 · Smart Search',
    title: 'Find your next adventure.',
    description:
      'Search instantly by country name, capital city or ISO code with typo tolerance, region filters, sorting and recent search history.',
    artwork: 'search',
  },
  {
    id: 'favourites',
    eyebrow: 'Step 3 of 3 · Personal Collection',
    title: 'Make it yours.',
    description:
      'Save the destinations you want to revisit, keep your collection organized per account and pick up right where you left off.',
    artwork: 'favourites',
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
    }
  }, [isFirstStep]);

  return (
    <ScreenContainer scrollable contentStyle={styles.scrollContent}>
      <View style={[styles.wrapper, { gap: theme.spacing.md }]}>
        {/* Top bar with progress label and Skip */}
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
          <View style={isWide ? styles.visualColumn : styles.fullWidth}>
            <TravelEditorialArtwork variant={currentStep.artwork} compact={isSmallMobile} />
          </View>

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

                {/* Accessible progress dots */}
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

                {/* Step navigation actions */}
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
                    {!isFirstStep ? (
                      <AppButton
                        label="Back"
                        variant="secondary"
                        leadingIcon="arrow-left"
                        fullWidth={isSmallMobile}
                        accessibilityLabel="Go back to previous onboarding step"
                        onPress={handleBack}
                      />
                    ) : null}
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
