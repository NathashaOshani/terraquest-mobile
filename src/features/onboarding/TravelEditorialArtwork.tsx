import { StyleSheet, View } from 'react-native';

import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export type EditorialArtworkVariant = 'welcome' | 'discover' | 'search' | 'favourites';

interface TravelEditorialArtworkProps {
  variant: EditorialArtworkVariant;
  compact?: boolean;
}

interface ArtworkConfig {
  badgeLabel: string;
  primaryIcon: FeatherIconName;
  orbitIcons: [FeatherIconName, FeatherIconName, FeatherIconName];
  accentChip: string;
}

const ARTWORK_CONFIG: Record<EditorialArtworkVariant, ArtworkConfig> = {
  welcome: {
    badgeLabel: 'Global Atlas',
    primaryIcon: 'compass',
    orbitIcons: ['globe', 'map-pin', 'heart'],
    accentChip: 'Explore · Search · Save',
  },
  discover: {
    badgeLabel: 'Live Destinations',
    primaryIcon: 'globe',
    orbitIcons: ['compass', 'map', 'sun'],
    accentChip: 'Regions · Capitals · Facts',
  },
  search: {
    badgeLabel: 'Smart Search',
    primaryIcon: 'search',
    orbitIcons: ['sliders', 'navigation', 'globe'],
    accentChip: 'Typo-Tolerant · Instant Filters',
  },
  favourites: {
    badgeLabel: 'Personal Collection',
    primaryIcon: 'heart',
    orbitIcons: ['bookmark', 'map-pin', 'star'],
    accentChip: 'Saved Across Sessions',
  },
};

/**
 * Original geometric travel editorial artwork authored specifically for TerraQuest
 * using React Native primitives, Feather icons, and centralized brand tokens.
 * Avoids third-party copyrighted imagery, unstable external URLs, and bundle bloat.
 */
export function TravelEditorialArtwork({
  variant,
  compact = false,
}: TravelEditorialArtworkProps) {
  const theme = useAppTheme();
  const config = ARTWORK_CONFIG[variant];
  const outerSize = compact ? 156 : 196;
  const innerSize = compact ? 104 : 132;
  const coreSize = compact ? 64 : 78;

  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.canvas,
        {
          backgroundColor: theme.brand.primary,
          borderRadius: theme.radius.xl,
          padding: compact ? theme.spacing.lg : theme.spacing.xl,
          minHeight: compact ? 228 : 292,
        },
      ]}
    >
      {/* Subtle top-right latitude arc */}
      <View
        style={[
          styles.cornerArc,
          {
            borderColor: 'rgba(105, 198, 160, 0.22)',
          },
        ]}
      />

      {/* Editorial tag */}
      <View
        style={[
          styles.topBadge,
          {
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderColor: 'rgba(105, 198, 160, 0.3)',
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <AppIcon name="compass" size="sm" color={theme.brand.secondaryAccent} />
        <AppText variant="overline" style={{ color: '#F5F7F2' }}>
          {config.badgeLabel}
        </AppText>
      </View>

      {/* Concentric globe / compass emblem */}
      <View style={styles.emblemStage}>
        <View
          style={[
            styles.orbitRing,
            {
              width: outerSize,
              height: outerSize,
              borderRadius: outerSize / 2,
              borderColor: 'rgba(105, 198, 160, 0.28)',
            },
          ]}
        >
          <View
            style={[
              styles.orbitNode,
              styles.nodeTopRight,
              { backgroundColor: theme.brand.secondaryAccent },
            ]}
          >
            <AppIcon name={config.orbitIcons[0]} size="sm" color={theme.brand.primary} />
          </View>

          <View
            style={[
              styles.orbitNode,
              styles.nodeBottomLeft,
              { backgroundColor: theme.brand.accent },
            ]}
          >
            <AppIcon name={config.orbitIcons[1]} size="sm" color={theme.brand.primary} />
          </View>

          <View
            style={[
              styles.orbitNode,
              styles.nodeBottomRight,
              {
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.28)',
              },
            ]}
          >
            <AppIcon name={config.orbitIcons[2]} size="sm" color="#FFFFFF" />
          </View>

          <View
            style={[
              styles.innerRing,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                borderColor: 'rgba(217, 175, 112, 0.35)',
                backgroundColor: 'rgba(255, 255, 255, 0.05)',
              },
            ]}
          >
            <View
              style={[
                styles.coreMedallion,
                {
                  width: coreSize,
                  height: coreSize,
                  borderRadius: coreSize / 2,
                  backgroundColor: 'rgba(105, 198, 160, 0.18)',
                  borderColor: theme.brand.accent,
                },
              ]}
            >
              <AppIcon name={config.primaryIcon} size="lg" color={theme.brand.accent} />
            </View>
          </View>
        </View>
      </View>

      {/* Footer highlight pill */}
      <View
        style={[
          styles.bottomPill,
          {
            backgroundColor: 'rgba(20, 45, 42, 0.55)',
            borderColor: 'rgba(217, 175, 112, 0.35)',
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <AppText variant="caption" style={{ color: '#E8F4EE', fontWeight: '600' }}>
          {config.accentChip}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  cornerArc: {
    position: 'absolute',
    top: -64,
    right: -64,
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1.5,
  },
  topBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  emblemStage: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  orbitRing: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  innerRing: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coreMedallion: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitNode: {
    position: 'absolute',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeTopRight: {
    top: 10,
    right: 10,
  },
  nodeBottomLeft: {
    bottom: 14,
    left: 6,
  },
  nodeBottomRight: {
    bottom: 24,
    right: -4,
  },
  bottomPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
});
