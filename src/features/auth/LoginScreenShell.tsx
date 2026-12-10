import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export function LoginScreenShell() {
  const router = useRouter();
  const theme = useAppTheme();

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
            <AppIcon name="compass" size="xl" color={theme.colors.accent} />
          </View>
          <AppText variant="display" align="center">
            TerraQuest
          </AppText>
          <AppText variant="body" tone="secondary" align="center">
            Discover beyond borders.
          </AppText>
        </View>

        <AppCard padding="lg" elevation="sm">
          <View style={{ gap: theme.spacing.md }}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="overline" tone="accent">
                Authentication Shell
              </AppText>
              <AppText variant="h1">Sign in</AppText>
              <AppText variant="body" tone="secondary">
                Sign-in form validation and DummyJSON authentication will be implemented in Task 05.
              </AppText>
            </View>

            <AppButton
              label="Create an account"
              variant="secondary"
              trailingIcon="arrow-right"
              fullWidth
              onPress={() => router.push('/(auth)/register')}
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
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
