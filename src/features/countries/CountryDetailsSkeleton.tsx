import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppTheme } from '@/theme/useAppTheme';

export function CountryDetailsSkeleton() {
  const theme = useAppTheme();
  const { isDesktop } = useResponsiveLayout();
  const factPlaceholders = [0, 1, 2, 3];

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLiveRegion="polite"
      accessibilityLabel="Loading country details..."
      style={{ gap: theme.spacing.lg }}
    >
      <AppText variant="caption" tone="muted">
        Loading destination details...
      </AppText>

      <View importantForAccessibility="no-hide-descendants" style={{ gap: theme.spacing.lg }}>
        {/* Hero Skeleton */}
        <AppCard padding="lg" elevation="sm">
          <View style={[isDesktop && styles.desktopHero, { gap: theme.spacing.lg }]}>
            <View
              style={[
                styles.flagPlaceholder,
                isDesktop && styles.desktopFlag,
                {
                  backgroundColor: theme.colors.surfaceSubtle,
                  borderRadius: theme.radius.md,
                },
              ]}
            />
            <View style={[styles.flexOne, { gap: theme.spacing.sm, justifyContent: 'center' }]}>
              <View
                style={[
                  styles.barSm,
                  { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.pill },
                ]}
              />
              <View
                style={[
                  styles.barLg,
                  { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
                ]}
              />
              <View
                style={[
                  styles.barMd,
                  { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
                ]}
              />
            </View>
          </View>
        </AppCard>

        {/* Quick Facts Skeleton */}
        <View style={[styles.factsGrid, { gap: theme.spacing.sm }]}>
          {factPlaceholders.map((item) => (
            <AppCard
              key={item}
              padding="md"
              elevation="none"
              style={[
                styles.factCard,
                { flexBasis: isDesktop ? '23%' : '47%' },
              ]}
            >
              <View style={{ gap: theme.spacing.xs }}>
                <View
                  style={[
                    styles.barSm,
                    { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
                  ]}
                />
                <View
                  style={[
                    styles.barMd,
                    { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
                  ]}
                />
              </View>
            </AppCard>
          ))}
        </View>

        {/* Info Sections Skeleton */}
        <AppCard padding="lg" elevation="sm">
          <View style={{ gap: theme.spacing.sm }}>
            <View
              style={[
                styles.barMd,
                { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
              ]}
            />
            <View
              style={[
                styles.barFull,
                { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
              ]}
            />
            <View
              style={[
                styles.barLg,
                { backgroundColor: theme.colors.surfaceSubtle, borderRadius: theme.radius.xs },
              ]}
            />
          </View>
        </AppCard>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  desktopHero: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagPlaceholder: {
    width: '100%',
    aspectRatio: 16 / 10,
  },
  desktopFlag: {
    maxWidth: 340,
  },
  flexOne: {
    flex: 1,
    minWidth: 0,
  },
  barSm: {
    width: 84,
    height: 14,
  },
  barMd: {
    width: '55%',
    height: 18,
  },
  barLg: {
    width: '78%',
    height: 24,
  },
  barFull: {
    width: '100%',
    height: 16,
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  factCard: {
    flexGrow: 1,
  },
});
