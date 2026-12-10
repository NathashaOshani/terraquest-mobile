import { StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface AuthBrandHeaderProps {
  eyebrow: string;
  headline: string;
  description: string;
  variant?: 'compact' | 'panel';
}

/**
 * TerraQuest editorial brand block with an original compass-ring emblem.
 * Uses centralized design tokens for consistent light and dark theme support.
 */
export function AuthBrandHeader({
  eyebrow,
  headline,
  description,
  variant = 'compact',
}: AuthBrandHeaderProps) {
  const theme = useAppTheme();
  const isPanel = variant === 'panel';

  return (
    <View
      style={[
        styles.container,
        isPanel && styles.panelContainer,
        {
          backgroundColor: theme.brand.primary,
          borderRadius: theme.radius.xl,
          padding: isPanel ? theme.spacing.xxl : theme.spacing.lg,
          gap: isPanel ? theme.spacing.lg : theme.spacing.md,
        },
      ]}
    >
      <View style={[styles.brandRow, { gap: theme.spacing.sm }]}>
        <View
          style={[
            styles.emblemOuter,
            {
              borderColor: theme.brand.accent,
              backgroundColor: theme.brand.primaryDark,
              borderRadius: theme.radius.pill,
            },
          ]}
        >
          <AppIcon name="compass" size={isPanel ? 'lg' : 'md'} color={theme.brand.accent} />
          <View
            style={[
              styles.emblemDot,
              {
                backgroundColor: theme.brand.secondaryAccent,
                borderColor: theme.brand.primaryDark,
              },
            ]}
          />
        </View>

        <View style={styles.flexShrink}>
          <AppText variant={isPanel ? 'h1' : 'h2'} style={{ color: '#FFFFFF' }}>
            TerraQuest
          </AppText>
          <AppText variant="caption" style={{ color: '#D3ECE2' }}>
            Discover beyond borders.
          </AppText>
        </View>
      </View>

      <View style={{ gap: theme.spacing.xs }}>
        <AppText variant="overline" style={{ color: theme.brand.secondaryAccent }}>
          {eyebrow}
        </AppText>
        <AppText variant={isPanel ? 'display' : 'h2'} style={{ color: '#FFFFFF' }}>
          {headline}
        </AppText>
        <AppText variant="body" style={{ color: '#D3ECE2' }}>
          {description}
        </AppText>
      </View>

      {isPanel ? (
        <View
          style={[
            styles.panelFooter,
            {
              borderTopColor: 'rgba(105, 198, 160, 0.24)',
              paddingTop: theme.spacing.md,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <View style={[styles.featureRow, { gap: theme.spacing.xs }]}>
            <AppIcon name="globe" size="sm" color={theme.brand.accent} />
            <AppText variant="caption" style={{ color: '#E8F4EF' }}>
              Explore countries, regions, and essential travel insights
            </AppText>
          </View>
          <View style={[styles.featureRow, { gap: theme.spacing.xs }]}>
            <AppIcon name="heart" size="sm" color={theme.brand.secondaryAccent} />
            <AppText variant="caption" style={{ color: '#E8F4EF' }}>
              Save personal travel wishlists scoped to your account
            </AppText>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  panelContainer: {
    justifyContent: 'space-between',
    minHeight: 460,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  emblemOuter: {
    width: 48,
    height: 48,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emblemDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    position: 'absolute',
    top: -1,
    right: -1,
  },
  panelFooter: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
