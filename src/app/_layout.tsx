import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { LoadingState } from '@/components/ui/LoadingState';
import {
  selectIsAuthenticated,
  selectIsAuthInitialized,
} from '@/features/auth/authSlice';
import { useAuthSessionBootstrap } from '@/features/auth/useAuthSessionBootstrap';
import { useAppSelector } from '@/store/hooks';
import { StoreProvider } from '@/store/StoreProvider';
import { useAppTheme } from '@/theme/useAppTheme';

function RootNavigator() {
  useAuthSessionBootstrap();

  const theme = useAppTheme();
  const isInitialized = useAppSelector(selectIsAuthInitialized);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  if (!isInitialized) {
    return (
      <ScreenContainer contentStyle={styles.loadingContainer}>
        <View style={styles.loadingInner}>
          <LoadingState message="Preparing your TerraQuest session..." />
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
    maxWidth: 360,
  },
});
