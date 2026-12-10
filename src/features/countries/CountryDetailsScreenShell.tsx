import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { ErrorState } from '@/components/ui/ErrorState';
import { parseCountryIdParam } from '@/features/countries/countryRouteParams';
import { useAppTheme } from '@/theme/useAppTheme';

export interface CountryDetailsScreenShellProps {
  rawId: string | string[] | undefined;
}

export function CountryDetailsScreenShell({ rawId }: CountryDetailsScreenShellProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const parsed = parseCountryIdParam(rawId);

  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(app)/(tabs)');
  };

  if (!parsed.valid) {
    const errorMessage =
      parsed.reason === 'missing'
        ? 'No country identifier was provided for this route.'
        : `The country identifier "${parsed.rawValue}" is not a valid 3-letter ISO alpha-3 code.`;

    return (
      <ScreenContainer scrollable contentStyle={styles.centeredContent}>
        <AppCard padding="lg" style={styles.cardMax}>
          <ErrorState
            title="Invalid country identifier"
            message={errorMessage}
            retryLabel="Return to Discover"
            onRetry={handleGoBack}
          />
        </AppCard>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <View style={[styles.stack, { gap: theme.spacing.lg }]}>
        <AppCard padding="lg" elevation="sm">
          <View style={{ gap: theme.spacing.md }}>
            <View style={[styles.headerRow, { gap: theme.spacing.sm }]}>
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <AppIcon name="globe" size="lg" color={theme.colors.primary} />
              </View>
              <View style={styles.flexShrink}>
                <AppText variant="overline" tone="accent">
                  Country Details Shell
                </AppText>
                <AppText variant="h1">Code: {parsed.code}</AppText>
              </View>
            </View>

            <AppText variant="body" tone="secondary">
              Validated ISO alpha-3 route parameter received. Full country details fetched from REST
              Countries will be implemented in an upcoming task.
            </AppText>

            <View style={styles.buttonRow}>
              <AppButton
                label="Back"
                variant="secondary"
                leadingIcon="arrow-left"
                onPress={handleGoBack}
              />
            </View>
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
  cardMax: {
    width: '100%',
    maxWidth: 460,
  },
  stack: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonRow: {
    alignSelf: 'flex-start',
  },
});
