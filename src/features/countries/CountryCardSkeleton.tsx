import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface CountryCardSkeletonGridProps {
  columns: number;
  count?: number;
}

export function CountryCardSkeletonGrid({
  columns,
  count = 6,
}: CountryCardSkeletonGridProps) {
  const theme = useAppTheme();
  const items = Array.from({ length: count }, (_, idx) => idx);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLiveRegion="polite"
      accessibilityLabel="Loading countries..."
      style={{ gap: theme.spacing.md }}
    >
      <AppText variant="caption" tone="muted">
        Loading destinations...
      </AppText>

      <View
        importantForAccessibility="no-hide-descendants"
        style={[
          styles.grid,
          {
            gap: theme.spacing.md,
          },
        ]}
      >
        {items.map((item) => (
          <View
            key={item}
            style={[
              styles.card,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.lg,
                flexBasis: columns === 1 ? '100%' : columns === 2 ? '48%' : '31%',
              },
            ]}
          >
            <View
              style={[
                styles.flagPlaceholder,
                { backgroundColor: theme.colors.surfaceSubtle },
              ]}
            />
            <View style={{ padding: theme.spacing.md, gap: theme.spacing.sm }}>
              <View
                style={[
                  styles.pillBar,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              />
              <View
                style={[
                  styles.titleBar,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderRadius: theme.radius.xs,
                  },
                ]}
              />
              <View
                style={[
                  styles.metaBar,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderRadius: theme.radius.xs,
                  },
                ]}
              />
              <View
                style={[
                  styles.metaBarShort,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderRadius: theme.radius.xs,
                  },
                ]}
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  card: {
    flexGrow: 1,
    borderWidth: 1,
    overflow: 'hidden',
  },
  flagPlaceholder: {
    width: '100%',
    aspectRatio: 16 / 10,
  },
  pillBar: {
    width: 68,
    height: 18,
  },
  titleBar: {
    width: '78%',
    height: 20,
  },
  metaBar: {
    width: '62%',
    height: 14,
  },
  metaBarShort: {
    width: '45%',
    height: 14,
  },
});
