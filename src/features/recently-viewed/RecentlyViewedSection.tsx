import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { CountryFlagImage } from '@/features/countries/CountryFlagImage';
import type { CountrySummary } from '@/features/countries/countryTypes';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useAppTheme } from '@/theme/useAppTheme';

interface RecentlyViewedSectionProps {
  countries: readonly CountrySummary[];
  onSelectCountry: (code: CountryCode) => void;
  onClearHistory: () => void;
  storageError?: string | null;
}

export function RecentlyViewedSection({
  countries,
  onSelectCountry,
  onClearHistory,
  storageError,
}: RecentlyViewedSectionProps) {
  const theme = useAppTheme();

  if (countries.length === 0 && !storageError) {
    return null;
  }

  return (
    <View style={{ gap: theme.spacing.xs }}>
      <View style={styles.headerRow}>
        <View style={styles.flexShrink}>
          <AppText variant="h3">Recently viewed</AppText>
          <AppText variant="caption" tone="muted">
            Pick up where you left off
          </AppText>
        </View>

        {countries.length > 0 ? (
          <AppButton
            label="Clear history"
            variant="ghost"
            accessibilityLabel="Clear recently viewed destinations history"
            onPress={onClearHistory}
          />
        ) : null}
      </View>

      {storageError ? (
        <AppText variant="caption" tone="warning" accessibilityRole="alert">
          {storageError}
        </AppText>
      ) : null}

      {countries.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[styles.scrollRow, { gap: theme.spacing.sm }]}
        >
          {countries.map((country) => (
            <Pressable
              key={country.code}
              accessibilityRole="button"
              accessibilityLabel={`Open recently viewed country ${country.name.common}`}
              onPress={() => onSelectCountry(country.code)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                  borderRadius: theme.radius.lg,
                  padding: theme.spacing.sm,
                  opacity: pressed ? 0.88 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.flagFrame,
                  {
                    backgroundColor: theme.colors.surfaceSubtle,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.sm,
                    padding: theme.spacing.xs,
                  },
                ]}
              >
                <CountryFlagImage flag={country.flag} code={country.code} />
              </View>
              <View style={{ gap: 2, marginTop: theme.spacing.xs }}>
                <AppText variant="label" numberOfLines={1}>
                  {country.name.common}
                </AppText>
                <AppText variant="caption" tone="secondary" numberOfLines={1}>
                  {country.region} · {country.code}
                </AppText>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  flexShrink: {
    flexShrink: 1,
  },
  scrollRow: {
    paddingVertical: 2,
  },
  card: {
    width: 152,
    borderWidth: 1,
  },
  flagFrame: {
    width: '100%',
    height: 84,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
