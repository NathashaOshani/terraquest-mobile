import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import { useAppTheme } from '@/theme/useAppTheme';

export interface RecentSearchesProps {
  items: readonly string[];
  onSelectTerm: (term: string) => void;
  onClearHistory: () => void;
  storageError?: string | null;
}

export function RecentSearches({
  items,
  onSelectTerm,
  onClearHistory,
  storageError,
}: RecentSearchesProps) {
  const theme = useAppTheme();

  if (items.length === 0 && !storageError) {
    return null;
  }

  return (
    <View style={[styles.container, { gap: theme.spacing.xs }]}>
      {items.length > 0 ? (
        <>
          <View style={styles.headerRow}>
            <View style={[styles.labelRow, { gap: theme.spacing.xxs + 2 }]}>
              <AppIcon name="clock" size="xs" color={theme.colors.textMuted} />
              <AppText variant="overline" tone="muted">
                Recent searches
              </AppText>
            </View>

            <Pressable
              onPress={onClearHistory}
              accessibilityRole="button"
              accessibilityLabel="Clear recent search history"
              style={({ pressed }) => [
                styles.clearButton,
                {
                  minHeight: theme.touchTargets.min,
                  paddingHorizontal: theme.spacing.xs,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <AppText variant="caption" tone="accent">
                Clear history
              </AppText>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[styles.chipRow, { gap: theme.spacing.xs }]}
          >
            {items.map((term) => (
              <FilterChip
                key={term}
                label={term}
                icon="clock"
                onPress={() => onSelectTerm(term)}
                accessibilityLabel={`Search again for ${term}`}
              />
            ))}
          </ScrollView>
        </>
      ) : null}

      {storageError ? (
        <AppText variant="caption" tone="warning" accessibilityRole="alert">
          {storageError}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearButton: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
