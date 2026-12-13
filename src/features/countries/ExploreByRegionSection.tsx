import { Pressable, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import type { RegionExploreItem } from '@/features/countries/discoverHelpers';
import { DestinationImage } from '@/features/media/DestinationImage';
import { getRegionRepresentativePhoto } from '@/features/media/destinationMediaHelpers';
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
          Tap a region to filter in Search
        </AppText>
      </View>

      <View style={[styles.grid, { gap: theme.spacing.sm }]}>
        {items.map((item) => {
          const isSelected = selectedRegion === item.region;
          const regionPhoto = getRegionRepresentativePhoto(item.region);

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
                  borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                  borderWidth: isSelected ? 2 : 1,
                  borderRadius: theme.radius.lg,
                  backgroundColor: theme.brand.primary,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              {regionPhoto ? (
                <DestinationImage
                  photo={regionPhoto}
                  height={108}
                  borderRadius={theme.radius.lg - 1}
                />
              ) : (
                <View style={[styles.fallbackBg, { backgroundColor: theme.brand.primary }]} />
              )}

              <View
                style={[
                  styles.scrim,
                  {
                    backgroundColor: isSelected
                      ? 'rgba(16, 63, 56, 0.72)'
                      : 'rgba(11, 23, 21, 0.48)',
                    padding: theme.spacing.sm,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor: 'rgba(16, 63, 56, 0.82)',
                      borderColor: 'rgba(105, 198, 160, 0.45)',
                      borderRadius: theme.radius.sm,
                    },
                  ]}
                >
                  <AppIcon name={item.icon} size="xs" color={theme.brand.accent} />
                </View>

                <View style={styles.tileText}>
                  <AppText variant="label" style={{ color: '#FFFFFF' }} numberOfLines={1}>
                    {item.region}
                  </AppText>
                  <AppText variant="caption" style={{ color: '#D3ECE2' }} numberOfLines={1}>
                    {item.count} {item.count === 1 ? 'country' : 'countries'}
                  </AppText>
                </View>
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
    height: 108,
    minWidth: 148,
    flexGrow: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  fallbackBg: {
    width: '100%',
    height: '100%',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'space-between',
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileText: {
    gap: 1,
  },
});
