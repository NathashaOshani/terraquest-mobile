import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import type { CountrySearchResult } from '@/features/search/searchTypes';
import { useAppTheme } from '@/theme/useAppTheme';

export interface SearchSuggestionsProps {
  suggestions: readonly CountrySearchResult[];
  onSelectSuggestion: (code: CountryCode, countryName: string) => void;
}

/**
 * Compact smart-suggestion list derived from the ranked search engine.
 * Selecting a suggestion records it in recent searches and navigates directly
 * to Country Details using only its ISO alpha-3 code.
 */
export function SearchSuggestions({
  suggestions,
  onSelectSuggestion,
}: SearchSuggestionsProps) {
  const theme = useAppTheme();

  if (suggestions.length === 0) {
    return null;
  }

  return (
    <AppCard padding="none" elevation="md" style={styles.card}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: theme.spacing.md,
            paddingVertical: theme.spacing.xs,
            borderBottomColor: theme.colors.border,
          },
        ]}
      >
        <AppText variant="overline" tone="muted">
          Quick matches
        </AppText>
      </View>

      {suggestions.map((entry, idx) => {
        const isLast = idx === suggestions.length - 1;
        const subtitle = entry.matchHint
          ? `${entry.country.region} · ${entry.matchHint}`
          : entry.country.capitals.length > 0
            ? `${entry.country.region} · ${entry.country.capitals[0]}`
            : entry.country.region;

        return (
          <Pressable
            key={entry.country.code}
            onPress={() => onSelectSuggestion(entry.country.code, entry.country.name.common)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${entry.country.name.common}, ${subtitle}`}
            style={({ pressed }) => [
              styles.row,
              {
                minHeight: theme.touchTargets.min,
                paddingHorizontal: theme.spacing.md,
                paddingVertical: theme.spacing.xs + 2,
                gap: theme.spacing.sm,
                backgroundColor: pressed ? theme.colors.primarySoft : theme.colors.surface,
                borderBottomColor: theme.colors.border,
                borderBottomWidth: isLast ? 0 : StyleSheet.hairlineWidth,
              },
            ]}
          >
            <AppIcon name="compass" size="sm" color={theme.colors.primary} />
            <View style={styles.flexShrink}>
              <AppText variant="bodyStrong" numberOfLines={1}>
                {entry.country.name.common}
              </AppText>
              <AppText variant="caption" tone="secondary" numberOfLines={1}>
                {subtitle}
              </AppText>
            </View>
            <AppText variant="caption" tone="muted">
              {entry.country.code}
            </AppText>
            <AppIcon name="chevron-right" size="xs" color={theme.colors.textMuted} />
          </Pressable>
        );
      })}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    overflow: 'hidden',
  },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
});
