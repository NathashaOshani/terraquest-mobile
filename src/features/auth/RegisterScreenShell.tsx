import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export function RegisterScreenShell() {
  const router = useRouter();
  const theme = useAppTheme();

  const handleBackToLogin = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(auth)/login');
  };

  return (
    <ScreenContainer scrollable contentStyle={styles.centeredContent}>
      <View style={[styles.wrapper, { gap: theme.spacing.lg }]}>
        <View style={[styles.brandBlock, { gap: theme.spacing.xs }]}>
          <View
            style={[
              styles.iconBadge,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radius.lg,
              },
            ]}
          >
            <AppIcon name="user-plus" size="lg" color={theme.colors.accent} />
          </View>
          <AppText variant="h1" align="center">
            Join TerraQuest
          </AppText>
          <AppText variant="body" tone="secondary" align="center">
            Discover beyond borders.
          </AppText>
        </View>

        <AppCard padding="lg" elevation="sm">
          <View style={{ gap: theme.spacing.md }}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="overline" tone="accent">
                Registration Shell
              </AppText>
              <AppText variant="h2">Create an account</AppText>
              <AppText variant="body" tone="secondary">
                Account registration fields and validation will be implemented in Task 05.
              </AppText>
            </View>

            <AppButton
              label="Back to sign in"
              variant="secondary"
              leadingIcon="arrow-left"
              fullWidth
              onPress={handleBackToLogin}
            />
          </View>
        </AppCard>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  centeredContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wrapper: {
    width: '100%',
    maxWidth: 440,
  },
  brandBlock: {
    alignItems: 'center',
  },
  iconBadge: {
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
