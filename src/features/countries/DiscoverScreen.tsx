import { useRouter } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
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
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { resolveRecentlyViewedCountries } from '@/features/recently-viewed/recentlyViewedHelpers';
import { RecentlyViewedSection } from '@/features/recently-viewed/RecentlyViewedSection';
import {
  clearRecentlyViewed,
  selectRecentlyViewedIds,
  selectRecentlyViewedStorageError,
} from '@/features/recently-viewed/recentlyViewedSlice';
import type { RegionFilter } from '@/features/search/searchTypes';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { normalizeApiError } from '@/services/api/apiConfig';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function DiscoverScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const user = useAppSelector(selectAuthUser);
  const recentlyViewedIds = useAppSelector(selectRecentlyViewedIds);
  const recentlyViewedStorageError = useAppSelector(selectRecentlyViewedStorageError);
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const lastSurpriseCodeRef = useRef<CountryCode | null>(null);

  const { data, isLoading, isFetching, isError, isSuccess, error, refetch } =
    useGetCountriesQuery();

  const allCountries = useMemo(() => data ?? [], [data]);
  const hasCachedCountries = allCountries.length > 0;
  const isInitialLoading = isLoading && !hasCachedCountries;
  const isBackgroundRefreshing = isFetching && !isLoading;
  const isInitialError = isError && !hasCachedCountries;
  const hasRefreshError = isError && hasCachedCountries;
  const isGenuineEmptyCatalog = isSuccess && !hasCachedCountries && !isFetching;

  const numColumns = isDesktop ? 3 : isTablet ? 2 : 1;
  const gridItems = useMemo(
    () => buildCountryGridItems(allCountries, numColumns),
    [allCountries, numColumns],
  );
  const regionCount = useMemo(() => getDistinctRegionCount(allCountries), [allCountries]);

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
  const userInitials = getUserInitials(user?.firstName, user?.lastName, user?.username);

  const handleOpenCountry = useCallback(
    (code: CountryCode) => {
      const href = buildCountryDetailsHref(code);
      if (href) {
        router.push(href);
      }
    },
    [router],
  );

  const handleOpenSearch = useCallback(() => {
    router.navigate('/(app)/(tabs)/search');
  }, [router]);

  const handleExploreRegion = useCallback(
    (selectedRegion: RegionFilter) => {
      router.navigate({
        pathname: '/(app)/(tabs)/search',
        params: {
          region: selectedRegion,
          req: String(Date.now()),
        },
      });
    },
    [router],
  );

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

  const listHeader = useMemo(() => {
    const errorInfo = hasRefreshError ? normalizeApiError(error) : null;

    return (
      <View style={[styles.headerStack, { gap: theme.spacing.md, marginBottom: theme.spacing.md }]}>
        {/* A. Compact Editorial Header & Personalized Greeting */}
        <View style={[styles.topGreetingRow, { gap: theme.spacing.sm }]}>
          <View style={[styles.brandCluster, { gap: theme.spacing.sm }]}>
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
              <AppText variant={isSmallMobile ? 'h2' : 'h1'} numberOfLines={1}>
                Welcome back, {firstName}
              </AppText>
            </View>
          </View>

          <View
            style={[
              styles.initialsAvatar,
              {
                backgroundColor: theme.colors.primarySoft,
                borderColor: theme.colors.border,
                borderRadius: theme.radius.pill,
              },
            ]}
            accessibilityLabel={`Signed in as ${firstName}`}
          >
            <AppText variant="label" tone="accent">
              {userInitials}
            </AppText>
          </View>
        </View>

        {/* B. Prominent Search Entry Point (navigates to dedicated Search tab) */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Search countries, capitals or ISO codes. Opens the Search tab."
          onPress={handleOpenSearch}
          style={({ pressed }) => [
            styles.searchPrompt,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.borderStrong,
              borderRadius: theme.radius.lg,
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.sm,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <AppIcon name="search" size="md" color={theme.colors.accentText} />
          <View style={styles.flexShrink}>
            <AppText variant="body" tone="secondary" numberOfLines={1}>
              Search country, capital or code...
            </AppText>
          </View>
          <View
            style={[
              styles.searchPromptBadge,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.pill,
              },
            ]}
          >
            <AppIcon name="sliders" size="xs" color={theme.colors.accentText} />
          </View>
        </Pressable>

        {/* C. Compact Live Catalog Banner */}
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.brand.primary,
              borderColor: theme.colors.border,
              borderRadius: theme.radius.xl,
              padding: isSmallMobile ? theme.spacing.md : theme.spacing.lg,
              gap: theme.spacing.sm,
            },
          ]}
        >
          <AppText variant="overline" style={{ color: theme.brand.secondaryAccent }}>
            Discover Beyond Borders
          </AppText>
          <AppText variant={isSmallMobile ? 'h2' : 'h1'} style={{ color: '#FFFFFF' }}>
            Where will your next journey take you?
          </AppText>
          <View style={[styles.summaryRow, { gap: theme.spacing.md }]}>
            <View style={[styles.summaryStat, { gap: theme.spacing.xs }]}>
              <AppIcon name="globe" size="sm" color={theme.brand.accent} />
              <AppText variant="caption" style={{ color: '#E8F4EE', fontWeight: '600' }}>
                {isInitialLoading
                  ? 'Loading...'
                  : hasCachedCountries
                    ? `${allCountries.length} Destinations`
                    : '— Destinations'}
              </AppText>
            </View>
            <View style={[styles.summaryStat, { gap: theme.spacing.xs }]}>
              <AppIcon name="map" size="sm" color={theme.brand.secondaryAccent} />
              <AppText variant="caption" style={{ color: '#E8F4EE', fontWeight: '600' }}>
                {isInitialLoading
                  ? 'Loading...'
                  : hasCachedCountries
                    ? `${regionCount} Regions`
                    : '— Regions'}
              </AppText>
            </View>
          </View>
        </View>

        {/* D. Photographic Destination of the Day + Surprise Me */}
        {hasCachedCountries && destinationOfTheDay ? (
          <DestinationOfTheDayCard
            country={destinationOfTheDay}
            onOpenDetails={handleOpenCountry}
            onSurpriseMe={handleSurpriseMe}
            surpriseDisabled={allCountries.length === 0 || isInitialLoading}
          />
        ) : null}

        {/* E. Explore by Region (navigates to Search tab with region pre-applied) */}
        {hasCachedCountries && regionExploreItems.length > 0 ? (
          <ExploreByRegionSection
            items={regionExploreItems}
            selectedRegion="ALL"
            onSelectRegion={handleExploreRegion}
          />
        ) : null}

        {/* F. Recently Viewed Destinations */}
        {hasCachedCountries ? (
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

        {/* G. Browse All Destinations Heading */}
        <View style={[styles.sectionHeaderRow, { gap: theme.spacing.sm }]}>
          <View style={styles.flexShrink}>
            <AppText variant="h2">Browse all destinations</AppText>
            <AppText variant="caption" tone="secondary">
              {isInitialLoading
                ? 'Fetching live destination catalog...'
                : isInitialError
                  ? 'Unable to load destinations'
                  : `${allCountries.length} countries · Alphabetical`}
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
    destinationOfTheDay,
    error,
    firstName,
    handleClearRecentlyViewed,
    handleExploreRegion,
    handleOpenCountry,
    handleOpenSearch,
    handleRefresh,
    handleSurpriseMe,
    hasCachedCountries,
    hasRefreshError,
    isBackgroundRefreshing,
    isInitialError,
    isInitialLoading,
    isSmallMobile,
    isWide,
    recentlyViewedCountries,
    recentlyViewedStorageError,
    regionCount,
    regionExploreItems,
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

    return undefined;
  }, [error, handleRefresh, isGenuineEmptyCatalog, isInitialError, isInitialLoading, numColumns]);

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
    paddingTop: 14,
    flexGrow: 1,
  },
  headerStack: {
    width: '100%',
  },
  topGreetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  brandBadge: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  initialsAvatar: {
    width: 40,
    height: 40,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  searchPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderWidth: 1,
  },
  searchPromptBadge: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 'auto',
    flexShrink: 0,
  },
  heroCard: {
    width: '100%',
    borderWidth: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  summaryStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  refreshErrorRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  verticalStack: {
    flexDirection: 'column',
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 220,
  },
  refreshErrorTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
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
  flexShrink: {
    flexShrink: 1,
    minWidth: 0,
  },
});
