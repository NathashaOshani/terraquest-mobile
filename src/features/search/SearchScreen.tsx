import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { useGetCountriesQuery } from '@/features/countries/countriesEndpoints';
import { CountryCard } from '@/features/countries/CountryCard';
import { CountryCardSkeletonGrid } from '@/features/countries/CountryCardSkeleton';
import {
  buildCountryGridItems,
  type CountryGridItem,
} from '@/features/countries/countryFormatters';
import { buildCountryDetailsHref } from '@/features/countries/countryRouteParams';
import { FavouriteButton } from '@/features/favourites/FavouriteButton';
import { selectFavouriteCount } from '@/features/favourites/favouritesSlice';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { RecentSearches } from '@/features/search/RecentSearches';
import { SearchBar } from '@/features/search/SearchBar';
import { SearchFilters } from '@/features/search/SearchFilterBar';
import { parseSearchRegionParam } from '@/features/search/searchRouteParams';
import { SearchSuggestions } from '@/features/search/SearchSuggestions';
import { useCountrySearch } from '@/features/search/useCountrySearch';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { normalizeApiError } from '@/services/api/apiConfig';
import { useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ region?: string; req?: string }>();
  const theme = useAppTheme();
  const savedCount = useAppSelector(selectFavouriteCount);
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();

  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const lastAppliedParamKeyRef = useRef<string | null>(null);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetCountriesQuery();
  const allCountries = useMemo(() => data ?? [], [data]);
  const hasCachedCountries = allCountries.length > 0;
  const isInitialLoading = isLoading && !hasCachedCountries;
  const isBackgroundRefreshing = isFetching && !isLoading;
  const isInitialError = isError && !hasCachedCountries;

  const {
    inputQuery,
    setInputQuery,
    isDebouncing,
    region,
    setRegion,
    savedOnly,
    setSavedOnly,
    sortBy,
    setSortBy,
    availableRegions,
    countriesResult,
    suggestions,
    recentSearches,
    historyStorageError,
    recordRecentSearch,
    clearRecentSearches,
    clearSearch,
    resetAllFilters,
    hasActiveQuery,
    hasDebouncedQuery,
    hasActiveFilters,
  } = useCountrySearch(allCountries);

  // Apply validated incoming region param from Discover's Explore by Region.
  const incomingRegionKey = params.region ? `${params.region}:${params.req ?? ''}` : null;
  useEffect(() => {
    if (!incomingRegionKey || incomingRegionKey === lastAppliedParamKeyRef.current) {
      return;
    }
    lastAppliedParamKeyRef.current = incomingRegionKey;
    const validated = parseSearchRegionParam(params.region);
    setRegion(validated);
  }, [incomingRegionKey, params.region, setRegion]);

  const numColumns = isDesktop ? 3 : isTablet ? 2 : 1;
  const gridItems = useMemo(
    () => buildCountryGridItems(countriesResult, numColumns),
    [countriesResult, numColumns],
  );
  const isNoSearchMatches = hasCachedCountries && countriesResult.length === 0;

  const activeFilterCount =
    (region !== 'ALL' ? 1 : 0) +
    (savedOnly ? 1 : 0) +
    (sortBy !== 'relevance' && sortBy !== 'name_asc' ? 1 : 0);

  const handleOpenCountry = useCallback(
    (code: CountryCode) => {
      const href = buildCountryDetailsHref(code);
      if (href) {
        router.push(href);
      }
    },
    [router],
  );

  const handleSelectSuggestion = useCallback(
    (code: CountryCode, countryName: string) => {
      recordRecentSearch(countryName);
      setIsSearchFocused(false);
      handleOpenCountry(code);
    },
    [handleOpenCountry, recordRecentSearch],
  );

  const handleSubmitSearch = useCallback(() => {
    if (inputQuery.trim().length > 0) {
      recordRecentSearch(inputQuery);
    }
    setIsSearchFocused(false);
  }, [inputQuery, recordRecentSearch]);

  const handleSelectRecentSearch = useCallback(
    (term: string) => {
      setInputQuery(term);
      recordRecentSearch(term);
    },
    [recordRecentSearch, setInputQuery],
  );

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const renderCountryItem = useCallback(
    ({ item }: { item: CountryGridItem }) => {
      if (item.kind === 'spacer') {
        return (
          <View
            style={styles.gridItem}
            pointerEvents="none"
            importantForAccessibility="no-hide-descendants"
          />
        );
      }

      return (
        <View style={numColumns > 1 ? styles.gridItem : styles.singleItem}>
          <CountryCard
            country={item.country}
            onPress={handleOpenCountry}
            actionSlot={
              <FavouriteButton
                countryCode={item.country.code}
                countryName={item.country.name.common}
                variant="icon"
              />
            }
          />
        </View>
      );
    },
    [handleOpenCountry, numColumns],
  );

  const renderItemSeparator = useCallback(
    () => <View style={{ height: theme.spacing.md }} />,
    [theme.spacing.md],
  );

  const showSuggestions = isSearchFocused && suggestions.length > 0 && hasDebouncedQuery;

  const listHeader = useMemo(() => {
    if (!showSuggestions && (hasActiveQuery || (recentSearches.length === 0 && !historyStorageError))) {
      return undefined;
    }

    return (
      <View style={{ gap: theme.spacing.sm, marginBottom: theme.spacing.md }}>
        {showSuggestions ? (
          <SearchSuggestions
            suggestions={suggestions}
            onSelectSuggestion={handleSelectSuggestion}
          />
        ) : null}

        {!hasActiveQuery ? (
          <RecentSearches
            items={recentSearches}
            onSelectTerm={handleSelectRecentSearch}
            onClearHistory={clearRecentSearches}
            storageError={historyStorageError}
          />
        ) : null}
      </View>
    );
  }, [
    clearRecentSearches,
    handleSelectRecentSearch,
    handleSelectSuggestion,
    hasActiveQuery,
    historyStorageError,
    recentSearches,
    showSuggestions,
    suggestions,
    theme.spacing.md,
    theme.spacing.sm,
  ]);

  const listEmpty = useMemo(() => {
    if (isInitialLoading) {
      return <CountryCardSkeletonGrid columns={numColumns} count={6} />;
    }

    if (isInitialError) {
      const normalized = normalizeApiError(error);
      return (
        <AppCard padding="lg" elevation="sm">
          <ErrorState
            title="Unable to load countries"
            message={normalized.message}
            retryLabel="Try again"
            onRetry={handleRefresh}
          />
        </AppCard>
      );
    }

    if (isNoSearchMatches) {
      const description =
        savedOnly && savedCount === 0
          ? 'You have not saved any countries yet. Turn off "Saved only" or tap the heart icon on destinations to build your collection.'
          : 'Try another country name, capital city, ISO code or adjust your filters.';

      return (
        <AppCard padding="lg" elevation="sm">
          <EmptyState
            icon="search"
            title="No destinations found."
            description={description}
            actionLabel="Reset all filters"
            onAction={resetAllFilters}
          />
        </AppCard>
      );
    }

    return undefined;
  }, [
    error,
    handleRefresh,
    isInitialError,
    isInitialLoading,
    isNoSearchMatches,
    numColumns,
    resetAllFilters,
    savedCount,
    savedOnly,
  ]);

  const resultsSubtitle = isInitialLoading
    ? 'Loading destinations...'
    : hasActiveFilters
      ? `Showing ${countriesResult.length} of ${allCountries.length} destinations`
      : `${allCountries.length} destinations available`;

  return (
    <ScreenContainer scrollable={false} edges={['top', 'left', 'right']} contentStyle={styles.screenInner}>
      {/* Sticky Search Header — stays accessible while scrolling results */}
      <View
        style={[
          styles.stickyHeader,
          {
            backgroundColor: theme.colors.background,
            borderBottomColor: theme.colors.border,
            paddingTop: theme.spacing.sm,
            paddingBottom: theme.spacing.sm,
            gap: theme.spacing.sm,
          },
        ]}
      >
        <View style={styles.titleRow}>
          <View style={styles.flexShrink}>
            <AppText variant="h2">Search destinations</AppText>
            <AppText variant="caption" tone="secondary">
              {resultsSubtitle}
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: filtersExpanded }}
            accessibilityLabel={
              activeFilterCount > 0
                ? `Filters, ${activeFilterCount} active. ${filtersExpanded ? 'Collapse' : 'Expand'} filter options.`
                : `${filtersExpanded ? 'Collapse' : 'Expand'} search filters`
            }
            onPress={() => setFiltersExpanded((prev) => !prev)}
            style={({ pressed }) => [
              styles.filterButton,
              {
                backgroundColor:
                  filtersExpanded || activeFilterCount > 0
                    ? theme.colors.primary
                    : theme.colors.surface,
                borderColor:
                  filtersExpanded || activeFilterCount > 0
                    ? theme.colors.primary
                    : theme.colors.borderStrong,
                borderRadius: theme.radius.md,
                paddingHorizontal: theme.spacing.sm,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <AppIcon
              name="sliders"
              size="sm"
              color={
                filtersExpanded || activeFilterCount > 0
                  ? theme.colors.onPrimary
                  : theme.colors.textPrimary
              }
            />
            <AppText
              variant="label"
              style={{
                color:
                  filtersExpanded || activeFilterCount > 0
                    ? theme.colors.onPrimary
                    : theme.colors.textPrimary,
              }}
            >
              {activeFilterCount > 0 ? `Filters (${activeFilterCount})` : 'Filters'}
            </AppText>
          </Pressable>
        </View>

        <SearchBar
          value={inputQuery}
          onChangeText={setInputQuery}
          onClear={clearSearch}
          onSubmit={handleSubmitSearch}
          onFocusChange={setIsSearchFocused}
          isDebouncing={isDebouncing}
          disabled={isInitialLoading}
        />

        {/* Compact active filter summary when panel is collapsed */}
        {!filtersExpanded && (region !== 'ALL' || savedOnly || sortBy !== 'name_asc') ? (
          <View style={[styles.activeSummaryRow, { gap: theme.spacing.xs }]}>
            {region !== 'ALL' ? (
              <View
                style={[
                  styles.summaryPill,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <AppText variant="caption" tone="accent">
                  Region: {region}
                </AppText>
              </View>
            ) : null}
            {savedOnly ? (
              <View
                style={[
                  styles.summaryPill,
                  {
                    backgroundColor: theme.colors.primarySoft,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                <AppText variant="caption" tone="accent">
                  Saved only
                </AppText>
              </View>
            ) : null}
            {hasActiveFilters ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Clear all search filters"
                onPress={resetAllFilters}
                style={({ pressed }) => [styles.inlineReset, { opacity: pressed ? 0.7 : 1 }]}
              >
                <AppText variant="caption" tone="accent">
                  Clear all
                </AppText>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {/* Collapsible Advanced Filters Panel */}
        {filtersExpanded && hasCachedCountries ? (
          <AppCard padding={isSmallMobile ? 'sm' : 'md'} elevation="sm">
            <View style={{ gap: theme.spacing.sm }}>
              <SearchFilters
                availableRegions={availableRegions}
                selectedRegion={region}
                onSelectRegion={setRegion}
                savedOnly={savedOnly}
                onToggleSavedOnly={() => setSavedOnly((prev) => !prev)}
                savedCount={savedCount}
                sortBy={sortBy}
                onSelectSort={setSortBy}
                hasActiveQuery={hasDebouncedQuery}
                hasActiveFilters={hasActiveFilters}
                onResetAll={resetAllFilters}
              />
              <View style={styles.doneRow}>
                <AppButton
                  label="Done"
                  variant="primary"
                  onPress={() => setFiltersExpanded(false)}
                />
              </View>
            </View>
          </AppCard>
        ) : null}
      </View>

      {/* Single Virtualized Results List */}
      <FlatList
        key={`search-grid-${numColumns}`}
        data={gridItems}
        keyExtractor={(item) => item.key}
        renderItem={renderCountryItem}
        numColumns={numColumns}
        columnWrapperStyle={
          numColumns > 1 ? [styles.columnRow, { gap: theme.spacing.md }] : undefined
        }
        ItemSeparatorComponent={renderItemSeparator}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.listContent,
          { paddingTop: theme.spacing.md, paddingBottom: theme.spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={isBackgroundRefreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenInner: {
    flex: 1,
    paddingVertical: 0,
  },
  stickyHeader: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flexShrink: {
    flexShrink: 1,
    minWidth: 0,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 48,
    borderWidth: 1,
    flexShrink: 0,
  },
  activeSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  summaryPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  inlineReset: {
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  doneRow: {
    alignItems: 'flex-end',
  },
  listContent: {
    flexGrow: 1,
  },
  columnRow: {
    alignItems: 'stretch',
  },
  gridItem: {
    flex: 1,
    minWidth: 0,
  },
  singleItem: {
    width: '100%',
  },
});
