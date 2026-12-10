import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import { useAuthSessionBootstrap } from '@/features/auth/useAuthSessionBootstrap';
import { useAppSelector } from '@/store/hooks';
import { StoreProvider } from '@/store/StoreProvider';
import { useAppTheme } from '@/theme/useAppTheme';

function RootNavigator() {
  const { isInitialized, bootstrapError, retryBootstrap, continueToSignIn } =
    useAuthSessionBootstrap();

  const theme = useAppTheme();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isInitialized) {
    return (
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
    );
  }

  return (
    <>
      <StatusBar style={theme.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!isAuthenticated} redirectTo="/(app)/(tabs)">
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        <Stack.Protected guard={isAuthenticated} redirectTo="/(auth)/login">
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <SafeAreaProvider>
        <RootNavigator />
      </SafeAreaProvider>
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
