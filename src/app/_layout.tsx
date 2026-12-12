import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { hydrateAppearanceFromStorage } from '@/features/appearance/appearancePersistenceMiddleware';
import { selectIsAppearanceHydrated } from '@/features/appearance/appearanceSlice';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import { useAuthSessionBootstrap } from '@/features/auth/useAuthSessionBootstrap';
import {
  hydrateOnboardingPreference,
  resolvePostWelcomeRoute,
  selectHasCompletedOnboarding,
  selectHasDismissedWelcome,
  selectIsOnboardingHydrated,
  selectWelcomeExitDestination,
} from '@/features/onboarding/onboardingSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { StoreProvider } from '@/store/StoreProvider';
import { useAppTheme } from '@/theme/useAppTheme';

function RootNavigator() {
  const dispatch = useAppDispatch();
  const { isInitialized, bootstrapError, retryBootstrap, continueToSignIn } =
    useAuthSessionBootstrap();

  const theme = useAppTheme();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isOnboardingHydrated = useAppSelector(selectIsOnboardingHydrated);
  const hasCompletedOnboarding = useAppSelector(selectHasCompletedOnboarding);
  const isAppearanceHydrated = useAppSelector(selectIsAppearanceHydrated);
  const hasDismissedWelcome = useAppSelector(selectHasDismissedWelcome);
  const welcomeExitDestination = useAppSelector(selectWelcomeExitDestination);

  useEffect(() => {
    if (!isOnboardingHydrated) {
      void hydrateOnboardingPreference(dispatch);
    }
  }, [dispatch, isOnboardingHydrated]);

  useEffect(() => {
    if (!isAppearanceHydrated) {
      void dispatch(hydrateAppearanceFromStorage());
    }
  }, [dispatch, isAppearanceHydrated]);

  if (!isInitialized || !isOnboardingHydrated || !isAppearanceHydrated) {
    return (
      <>
        <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
        <ScreenContainer contentStyle={styles.loadingContainer}>
          <View style={styles.loadingInner}>
            {bootstrapError ? (
              <AppCard padding="lg" elevation="sm">
                <View style={{ gap: theme.spacing.sm }}>
                  <ErrorState
                    title="Could not verify session"
                    message={bootstrapError}
                    retryLabel="Retry verification"
                    onRetry={retryBootstrap}
                  />
                  <AppButton
                    label="Continue to Sign in"
                    variant="ghost"
                    fullWidth
                    onPress={continueToSignIn}
                  />
                </View>
              </AppCard>
            ) : (
              <LoadingState message="Preparing your TerraQuest session..." />
            )}
          </View>
        </ScreenContainer>
      </>
    );
  }

  const postWelcomeRoute = resolvePostWelcomeRoute({
    isAuthenticated,
    hasCompletedOnboarding,
    requestedDestination: welcomeExitDestination,
  });

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Stack.Protected guard={!hasDismissedWelcome} redirectTo={postWelcomeRoute}>
          <Stack.Screen name="welcome" />
        </Stack.Protected>
        <Stack.Protected
          guard={hasDismissedWelcome && !isAuthenticated}
          redirectTo={!hasDismissedWelcome ? '/welcome' : '/(app)/(tabs)'}
        >
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected
          guard={hasDismissedWelcome && isAuthenticated}
          redirectTo={!hasDismissedWelcome ? '/welcome' : '/(auth)/login'}
        >
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={hasDismissedWelcome} redirectTo="/welcome">
          <Stack.Screen name="+not-found" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

function RootShell() {
  const theme = useAppTheme();
  return (
    <SafeAreaProvider style={{ backgroundColor: theme.colors.background }}>
      <RootNavigator />
    </SafeAreaProvider>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <RootShell />
    </StoreProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingInner: {
    width: '100%',
    maxWidth: 420,
  },
});
