import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export function DiscoverScreenShell() {
  const theme = useAppTheme();

  return (
    <ScreenContainer scrollable edges={['top', 'left', 'right']}>
      <View style={[styles.stack, { gap: theme.spacing.lg }]}>
        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="overline" tone="accent">
            TerraQuest
          </AppText>
          <AppText variant="display">Discover</AppText>
          <AppText variant="body" tone="secondary">
            Discover beyond borders.
          </AppText>
        </View>

        <AppCard padding="lg" elevation="sm">
          <View style={[styles.cardBody, { gap: theme.spacing.sm }]}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <AppIcon name="compass" size="lg" color={theme.colors.primary} />
            </View>
            <AppText variant="h2">Country Discovery Shell</AppText>
            <AppText variant="body" tone="secondary">
              The live REST Countries feed, Smart Search bar, and region filter chips will be
              implemented in upcoming tasks.
            </AppText>
          </View>
        </AppCard>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
  },
  cardBody: {
    alignItems: 'flex-start',
  },
  iconBadge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
