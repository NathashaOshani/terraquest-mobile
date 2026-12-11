import { useRouter } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { logoutSession } from '@/features/auth/authSessionManager';
import { selectAuthUser } from '@/features/auth/authSlice';
import { useGetCountriesQuery } from '@/features/countries/countriesEndpoints';
import { CountryCard } from '@/features/countries/CountryCard';
import { CountryCardSkeletonGrid } from '@/features/countries/CountryCardSkeleton';
import {
  buildCountryGridItems,
  getDistinctRegionCount,
  getUserInitials,
  type CountryGridItem,
} from '@/features/countries/countryFormatters';
import { buildCountryDetailsHref } from '@/features/countries/countryRouteParams';
import { DestinationOfTheDayCard } from '@/features/countries/DestinationOfTheDayCard';
import {
  buildRegionExploreItems,
  selectDestinationOfTheDay,
  selectSurpriseCountry,
} from '@/features/countries/discoverHelpers';
import { ExploreByRegionSection } from '@/features/countries/ExploreByRegionSection';
import { FavouriteButton } from '@/features/favourites/FavouriteButton';
import { selectFavouriteCount } from '@/features/favourites/favouritesSlice';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { resolveRecentlyViewedCountries } from '@/features/recently-viewed/recentlyViewedHelpers';
import { RecentlyViewedSection } from '@/features/recently-viewed/RecentlyViewedSection';
import {
  clearRecentlyViewed,
  selectRecentlyViewedIds,
  selectRecentlyViewedStorageError,
} from '@/features/recently-viewed/recentlyViewedSlice';
import { RecentSearches } from '@/features/search/RecentSearches';
import { SearchBar } from '@/features/search/SearchBar';
import { SearchFilters } from '@/features/search/SearchFilterBar';
import { SearchSuggestions } from '@/features/search/SearchSuggestions';
import { useCountrySearch } from '@/features/search/useCountrySearch';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { normalizeApiError } from '@/services/api/apiConfig';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function DiscoverScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const user = useAppSelector(selectAuthUser);
  const savedCount = useAppSelector(selectFavouriteCount);
  const recentlyViewedIds = useAppSelector(selectRecentlyViewedIds);
  const recentlyViewedStorageError = useAppSelector(selectRecentlyViewedStorageError);
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const lastSurpriseCodeRef = useRef<CountryCode | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutWarning, setLogoutWarning] = useState<string | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const { data, isLoading, isFetching, isError, isSuccess, error, refetch } =
    useGetCountriesQuery();

  const allCountries = useMemo(() => data ?? [], [data]);
  const hasCachedCountries = allCountries.length > 0;
  const isInitialLoading = isLoading && !hasCachedCountries;
  const isBackgroundRefreshing = isFetching && !isLoading;
  const isInitialError = isError && !hasCachedCountries;
  const hasRefreshError = isError && hasCachedCountries;
  const isGenuineEmptyCatalog = isSuccess && !hasCachedCountries && !isFetching;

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

  const numColumns = isDesktop ? 3 : isTablet ? 2 : 1;
  const gridItems = useMemo(
    () => buildCountryGridItems(countriesResult, numColumns),
    [countriesResult, numColumns],
  );
  const regionCount = useMemo(() => getDistinctRegionCount(allCountries), [allCountries]);
  const isNoSearchMatches = hasCachedCountries && countriesResult.length === 0;

  const destinationOfTheDay = useMemo(
    () => selectDestinationOfTheDay(allCountries),
    [allCountries],
  );
  const regionExploreItems = useMemo(
    () => buildRegionExploreItems(allCountries),
    [allCountries],
  );
  const recentlyViewedCountries = useMemo(
    () => resolveRecentlyViewedCountries(recentlyViewedIds, allCountries),
    [recentlyViewedIds, allCountries],
  );

  const firstName = user?.firstName?.trim() || user?.username || 'Explorer';
  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Explorer';
  const userInitials = getUserInitials(user?.firstName, user?.lastName, user?.username);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setLogoutWarning(null);
    try {
      const result = await logoutSession(dispatch);
      if (!result.ok) {
        setLogoutWarning(result.message);
      }
    } finally {
      setIsLoggingOut(false);
    }
  }, [dispatch, isLoggingOut]);

  const handleOpenCountry = useCallback(
    (code: CountryCode) => {
      const href = buildCountryDetailsHref(code);
      if (href) {
        router.push(href);
      }
    },
    [router],
  );

  const handleOpenProfile = useCallback(() => {
    router.push('/(app)/profile');
  }, [router]);

  const handleSurpriseMe = useCallback(() => {
    const picked = selectSurpriseCountry(allCountries, lastSurpriseCodeRef.current);
    if (!picked) {
      return;
    }
    lastSurpriseCodeRef.current = picked.code;
    handleOpenCountry(picked.code);
  }, [allCountries, handleOpenCountry]);

  const handleClearRecentlyViewed = useCallback(() => {
    dispatch(clearRecentlyViewed());
  }, [dispatch]);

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
    const errorInfo = hasRefreshError ? normalizeApiError(error) : null;

    const resultsSubtitle = isInitialLoading
      ? 'Fetching live destination catalog...'
      : isInitialError
        ? 'Unable to load destinations'
        : hasActiveFilters
          ? `Showing ${countriesResult.length} of ${allCountries.length} destinations`
          : `${allCountries.length} destinations · Alphabetical`;

    return (
      <View style={[styles.headerStack, { gap: theme.spacing.md, marginBottom: theme.spacing.md }]}>
        {/* A. Application Header with Personalized Greeting & Profile Entry */}
        <AppCard padding="md" elevation="sm">
          <View style={[styles.userHeaderRow, { gap: theme.spacing.sm }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Open profile for ${displayName}`}
              onPress={handleOpenProfile}
              style={({ pressed }) => [
                styles.brandCluster,
                styles.profileEntryButton,
                {
                  gap: theme.spacing.sm,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.brandBadge,
                  {
                    backgroundColor: theme.brand.primary,
                    borderRadius: theme.radius.md,
                  },
                ]}
              >
                <AppIcon name="compass" size="md" color={theme.brand.accent} />
              </View>
              <View style={styles.flexShrink}>
                <AppText variant="overline" tone="accent">
                  TerraQuest
                </AppText>
                <View style={[styles.userNameRow, { gap: theme.spacing.xs }]}>
                  <View
                    style={[
                      styles.initialsAvatar,
                      {
                        backgroundColor: theme.colors.primarySoft,
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.pill,
                      },
                    ]}
                  >
                    <AppText variant="overline" tone="accent">
                      {userInitials}
                    </AppText>
                  </View>
                  <AppText variant="h3" numberOfLines={1} style={styles.flexShrink}>
                    Welcome back, {firstName}
                  </AppText>
                </View>
              </View>
            </Pressable>

            <View style={[styles.headerActionsRow, { gap: theme.spacing.xs }]}>
              <AppButton
                label="Profile"
                variant="secondary"
                leadingIcon="user"
                accessibilityLabel="Open account profile"
                onPress={handleOpenProfile}
              />
              <AppButton
                label={isLoggingOut ? 'Signing out...' : 'Sign out'}
                variant="ghost"
                leadingIcon="log-out"
                loading={isLoggingOut}
                disabled={isLoggingOut}
                accessibilityLabel="Sign out of TerraQuest"
                onPress={() => void handleLogout()}
              />
            </View>
          </View>
        </AppCard>

        {logoutWarning ? (
          <AppCard
            padding="sm"
            elevation="none"
            style={{
              backgroundColor: theme.colors.warningSurface,
              borderColor: theme.brand.secondaryAccent,
            }}
          >
            <AppText variant="caption" tone="warning" accessibilityRole="alert">
              {logoutWarning}
            </AppText>
          </AppCard>
        ) : null}

        {/* B. Compact Discovery Hero & Dynamic Summary */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.brand.primary,
              borderRadius: theme.radius.xl,
              padding: isSmallMobile ? theme.spacing.md : theme.spacing.lg,
              gap: theme.spacing.md,
            },
          ]}
        >
          <View style={{ gap: theme.spacing.xxs + 2 }}>
            <AppText variant="overline" style={{ color: theme.brand.secondaryAccent }}>
              Discover Beyond Borders
            </AppText>
            <AppText variant={isSmallMobile ? 'h1' : 'display'} style={{ color: '#FFFFFF' }}>
              A world waiting to be discovered.
            </AppText>
            <AppText variant="body" style={{ color: '#D3ECE2' }}>
              Explore countries, cultures and new horizons.
            </AppText>
          </View>

          <View
            style={[
              styles.summaryRow,
              {
                borderTopColor: 'rgba(105, 198, 160, 0.25)',
                paddingTop: theme.spacing.sm,
                gap: theme.spacing.md,
              },
            ]}
          >
            <View style={[styles.summaryStat, { gap: theme.spacing.xs }]}>
              <AppIcon name="globe" size="sm" color={theme.brand.accent} />
              <AppText variant="label" style={{ color: '#FFFFFF' }}>
                {isInitialLoading
                  ? 'Loading...'
                  : hasCachedCountries
                    ? `${allCountries.length} Destinations`
                    : '— Destinations'}
              </AppText>
            </View>

            <View style={[styles.summaryStat, { gap: theme.spacing.xs }]}>
              <AppIcon name="map" size="sm" color={theme.brand.secondaryAccent} />
              <AppText variant="label" style={{ color: '#FFFFFF' }}>
                {isInitialLoading
                  ? 'Loading...'
                  : hasCachedCountries
                    ? `${regionCount} Regions`
                    : '— Regions'}
              </AppText>
            </View>
          </View>
        </View>

        {/* C. Smart Search & Filters Panel */}
        <AppCard padding={isSmallMobile ? 'sm' : 'md'} elevation="sm">
          <View style={{ gap: theme.spacing.md }}>
            <SearchBar
              value={inputQuery}
              onChangeText={setInputQuery}
              onClear={clearSearch}
              onSubmit={handleSubmitSearch}
              onFocusChange={setIsSearchFocused}
              isDebouncing={isDebouncing}
              disabled={isInitialLoading}
            />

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

            {hasCachedCountries ? (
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
            ) : null}
          </View>
        </AppCard>

        {/* D. Curated Discovery Sections (hidden when active search/filters are applied; placed below SearchBar to avoid layout shift) */}
        {!hasActiveFilters && hasCachedCountries && destinationOfTheDay ? (
          <DestinationOfTheDayCard
            country={destinationOfTheDay}
            onOpenDetails={handleOpenCountry}
            onSurpriseMe={handleSurpriseMe}
            surpriseDisabled={allCountries.length === 0 || isInitialLoading}
          />
        ) : null}

        {!hasActiveFilters && hasCachedCountries && regionExploreItems.length > 0 ? (
          <ExploreByRegionSection
            items={regionExploreItems}
            selectedRegion={region}
            onSelectRegion={setRegion}
          />
        ) : null}

        {!hasActiveFilters && hasCachedCountries ? (
          <RecentlyViewedSection
            countries={recentlyViewedCountries}
            onSelectCountry={handleOpenCountry}
            onClearHistory={handleClearRecentlyViewed}
            storageError={recentlyViewedStorageError}
          />
        ) : null}

        {/* Non-blocking background refresh error banner */}
        {errorInfo ? (
          <AppCard
            padding="sm"
            elevation="none"
            style={{
              backgroundColor: theme.colors.errorSurface,
              borderColor: theme.colors.error,
            }}
          >
            <View
              style={[
                isWide ? styles.refreshErrorRowWide : styles.verticalStack,
                { gap: theme.spacing.sm },
              ]}
            >
              <View
                style={[
                  styles.refreshErrorTextRow,
                  isWide && styles.rowTextBlock,
                  { gap: theme.spacing.xs },
                ]}
              >
                <AppIcon name="alert-circle" size="sm" color={theme.colors.error} />
                <AppText variant="caption" tone="error" style={styles.flexShrink}>
                  Refresh failed: {errorInfo.message}
                </AppText>
              </View>
              <AppButton
                label="Retry"
                variant="secondary"
                leadingIcon="refresh-cw"
                fullWidth={!isWide}
                onPress={handleRefresh}
              />
            </View>
          </AppCard>
        ) : null}

        {/* D. Country List Section Heading */}
        <View style={[styles.sectionHeaderRow, { gap: theme.spacing.sm }]}>
          <View style={styles.flexShrink}>
            <AppText variant="h2">
              {hasActiveFilters ? 'Matching destinations' : 'Explore countries'}
            </AppText>
            <AppText variant="caption" tone="secondary">
              {resultsSubtitle}
            </AppText>
          </View>

          <AppButton
            label={isBackgroundRefreshing ? 'Refreshing...' : 'Refresh'}
            variant="ghost"
            leadingIcon="refresh-cw"
            loading={isBackgroundRefreshing}
            disabled={isInitialLoading || isBackgroundRefreshing}
            accessibilityLabel="Refresh countries list"
            onPress={handleRefresh}
          />
        </View>
      </View>
    );
  }, [
    allCountries.length,
    availableRegions,
    clearRecentSearches,
    clearSearch,
    countriesResult.length,
    destinationOfTheDay,
    displayName,
    error,
    firstName,
    handleClearRecentlyViewed,
    handleLogout,
    handleOpenCountry,
    handleOpenProfile,
    handleRefresh,
    handleSelectRecentSearch,
    handleSelectSuggestion,
    handleSubmitSearch,
    handleSurpriseMe,
    hasActiveFilters,
    hasActiveQuery,
    hasCachedCountries,
    hasDebouncedQuery,
    hasRefreshError,
    historyStorageError,
    inputQuery,
    isBackgroundRefreshing,
    isDebouncing,
    isInitialError,
    isInitialLoading,
    isLoggingOut,
    isSmallMobile,
    isWide,
    logoutWarning,
    recentSearches,
    recentlyViewedCountries,
    recentlyViewedStorageError,
    region,
    regionCount,
    regionExploreItems,
    resetAllFilters,
    savedCount,
    savedOnly,
    setInputQuery,
    setRegion,
    setSavedOnly,
    setSortBy,
    showSuggestions,
    sortBy,
    suggestions,
    theme,
    userInitials,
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

    if (isGenuineEmptyCatalog) {
      return (
        <AppCard padding="lg" elevation="sm">
          <EmptyState
            icon="globe"
            title="No destinations available"
            description="No country records were returned right now. Refresh to check again."
            actionLabel="Refresh"
            onAction={handleRefresh}
          />
        </AppCard>
      );
    }

    if (isNoSearchMatches) {
      const description =
        savedOnly && savedCount === 0
          ? 'You have not saved any countries yet. Turn off "Saved only" or tap the heart icon on destinations to build your collection.'
          : 'Try another country name, capital city or adjust your filters.';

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
    isGenuineEmptyCatalog,
    isInitialError,
    isInitialLoading,
    isNoSearchMatches,
    numColumns,
    resetAllFilters,
    savedCount,
    savedOnly,
  ]);

  return (
    <ScreenContainer scrollable={false} edges={['top', 'left', 'right']} contentStyle={styles.screenInner}>
      <FlatList
        key={`countries-grid-${numColumns}`}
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
          { paddingBottom: theme.spacing.xxl },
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
  listContent: {
    paddingTop: 16,
    flexGrow: 1,
  },
  headerStack: {
    width: '100%',
  },
  userHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  brandCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 160,
  },
  profileEntryButton: {
    minHeight: 48,
  },
  headerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  brandBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  initialsAvatar: {
    width: 24,
    height: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  heroCard: {
    width: '100%',
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  summaryStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verticalStack: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 220,
  },
  refreshErrorRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  refreshErrorTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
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
