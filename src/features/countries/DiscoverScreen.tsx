import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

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
import { FavouriteButton } from '@/features/favourites/FavouriteButton';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { normalizeApiError } from '@/services/api/apiConfig';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function DiscoverScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const user = useAppSelector(selectAuthUser);
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutWarning, setLogoutWarning] = useState<string | null>(null);

  const { data, isLoading, isFetching, isError, isSuccess, error, refetch } =
    useGetCountriesQuery();

  const countries = useMemo(() => data ?? [], [data]);
  const hasCachedCountries = countries.length > 0;
  const isInitialLoading = isLoading && !hasCachedCountries;
  const isBackgroundRefreshing = isFetching && !isLoading;
  const isInitialError = isError && !hasCachedCountries;
  const hasRefreshError = isError && hasCachedCountries;
  const isGenuineEmpty = isSuccess && !hasCachedCountries && !isFetching;

  const numColumns = isDesktop ? 3 : isTablet ? 2 : 1;
  const gridItems = useMemo(
    () => buildCountryGridItems(countries, numColumns),
    [countries, numColumns],
  );
  const regionCount = useMemo(() => getDistinctRegionCount(countries), [countries]);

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

  const listHeader = useMemo(() => {
    const errorInfo = hasRefreshError ? normalizeApiError(error) : null;

    return (
      <View style={[styles.headerStack, { gap: theme.spacing.md, marginBottom: theme.spacing.md }]}>
        {/* A. Application Header */}
        <AppCard padding="md" elevation="sm">
          <View style={[styles.userHeaderRow, { gap: theme.spacing.sm }]}>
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
                    {displayName}
                  </AppText>
                </View>
              </View>
            </View>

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
                    ? `${countries.length} Destinations`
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
            <View style={[styles.refreshErrorRow, { gap: theme.spacing.sm }]}>
              <View style={[styles.refreshErrorTextRow, { gap: theme.spacing.xs }]}>
                <AppIcon name="alert-circle" size="sm" color={theme.colors.error} />
                <AppText variant="caption" tone="error" style={styles.flexShrink}>
                  Refresh failed: {errorInfo.message}
                </AppText>
              </View>
              <AppButton
                label="Retry"
                variant="secondary"
                leadingIcon="refresh-cw"
                onPress={handleRefresh}
              />
            </View>
          </AppCard>
        ) : null}

        {/* D. Country List Section Heading */}
        <View style={[styles.sectionHeaderRow, { gap: theme.spacing.sm }]}>
          <View style={styles.flexShrink}>
            <AppText variant="h2">Explore countries</AppText>
            <AppText variant="caption" tone="secondary">
              {isInitialLoading
                ? 'Fetching live destination catalog...'
                : hasCachedCountries
                  ? `${countries.length} destinations · Alphabetical`
                  : isInitialError
                    ? 'Unable to load destinations'
                    : '0 destinations'}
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
    countries.length,
    displayName,
    error,
    handleLogout,
    handleRefresh,
    hasCachedCountries,
    hasRefreshError,
    isBackgroundRefreshing,
    isInitialError,
    isInitialLoading,
    isLoggingOut,
    isSmallMobile,
    logoutWarning,
    regionCount,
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

    if (isGenuineEmpty) {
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
  }, [error, handleRefresh, isGenuineEmpty, isInitialError, isInitialLoading, numColumns]);

  const renderItemSeparator = useCallback(
    () => <View style={{ height: theme.spacing.md }} />,
    [theme.spacing.md],
  );

  return (
    <ScreenContainer scrollable={false} edges={['top', 'left', 'right']} contentStyle={styles.screenInner}>
      <FlatList
        key={`countries-grid-${numColumns}`}
        data={gridItems}
        keyExtractor={(item) => item.key}
        renderItem={renderCountryItem}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? [styles.columnRow, { gap: theme.spacing.md }] : undefined}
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
  refreshErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  refreshErrorTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 180,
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
