import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { formatCapitals, formatPopulation } from '@/features/countries/countryFormatters';
import { CountryFlagImage } from '@/features/countries/CountryFlagImage';
import type { CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppTheme } from '@/theme/useAppTheme';

interface DestinationOfTheDayCardProps {
  country: CountrySummary;
  onOpenDetails: (code: CountryCode) => void;
  onSurpriseMe: () => void;
  surpriseDisabled?: boolean;
}

export function DestinationOfTheDayCard({
  country,
  onOpenDetails,
  onSurpriseMe,
  surpriseDisabled = false,
}: DestinationOfTheDayCardProps) {
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const capitalLabel = formatCapitals(country.capitals);
  const populationLabel = formatPopulation(country.population);

  return (
    <AppCard padding={isSmallMobile ? 'sm' : 'md'} elevation="sm">
      <View style={{ gap: theme.spacing.md }}>
        {/* Header row */}
        <View style={[styles.eyebrowRow, { gap: theme.spacing.xs }]}>
          <View
            style={[
              styles.eyebrowPill,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <AppIcon name="sun" size="sm" color={theme.colors.accentText} />
            <AppText variant="overline" tone="accent">
              Destination of the Day
            </AppText>
          </View>
          <AppText variant="caption" tone="muted">
            {country.region} · {country.code}
          </AppText>
        </View>

        {/* Responsive editorial body */}
        <View
          style={[
            isWide ? styles.bodyWide : styles.bodyCompact,
            { gap: theme.spacing.md },
          ]}
        >
          <View
            style={[
              styles.flagFrame,
              isWide ? styles.flagFrameWide : styles.flagFrameCompact,
              {
                backgroundColor: theme.colors.surfaceSubtle,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.md,
                padding: theme.spacing.sm,
              },
            ]}
          >
            <CountryFlagImage flag={country.flag} code={country.code} />
          </View>

          <View style={[isWide ? styles.infoColumnWide : styles.fullWidth, { gap: theme.spacing.sm }]}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="h2">{country.name.common}</AppText>
              <AppText variant="caption" tone="secondary">
                Capital: {capitalLabel} · Population: {populationLabel}
              </AppText>
            </View>

            <View
              style={[
                isWide ? styles.actionsRow : styles.actionsStack,
                { gap: theme.spacing.sm },
              ]}
            >
              <View style={isWide ? styles.actionFlex : styles.fullWidth}>
                <AppButton
                  label="Explore destination"
                  variant="primary"
                  trailingIcon="arrow-right"
                  fullWidth
                  accessibilityLabel={`Explore Destination of the Day: ${country.name.common}`}
                  onPress={() => onOpenDetails(country.code)}
                />
              </View>
              <View style={isWide ? styles.actionAuto : styles.fullWidth}>
                <AppButton
                  label="Surprise me"
                  variant="secondary"
                  leadingIcon="shuffle"
                  fullWidth={!isWide}
                  disabled={surpriseDisabled}
                  accessibilityLabel="Surprise me with a random country destination"
                  onPress={onSurpriseMe}
                />
              </View>
            </View>
          </View>
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  eyebrowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  bodyWide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bodyCompact: {
    flexDirection: 'column',
  },
  flagFrame: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  flagFrameWide: {
    width: 236,
    height: 148,
    flexShrink: 0,
  },
  flagFrameCompact: {
    width: '100%',
    height: 156,
  },
  infoColumnWide: {
    flex: 1,
    minWidth: 220,
  },
  fullWidth: {
    width: '100%',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  actionsStack: {
    flexDirection: 'column',
  },
  actionFlex: {
    flex: 1,
    minWidth: 180,
  },
  actionAuto: {
    flexShrink: 0,
  },
});
