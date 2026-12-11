import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { CountryFlagImage } from '@/features/countries/CountryFlagImage';
import { formatCapitals, formatPopulation } from '@/features/countries/countryFormatters';
import type { CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useAppTheme } from '@/theme/useAppTheme';

export interface CountryCardProps {
  country: CountrySummary;
  onPress: (code: CountryCode) => void;
  /**
   * Optional slot reserved for future interactive actions (e.g., Task 09 Favourite toggle).
   */
  actionSlot?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function CountryCard({ country, onPress, actionSlot, style }: CountryCardProps) {
  const theme = useAppTheme();

  const capitalText = formatCapitals(country.capitals);
  const populationText = formatPopulation(country.population);

  return (
    <Pressable
      onPress={() => onPress(country.code)}
      accessibilityRole="button"
      accessibilityLabel={`${country.name.common}, ${country.region}, capital ${capitalText}, population ${populationText}. Open country details.`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: pressed ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.lg,
          minHeight: theme.touchTargets.min,
          opacity: pressed ? 0.94 : 1,
        },
        theme.elevation.sm,
        style,
      ]}
    >
      {/* Flag Header */}
      <View
        style={[
          styles.flagFrame,
          {
            backgroundColor: theme.colors.surfaceSubtle,
            borderBottomColor: theme.colors.border,
            borderTopLeftRadius: theme.radius.lg - 1,
            borderTopRightRadius: theme.radius.lg - 1,
            padding: theme.spacing.sm,
          },
        ]}
      >
        <CountryFlagImage flag={country.flag} code={country.code} />
      </View>

      {/* Card Body */}
      <View style={[styles.body, { padding: theme.spacing.md, gap: theme.spacing.sm }]}>
        <View style={[styles.topMetaRow, { gap: theme.spacing.xs }]}>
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
          {actionSlot}
        </View>

        <AppText variant="h3" numberOfLines={2} style={styles.countryName}>
          {country.name.common}
        </AppText>

        <View style={{ gap: theme.spacing.xxs + 2 }}>
          <View style={[styles.infoRow, { gap: theme.spacing.xs }]}>
            <AppIcon name="map-pin" size="xs" color={theme.colors.textMuted} />
            <AppText variant="caption" tone="secondary" numberOfLines={1} style={styles.flexShrink}>
              {capitalText}
            </AppText>
          </View>

          <View style={[styles.infoRow, { gap: theme.spacing.xs }]}>
            <AppIcon name="users" size="xs" color={theme.colors.textMuted} />
            <AppText variant="caption" tone="secondary" numberOfLines={1} style={styles.flexShrink}>
              {populationText}
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.footerRow,
            {
              borderTopColor: theme.colors.border,
              paddingTop: theme.spacing.xs + 2,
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
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
    flex: 1,
  },
  flagFrame: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  detailsLink: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
