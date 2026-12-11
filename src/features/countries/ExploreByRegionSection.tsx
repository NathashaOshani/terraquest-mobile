import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import type { RegionExploreItem } from '@/features/countries/discoverHelpers';
import type { RegionFilter } from '@/features/search/searchTypes';
import { useAppTheme } from '@/theme/useAppTheme';

interface ExploreByRegionSectionProps {
  items: readonly RegionExploreItem[];
  selectedRegion: RegionFilter;
  onSelectRegion: (region: RegionFilter) => void;
}

export function ExploreByRegionSection({
  items,
  selectedRegion,
  onSelectRegion,
}: ExploreByRegionSectionProps) {
  const theme = useAppTheme();

  if (items.length === 0) {
    return null;
  }

  return (
    <View style={{ gap: theme.spacing.sm }}>
      <View style={styles.headerRow}>
        <AppText variant="h3">Explore by region</AppText>
        <AppText variant="caption" tone="muted">
          Tap a region to filter
        </AppText>
      </View>

      <View style={[styles.grid, { gap: theme.spacing.sm }]}>
        {items.map((item) => {
          const isSelected = selectedRegion === item.region;
          return (
            <Pressable
              key={item.region}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Explore ${item.region}, ${item.count} destinations`}
              onPress={() => onSelectRegion(isSelected ? 'ALL' : item.region)}
              style={({ pressed }) => [
                styles.tile,
                {
                  backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                  borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                  borderRadius: theme.radius.lg,
                  paddingHorizontal: theme.spacing.md,
                  paddingVertical: theme.spacing.sm,
                  opacity: pressed ? 0.86 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.iconBadge,
                  {
                    backgroundColor: isSelected
                      ? theme.mode === 'dark'
                        ? 'rgba(11, 35, 31, 0.16)'
                        : 'rgba(255, 255, 255, 0.16)'
                      : theme.colors.primarySoft,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <AppIcon
                  name={item.icon}
                  size="sm"
                  color={
                    isSelected
                      ? theme.mode === 'dark'
                        ? theme.colors.onPrimary
                        : theme.brand.accent
                      : theme.colors.accentText
                  }
                />
              </View>
              <View style={styles.tileText}>
                <AppText
                  variant="label"
                  style={isSelected ? { color: theme.colors.onPrimary } : undefined}
                  numberOfLines={1}
                >
                  {item.region}
                </AppText>
                <AppText
                  variant="caption"
                  style={
                    isSelected
                      ? {
                          color: theme.colors.onPrimary,
                          opacity: theme.mode === 'dark' ? 0.85 : 0.88,
                        }
                      : undefined
                  }
                  tone={isSelected ? undefined : 'secondary'}
                  numberOfLines={1}
                >
                  {item.count} {item.count === 1 ? 'country' : 'countries'}
                </AppText>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    minWidth: 142,
    flexGrow: 1,
    borderWidth: 1,
  },
  iconBadge: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  tileText: {
    flexShrink: 1,
    minWidth: 0,
  },
});
