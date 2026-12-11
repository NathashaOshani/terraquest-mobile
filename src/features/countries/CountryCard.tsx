import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { formatCapitals, formatPopulation } from '@/features/countries/countryFormatters';
import type { CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { DestinationImage } from '@/features/media/DestinationImage';
import { getDestinationHeroPhoto } from '@/features/media/destinationMediaHelpers';
import { useAppTheme } from '@/theme/useAppTheme';

export interface CountryCardProps {
  country: CountrySummary;
  onPress: (code: CountryCode) => void;
  /**
   * Non-nested sibling slot for secondary card actions (e.g., FavouriteButton).
   * Rendered outside the main navigation Pressable so pressing the action never
   * accidentally triggers Country Details navigation on Web or native.
   */
  actionSlot?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function CountryCard({ country, onPress, actionSlot, style }: CountryCardProps) {
  const theme = useAppTheme();

  const capitalText = formatCapitals(country.capitals);
  const populationText = formatPopulation(country.population);
  const heroPhoto = getDestinationHeroPhoto(country.code);
  const openDetailsLabel = `${country.name.common}, ${country.region}, capital ${capitalText}, population ${populationText}. Open country details.`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
        },
        theme.elevation.sm,
        style,
      ]}
    >
      {/* Primary Navigation Target: Flag + Country Info */}
      <Pressable
        onPress={() => onPress(country.code)}
        accessibilityRole="button"
        accessibilityLabel={openDetailsLabel}
        style={({ pressed }) => [
          styles.primaryArea,
          { opacity: pressed ? 0.9 : 1 },
        ]}
      >
        <View
          style={[
            styles.flagFrame,
            {
              borderBottomColor: theme.colors.border,
              borderTopLeftRadius: theme.radius.lg - 1,
              borderTopRightRadius: theme.radius.lg - 1,
            },
          ]}
        >
          <DestinationImage
            photo={heroPhoto}
            fallbackFlag={country.flag}
            fallbackCode={country.code}
            height={152}
            showFlagBadge={Boolean(heroPhoto)}
          />
        </View>

        <View
          style={[
            styles.body,
            {
              paddingHorizontal: theme.spacing.md,
              paddingTop: theme.spacing.md,
              paddingBottom: theme.spacing.sm,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <View
            style={[
              styles.regionPill,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.pill,
                paddingHorizontal: theme.spacing.xs + 2,
                paddingVertical: 3,
              },
            ]}
          >
            <AppText variant="overline" tone="accent" numberOfLines={1}>
              {country.region}
            </AppText>
          </View>

          <AppText variant="h3" numberOfLines={2} style={styles.countryName}>
            {country.name.common}
          </AppText>

          <View style={{ gap: theme.spacing.xxs + 2 }}>
            <View style={[styles.infoRow, { gap: theme.spacing.xs }]}>
              <AppIcon name="map-pin" size="xs" color={theme.colors.textMuted} />
              <AppText
                variant="caption"
                tone="secondary"
                numberOfLines={1}
                style={styles.flexShrink}
              >
                {capitalText}
              </AppText>
            </View>

            <View style={[styles.infoRow, { gap: theme.spacing.xs }]}>
              <AppIcon name="users" size="xs" color={theme.colors.textMuted} />
              <AppText
                variant="caption"
                tone="secondary"
                numberOfLines={1}
                style={styles.flexShrink}
              >
                {populationText}
              </AppText>
            </View>
          </View>
        </View>
      </Pressable>

      {/* Footer with separate sibling targets: Details link + optional FavouriteButton */}
      <View
        style={[
          styles.footerRow,
          {
            borderTopColor: theme.colors.border,
            paddingHorizontal: theme.spacing.sm,
            paddingVertical: theme.spacing.xs,
            gap: theme.spacing.xs,
          },
        ]}
      >
        <Pressable
          onPress={() => onPress(country.code)}
          accessibilityRole="button"
          accessibilityLabel={`Open details for ${country.name.common}`}
          style={({ pressed }) => [
            styles.detailsButton,
            {
              minHeight: theme.touchTargets.min,
              paddingHorizontal: theme.spacing.xs,
              borderRadius: theme.radius.sm,
              backgroundColor: pressed ? theme.colors.primarySoft : 'transparent',
            },
          ]}
        >
          <AppText variant="caption" tone="muted">
            {country.code}
          </AppText>
          <View style={[styles.detailsLink, { gap: theme.spacing.xxs }]}>
            <AppText variant="label" tone="accent">
              Details
            </AppText>
            <AppIcon name="chevron-right" size="xs" color={theme.colors.accentText} />
          </View>
        </Pressable>

        {actionSlot ? <View style={styles.actionSlot}>{actionSlot}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    flex: 1,
    justifyContent: 'space-between',
  },
  primaryArea: {
    flex: 1,
  },
  flagFrame: {
    width: '100%',
    height: 152,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  body: {
    flex: 1,
  },
  regionPill: {
    alignSelf: 'flex-start',
  },
  countryName: {
    minHeight: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  detailsButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minWidth: 0,
  },
  detailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionSlot: {
    flexShrink: 0,
  },
});
