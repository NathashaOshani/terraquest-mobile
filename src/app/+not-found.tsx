import { useRouter } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppCard } from '@/components/ui/AppCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import { selectHasDismissedWelcome } from '@/features/onboarding/onboardingSlice';
import { useAppSelector } from '@/store/hooks';

export default function NotFoundRoute() {
  const router = useRouter();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const hasDismissedWelcome = useAppSelector(selectHasDismissedWelcome);

  const handleReturn = () => {
    router.replace(
      !hasDismissedWelcome ? '/welcome' : isAuthenticated ? '/(app)/(tabs)' : '/(auth)/login',
    );
  };

  return (
    <ScreenContainer scrollable contentStyle={styles.centered}>
      <AppCard padding="lg" style={styles.card}>
        <EmptyState
          icon="map-pin"
          title="Page not found"
          description="The requested TerraQuest route does not exist or is unavailable."
          actionLabel={
            !hasDismissedWelcome ? 'Go to Welcome' : isAuthenticated ? 'Go to Discover' : 'Go to Sign in'
          }
          onAction={handleReturn}
        />
      </AppCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centered: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 440,
  },
});
