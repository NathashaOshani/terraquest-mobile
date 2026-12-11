import { ScrollView, StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { FilterChip } from '@/components/ui/FilterChip';
import type { CountryRegion } from '@/features/countries/countryTypes';
import type { RegionFilter, SearchSortOption } from '@/features/search/searchTypes';
import { useAppTheme } from '@/theme/useAppTheme';

export interface SearchFiltersProps {
  availableRegions: readonly CountryRegion[];
  selectedRegion: RegionFilter;
  onSelectRegion: (region: RegionFilter) => void;
  savedOnly: boolean;
  onToggleSavedOnly: () => void;
  savedCount: number;
  sortBy: SearchSortOption;
  onSelectSort: (sort: SearchSortOption) => void;
  hasActiveQuery: boolean;
  hasActiveFilters: boolean;
  onResetAll: () => void;
}

const SORT_OPTIONS: { value: SearchSortOption; label: string; requiresQuery?: boolean }[] = [
  { value: 'relevance', label: 'Relevance', requiresQuery: true },
  { value: 'name_asc', label: 'Name A–Z' },
  { value: 'name_desc', label: 'Name Z–A' },
  { value: 'population_desc', label: 'Population: High' },
  { value: 'population_asc', label: 'Population: Low' },
];

export function SearchFilters({
  availableRegions,
  selectedRegion,
  onSelectRegion,
  savedOnly,
  onToggleSavedOnly,
  savedCount,
  sortBy,
  onSelectSort,
  hasActiveQuery,
  hasActiveFilters,
  onResetAll,
}: SearchFiltersProps) {
  const theme = useAppTheme();

  const visibleSortOptions = SORT_OPTIONS.filter(
    (option) => !option.requiresQuery || hasActiveQuery,
  );

  const effectiveSortValue: SearchSortOption =
    !hasActiveQuery && sortBy === 'relevance' ? 'name_asc' : sortBy;

  return (
    <View style={[styles.container, { gap: theme.spacing.sm }]}>
      {/* Region Filter Chips */}
      <View style={{ gap: theme.spacing.xxs + 2 }}>
        <AppText variant="overline" tone="muted">
          Region
        </AppText>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.chipRow, { gap: theme.spacing.xs }]}
        >
          <FilterChip
            label="All"
            selected={selectedRegion === 'ALL'}
            onPress={() => onSelectRegion('ALL')}
            accessibilityLabel="Filter by all regions"
          />
          {availableRegions.map((region) => (
            <FilterChip
              key={region}
              label={region}
              selected={selectedRegion === region}
              onPress={() => onSelectRegion(region)}
              accessibilityLabel={`Filter by ${region} region`}
            />
          ))}
        </ScrollView>
      </View>

      {/* Saved Only + Sort Controls */}
      <View style={{ gap: theme.spacing.xxs + 2 }}>
        <View style={styles.controlsHeader}>
          <AppText variant="overline" tone="muted">
            Filter & sort
          </AppText>
          {hasActiveFilters ? (
            <AppButton
              label="Clear all filters"
              variant="ghost"
              leadingIcon="rotate-ccw"
              onPress={onResetAll}
              accessibilityLabel="Clear search and reset all filters"
            />
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.chipRow, { gap: theme.spacing.xs }]}
        >
          <FilterChip
            label={savedCount > 0 ? `Saved only (${savedCount})` : 'Saved only'}
            icon="heart"
            selected={savedOnly}
            onPress={onToggleSavedOnly}
            accessibilityLabel="Show saved favourite countries only"
          />

          {visibleSortOptions.map((option) => (
            <FilterChip
              key={option.value}
              label={option.label}
              selected={effectiveSortValue === option.value}
              onPress={() => onSelectSort(option.value)}
              accessibilityLabel={`Sort countries by ${option.label}`}
            />
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
});
