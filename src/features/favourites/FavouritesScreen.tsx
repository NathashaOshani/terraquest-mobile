import { useRouter } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { useGetCountriesQuery } from '@/features/countries/countriesEndpoints';
import { CountryCard } from '@/features/countries/CountryCard';
import { CountryCardSkeletonGrid } from '@/features/countries/CountryCardSkeleton';
import {
  buildCountryGridItems,
  type CountryGridItem,
} from '@/features/countries/countryFormatters';
import { buildCountryDetailsHref } from '@/features/countries/countryRouteParams';
import { FavouriteButton } from '@/features/favourites/FavouriteButton';
import { resolveSavedCountries } from '@/features/favourites/favouritesHelpers';
import {
  selectFavouriteIds,
  selectFavouritesStorageError,
  selectIsFavouritesHydrated,
} from '@/features/favourites/favouritesSlice';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { normalizeApiError } from '@/services/api/apiConfig';
import { useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function FavouritesScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const savedIds = useAppSelector(selectFavouriteIds);
  const isHydrated = useAppSelector(selectIsFavouritesHydrated);
  const storageError = useAppSelector(selectFavouritesStorageError);

  const {
    data: allCountries,
    isLoading: isCountriesLoading,
    isFetching: isCountriesFetching,
    isError: isCountriesError,
    error: countriesError,
    refetch,
  } = useGetCountriesQuery();

  const { resolved, missingCodes } = useMemo(
    () => resolveSavedCountries(savedIds, allCountries ?? []),
    [allCountries, savedIds],
  );

  const numColumns = isDesktop ? 3 : isTablet ? 2 : 1;
  const gridItems = useMemo(
    () => buildCountryGridItems(resolved, numColumns),
    [numColumns, resolved],
  );

  const isWaitingForCatalog = isHydrated && savedIds.length > 0 && isCountriesLoading && !allCountries;
  const isCatalogErrorNoData =
    isHydrated && savedIds.length > 0 && isCountriesError && resolved.length === 0;
  const hasRefreshError = isHydrated && resolved.length > 0 && isCountriesError;
  const isBackgroundRefreshing = isCountriesFetching && !isCountriesLoading;
  const isEmptyCollection = isHydrated && savedIds.length === 0;

  const handleOpenCountry = useCallback(
    (code: CountryCode) => {
      const href = buildCountryDetailsHref(code);
      if (href) {
        router.push(href);
      }
    },
    [router],
  );

  const handleExploreDiscover = useCallback(() => {
    router.navigate('/(app)/(tabs)');
  }, [router]);

  const handleRefresh = useCallback(() => {
    void refetch();
  }, [refetch]);

  const renderItem = useCallback(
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

  const savedCountLabel = !isHydrated
    ? 'Loading...'
    : savedIds.length === 1
      ? '1 Saved Destination'
      : `${savedIds.length} Saved Destinations`;

  const listHeader = useMemo(() => {
    const refreshErrorInfo = hasRefreshError ? normalizeApiError(countriesError) : null;

    return (
      <View style={[styles.headerStack, { gap: theme.spacing.md, marginBottom: theme.spacing.md }]}>
        {/* A. Collection Header */}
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
          <View style={[styles.heroTopRow, { gap: theme.spacing.sm }]}>
            <View
              style={[
                styles.heroBadge,
                {
                  backgroundColor: theme.brand.primaryDark,
                  borderColor: theme.brand.accent,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <AppIcon name="heart" size="md" color={theme.brand.accent} />
            </View>
            <View style={styles.flexShrink}>
              <AppText variant="overline" style={{ color: theme.brand.secondaryAccent }}>
                TerraQuest · Personal Collection
              </AppText>
              <AppText variant={isSmallMobile ? 'h1' : 'display'} style={{ color: '#FFFFFF' }}>
                Your collection.
              </AppText>
            </View>
          </View>

          <AppText variant="body" style={{ color: '#D3ECE2' }}>
            Keep the places you love close.
          </AppText>

          <View
            style={[
              styles.summaryRow,
              {
                borderTopColor: 'rgba(105, 198, 160, 0.25)',
                paddingTop: theme.spacing.sm,
                gap: theme.spacing.sm,
              },
            ]}
          >
            <View style={[styles.summaryStat, { gap: theme.spacing.xs }]}>
              <AppIcon name="bookmark" size="sm" color={theme.brand.accent} />
              <AppText variant="label" style={{ color: '#FFFFFF' }}>
                {savedCountLabel}
              </AppText>
            </View>
          </View>
        </View>

        {/* Device storage warning banner */}
        {storageError ? (
          <AppCard
            padding="sm"
            elevation="none"
            style={{
              backgroundColor: theme.colors.warningSurface,
              borderColor: theme.brand.secondaryAccent,
            }}
          >
            <View style={[styles.bannerRow, { gap: theme.spacing.xs }]}>
              <AppIcon name="alert-triangle" size="sm" color={theme.colors.warning} />
              <AppText
                variant="caption"
                tone="warning"
                accessibilityRole="alert"
                style={styles.flexShrink}
              >
                {storageError}
              </AppText>
            </View>
          </AppCard>
        ) : null}

        {/* Non-blocking background refresh error */}
        {refreshErrorInfo ? (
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
                isWide ? styles.rowBetweenWide : styles.verticalStack,
                { gap: theme.spacing.sm },
              ]}
            >
              <View
                style={[
                  styles.bannerRow,
                  isWide && styles.rowTextBlock,
                  { gap: theme.spacing.xs },
                ]}
              >
                <AppIcon name="alert-circle" size="sm" color={theme.colors.error} />
                <AppText variant="caption" tone="error" style={styles.flexShrink}>
                  Refresh failed: {refreshErrorInfo.message}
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

        {/* Partial metadata notice (preserves saved IDs without deleting them) */}
        {isHydrated && resolved.length > 0 && missingCodes.length > 0 ? (
          <AppCard
            padding="sm"
            elevation="none"
            style={{
              backgroundColor: theme.colors.warningSurface,
              borderColor: theme.brand.secondaryAccent,
            }}
          >
            <View style={[styles.bannerRow, { gap: theme.spacing.xs }]}>
              <AppIcon name="info" size="sm" color={theme.colors.warning} />
              <AppText variant="caption" tone="warning" style={styles.flexShrink}>
                Some saved codes ({missingCodes.join(', ')}) are temporarily unavailable in the
                catalog and remain safely preserved in your collection.
              </AppText>
            </View>
          </AppCard>
        ) : null}

        {/* Section heading when saved items exist */}
        {isHydrated && savedIds.length > 0 ? (
          <View style={[styles.sectionHeaderRow, { gap: theme.spacing.sm }]}>
            <View style={styles.flexShrink}>
              <AppText variant="h2">Saved countries</AppText>
              <AppText variant="caption" tone="secondary">
                Most recently saved first
              </AppText>
            </View>

            <AppButton
              label={isBackgroundRefreshing ? 'Refreshing...' : 'Refresh'}
              variant="ghost"
              leadingIcon="refresh-cw"
              loading={isBackgroundRefreshing}
              disabled={isWaitingForCatalog || isBackgroundRefreshing}
              accessibilityLabel="Refresh saved countries"
              onPress={handleRefresh}
            />
          </View>
        ) : null}
      </View>
    );
  }, [
    countriesError,
    handleRefresh,
    hasRefreshError,
    isBackgroundRefreshing,
    isHydrated,
    isSmallMobile,
    isWaitingForCatalog,
    isWide,
    missingCodes,
    resolved.length,
    savedCountLabel,
    savedIds.length,
    storageError,
    theme,
  ]);

  const listEmpty = useMemo(() => {
    if (!isHydrated) {
      return (
        <AppCard padding="lg" elevation="sm">
          <LoadingState compact message="Loading your saved collection..." />
        </AppCard>
      );
    }

    if (isEmptyCollection) {
      return (
        <AppCard padding="lg" elevation="sm">
          <EmptyState
            icon="heart"
            title="Your adventure starts here."
            description="Tap the heart icon on any country in Discover or Country Details to save destinations to your personal collection."
            actionLabel="Explore countries"
            onAction={handleExploreDiscover}
          />
        </AppCard>
      );
    }

    if (isWaitingForCatalog) {
      return (
        <CountryCardSkeletonGrid
          columns={numColumns}
          count={Math.min(Math.max(savedIds.length, 2), 6)}
        />
      );
    }

    if (isCatalogErrorNoData) {
      const normalized = normalizeApiError(countriesError);
      return (
        <AppCard padding="lg" elevation="sm">
          <ErrorState
            title="Could not load country details"
            message={`Your ${savedIds.length} saved destination(s) are safely preserved, but the catalog could not be loaded: ${normalized.message}`}
            retryLabel="Try again"
            onRetry={handleRefresh}
          />
        </AppCard>
      );
    }

    if (missingCodes.length > 0) {
      return (
        <AppCard padding="lg" elevation="sm">
          <EmptyState
            icon="info"
            title="Saved destinations temporarily unavailable"
            description={`Saved codes (${missingCodes.join(', ')}) are preserved in your collection, but could not be matched in the current catalog.`}
            actionLabel="Refresh catalog"
            onAction={handleRefresh}
          />
        </AppCard>
      );
    }

    return undefined;
  }, [
    countriesError,
    handleExploreDiscover,
    handleRefresh,
    isCatalogErrorNoData,
    isEmptyCollection,
    isHydrated,
    isWaitingForCatalog,
    missingCodes,
    numColumns,
    savedIds.length,
  ]);

  const listFooter = useMemo(() => {
    if (!isHydrated || resolved.length === 0) {
      return undefined;
    }

    return (
      <View style={{ marginTop: theme.spacing.lg }}>
        <AppCard padding="md" elevation="none" subtle>
          <View
            style={[
              isWide ? styles.rowBetweenWide : styles.verticalStack,
              { gap: theme.spacing.md },
            ]}
          >
            <View style={isWide ? styles.rowTextBlock : styles.fullWidthBlock}>
              <AppText variant="bodyStrong">Looking for more inspiration?</AppText>
              <AppText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                Browse the full country catalog on Discover to add more places.
              </AppText>
            </View>
            <AppButton
              label="Explore countries"
              variant="primary"
              leadingIcon="compass"
              fullWidth={!isWide}
              onPress={handleExploreDiscover}
            />
          </View>
        </AppCard>
      </View>
    );
  }, [handleExploreDiscover, isHydrated, isWide, resolved.length, theme.spacing.lg, theme.spacing.md]);

  return (
    <ScreenContainer scrollable={false} edges={['top', 'left', 'right']} contentStyle={styles.screenInner}>
      <FlatList
        key={`favourites-grid-${numColumns}`}
        data={isHydrated ? gridItems : []}
        keyExtractor={(item) => item.key}
        renderItem={renderItem}
        numColumns={numColumns}
        columnWrapperStyle={
          numColumns > 1 ? [styles.columnRow, { gap: theme.spacing.md }] : undefined
        }
        ItemSeparatorComponent={renderItemSeparator}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={listFooter}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: theme.spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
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
  heroCard: {
    width: '100%',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroBadge: {
    width: 44,
    height: 44,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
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
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  verticalStack: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  fullWidthBlock: {
    width: '100%',
  },
  rowTextBlock: {
    flex: 1,
    minWidth: 220,
  },
  rowBetweenWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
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
    flex: 1,
    minWidth: 0,
  },
});
