
import { skipToken } from '@reduxjs/toolkit/query';
import { Stack, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import {
  useGetCountriesQuery,
  useGetCountryByCodeQuery,
} from '@/features/countries/countriesEndpoints';
import { CountryDetailsSkeleton } from '@/features/countries/CountryDetailsSkeleton';
import { CountryFlagImage } from '@/features/countries/CountryFlagImage';
import {
  formatArea,
  formatCapitals,
  formatCurrencyLabel,
  formatPopulation,
  formatTimezoneSummary,
  selectRelatedCountries,
} from '@/features/countries/countryFormatters';
import {
  buildCountryDetailsHref,
  parseCountryIdParam,
} from '@/features/countries/countryRouteParams';
import type { CountrySummary } from '@/features/countries/countryTypes';
import { shareCountrySummary } from '@/features/countries/shareCountry';
import { FavouriteButton } from '@/features/favourites/FavouriteButton';
import { selectFavouritesStorageError } from '@/features/favourites/favouritesSlice';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { DestinationGallery } from '@/features/media/DestinationGallery';
import { DestinationImage } from '@/features/media/DestinationImage';
import { getDestinationGallery } from '@/features/media/destinationMediaHelpers';
import { recordRecentlyViewed } from '@/features/recently-viewed/recentlyViewedSlice';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { normalizeApiError } from '@/services/api/apiConfig';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export interface CountryDetailsScreenProps {
  rawId: string | string[] | undefined;
}

interface QuickFactCardProps {
  icon: FeatherIconName;
  label: string;
  value: string;
  isDesktop: boolean;
  isSmallMobile: boolean;
}

function QuickFactCard({ icon, label, value, isDesktop, isSmallMobile }: QuickFactCardProps) {
  const theme = useAppTheme();

  return (
    <AppCard
      padding="md"
      elevation="sm"
      style={[
        styles.factCard,
        {
          flexBasis: isDesktop ? '23%' : isSmallMobile ? '100%' : '47%',
        },
      ]}
    >
      <View style={{ gap: theme.spacing.xs }}>
        <View style={[styles.factHeader, { gap: theme.spacing.xs }]}>
          <View
            style={[
              styles.factIconBadge,
              {
                backgroundColor: theme.colors.primarySoft,
                borderRadius: theme.radius.sm,
              },
            ]}
          >
            <AppIcon name={icon} size="sm" color={theme.colors.primary} />
          </View>
          <AppText variant="overline" tone="muted" numberOfLines={1} style={styles.flexShrink}>
            {label}
          </AppText>
        </View>
        <AppText variant="bodyStrong">
          {value}
        </AppText>
      </View>
    </AppCard>
  );
}

interface RelatedDestinationCardProps {
  country: CountrySummary;
  onPress: (code: CountryCode) => void;
  isWide: boolean;
}

function RelatedDestinationCard({ country, onPress, isWide }: RelatedDestinationCardProps) {
  const theme = useAppTheme();

  return (
    <Pressable
      onPress={() => onPress(country.code)}
      accessibilityRole="button"
      accessibilityLabel={`Explore ${country.name.common} in ${country.region}`}
      style={({ pressed }) => [
        styles.relatedCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: pressed ? theme.colors.primary : theme.colors.border,
          borderRadius: theme.radius.md,
          padding: theme.spacing.sm,
          gap: theme.spacing.sm,
          minHeight: theme.touchTargets.min,
          flexBasis: isWide ? '48%' : '100%',
          opacity: pressed ? 0.92 : 1,
        },
        theme.elevation.sm,
      ]}
    >
      <View
        style={[
          styles.relatedFlagFrame,
          {
            backgroundColor: theme.colors.surfaceSubtle,
            borderColor: theme.colors.border,
            borderRadius: theme.radius.xs,
            padding: 4,
          },
        ]}
      >
        <CountryFlagImage flag={country.flag} code={country.code} />
      </View>

      <View style={styles.flexShrink}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {country.name.common}
        </AppText>
        <AppText variant="caption" tone="secondary" numberOfLines={1}>
          {formatCapitals(country.capitals)}
        </AppText>
      </View>

      <AppIcon name="chevron-right" size="sm" color={theme.colors.textMuted} />
    </Pressable>
  );
}

export function CountryDetailsScreen({ rawId }: CountryDetailsScreenProps) {
  const router = useRouter();
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const dispatch = useAppDispatch();
  const parsed = useMemo(() => parseCountryIdParam(rawId), [rawId]);
  const requestedCode = parsed.valid ? parsed.code : null;
  const favouritesStorageError = useAppSelector(selectFavouritesStorageError);

  const [shareFeedback, setShareFeedback] = useState<{
    tone: 'success' | 'warning';
    text: string;
  } | null>(null);
  const [selectedPhotoState, setSelectedPhotoState] = useState<{
    code: CountryCode | null;
    index: number;
  }>({ code: null, index: 0 });

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetCountryByCodeQuery(requestedCode ?? skipToken);

  // Reuse cached Discover country list for "Explore more in this region".
  // Errors here are intentionally non-blocking and never affect the main details view.
  const { data: allCountries } = useGetCountriesQuery(requestedCode ? undefined : skipToken);

  // Prevent stale data from a previous route from flashing under a different country code.
  const country = data && requestedCode && data.code === requestedCode ? data : null;
  const loadedCountryCode = country?.code ?? null;

  useEffect(() => {
    if (loadedCountryCode) {
      dispatch(recordRecentlyViewed(loadedCountryCode));
    }
  }, [dispatch, loadedCountryCode]);
  const isInitialLoading = Boolean(requestedCode) && (isLoading || (isFetching && !country));
  const isBackgroundRefreshing = Boolean(country) && isFetching;
  const isInitialError = Boolean(requestedCode) && isError && !country;
  const hasRefreshError = Boolean(country) && isError;

  const relatedCountries = useMemo(() => {
    if (!country || !allCountries || allCountries.length === 0) {
      return [];
    }
    return selectRelatedCountries(allCountries, country.code, country.region, 4);
  }, [allCountries, country]);

  const destinationPhotos = useMemo(
    () => (country ? getDestinationGallery(country.code) : []),
    [country],
  );
  const activePhotoIndex =
    country && selectedPhotoState.code === country.code ? selectedPhotoState.index : 0;
  const activePhoto = destinationPhotos[activePhotoIndex] ?? destinationPhotos[0] ?? null;

  const handleGoBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(app)/(tabs)');
  }, [router]);

  const handleGoToDiscover = useCallback(() => {
    router.replace('/(app)/(tabs)');
  }, [router]);

  const handleOpenCountry = useCallback(
    (code: CountryCode) => {
      setShareFeedback(null);
      const href = buildCountryDetailsHref(code);
      if (href) {
        router.push(href);
      }
    },
    [router],
  );

  const handleShare = useCallback(async () => {
    if (!country) {
      return;
    }
    setShareFeedback(null);
    const result = await shareCountrySummary(country);
    if (result.status === 'copied' && result.message) {
      setShareFeedback({ tone: 'success', text: result.message });
    } else if ((result.status === 'failed' || result.status === 'unavailable') && result.message) {
      setShareFeedback({ tone: 'warning', text: result.message });
    }
  }, [country]);

  const headerTitle = country?.name.common ?? (requestedCode ? `Country · ${requestedCode}` : 'Country Details');

  const headerOptions = useMemo(
    () => ({
      title: headerTitle,
      headerLeft: () => (
        <Pressable
          onPress={handleGoBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [
            styles.headerIconButton,
            {
              minWidth: theme.touchTargets.min,
              minHeight: theme.touchTargets.min,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <AppIcon name="arrow-left" size="md" color={theme.colors.primary} />
        </Pressable>
      ),
      headerRight: () => (
        <Pressable
          onPress={() => void handleShare()}
          disabled={!country}
          accessibilityRole="button"
          accessibilityLabel={
            country ? `Share ${country.name.common} details` : 'Share unavailable while loading'
          }
          accessibilityState={{ disabled: !country }}
          style={({ pressed }) => [
            styles.headerIconButton,
            {
              minWidth: theme.touchTargets.min,
              minHeight: theme.touchTargets.min,
              opacity: !country ? 0.35 : pressed ? 0.7 : 1,
            },
          ]}
        >
          <AppIcon name="share-2" size="md" color={theme.colors.primary} />
        </Pressable>
      ),
    }),
    [country, handleGoBack, handleShare, headerTitle, theme.colors.primary, theme.touchTargets.min],
  );

  if (!parsed.valid) {
    const errorMessage =
      parsed.reason === 'missing'
        ? 'No country identifier was provided for this route.'
        : `The identifier "${parsed.rawValue}" is not a valid 3-letter ISO alpha-3 country code.`;

    return (
      <>
        <Stack.Screen options={headerOptions} />
        <ScreenContainer scrollable contentStyle={styles.centeredContent}>
          <AppCard padding="lg" style={styles.stateCard}>
            <ErrorState
              title="Invalid country identifier"
              message={errorMessage}
              retryLabel="Return to Discover"
              onRetry={handleGoToDiscover}
            />
          </AppCard>
        </ScreenContainer>
      </>
    );
  }

  const normalizedError = isError ? normalizeApiError(error) : null;

  return (
    <>
      <Stack.Screen options={headerOptions} />
      <ScreenContainer scrollable edges={['bottom', 'left', 'right']}>
        <View style={[styles.stack, { gap: theme.spacing.lg, paddingBottom: theme.spacing.xl }]}>
          {isInitialLoading ? <CountryDetailsSkeleton /> : null}

          {isInitialError && normalizedError ? (
            <View style={styles.centeredBlock}>
              <AppCard padding="lg" style={styles.stateCard}>
                {normalizedError.kind === 'NOT_FOUND' ? (
                  <EmptyState
                    icon="map-pin"
                    title="Country not found"
                    description={normalizedError.message}
                    actionLabel="Return to Discover"
                    onAction={handleGoToDiscover}
                  />
                ) : (
                  <View style={{ gap: theme.spacing.sm }}>
                    <ErrorState
                      title="Unable to load country details"
                      message={normalizedError.message}
                      retryLabel="Try again"
                      onRetry={() => void refetch()}
                    />
                    <AppButton
                      label="Return to Discover"
                      variant="ghost"
                      fullWidth
                      onPress={handleGoToDiscover}
                    />
                  </View>
                )}
              </AppCard>
            </View>
          ) : null}

          {country ? (
            <>
              {/* Share feedback banner (e.g., Web clipboard fallback) */}
              {shareFeedback ? (
                <AppCard
                  padding="sm"
                  elevation="none"
                  style={{
                    backgroundColor:
                      shareFeedback.tone === 'success'
                        ? theme.colors.successSurface
                        : theme.colors.warningSurface,
                    borderColor:
                      shareFeedback.tone === 'success'
                        ? theme.colors.success
                        : theme.brand.secondaryAccent,
                  }}
                >
                  <View style={[styles.bannerRow, { gap: theme.spacing.xs }]}>
                    <AppIcon
                      name={shareFeedback.tone === 'success' ? 'check-circle' : 'info'}
                      size="sm"
                      color={
                        shareFeedback.tone === 'success'
                          ? theme.colors.success
                          : theme.colors.warning
                      }
                    />
                    <AppText
                      variant="caption"
                      tone={shareFeedback.tone}
                      accessibilityRole="alert"
                      style={styles.flexShrink}
                    >
                      {shareFeedback.text}
                    </AppText>
                  </View>
                </AppCard>
              ) : null}

              {/* Non-blocking background refresh error */}
              {hasRefreshError && normalizedError ? (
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
                        styles.bannerRow,
                        isWide && styles.rowTextBlock,
                        { gap: theme.spacing.xs },
                      ]}
                    >
                      <AppIcon name="alert-circle" size="sm" color={theme.colors.error} />
                      <AppText variant="caption" tone="error" style={styles.flexShrink}>
                        Refresh failed: {normalizedError.message}
                      </AppText>
                    </View>
                    <AppButton
                      label="Retry"
                      variant="secondary"
                      leadingIcon="refresh-cw"
                      fullWidth={!isWide}
                      onPress={() => void refetch()}
                    />
                  </View>
                </AppCard>
              ) : null}

              {/* B. Country Hero Section (Photographic when verified media exists, polished flag hero otherwise) */}
              <AppCard padding="lg" elevation="md">
                {activePhoto ? (
                  <View style={{ gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
                    <DestinationImage
                      photo={activePhoto}
                      fallbackFlag={country.flag}
                      fallbackCode={country.code}
                      height={isWide ? 280 : 216}
                      borderRadius={theme.radius.md}
                      showFlagBadge
                    />
                    <DestinationGallery
                      photos={destinationPhotos}
                      selectedIndex={activePhotoIndex}
                      onSelectIndex={(index) =>
                        setSelectedPhotoState({ code: country.code, index })
                      }
                    />
                  </View>
                ) : null}

                <View style={[isDesktop && !activePhoto && styles.desktopHeroRow, { gap: theme.spacing.lg }]}>
                  {!activePhoto ? (
                    <View
                      style={[
                        styles.heroFlagFrame,
                        isDesktop && styles.desktopHeroFlag,
                        {
                          backgroundColor: theme.colors.surfaceSubtle,
                          borderColor: theme.colors.border,
                          borderRadius: theme.radius.md,
                          padding: theme.spacing.md,
                        },
                      ]}
                    >
                      <CountryFlagImage flag={country.flag} code={country.code} />
                    </View>
                  ) : null}

                  <View style={[styles.flexShrink, styles.heroCopy, { gap: theme.spacing.sm }]}>
                    <View style={[styles.pillRow, { gap: theme.spacing.xs }]}>
                      <View
                        style={[
                          styles.pill,
                          {
                            backgroundColor: theme.colors.primary,
                            borderRadius: theme.radius.pill,
                            paddingHorizontal: theme.spacing.sm,
                            paddingVertical: 4,
                          },
                        ]}
                      >
                        <AppText variant="overline" tone="onPrimary">
                          {country.code}
                        </AppText>
                      </View>
                      <View
                        style={[
                          styles.pill,
                          {
                            backgroundColor: theme.colors.primarySoft,
                            borderRadius: theme.radius.pill,
                            paddingHorizontal: theme.spacing.sm,
                            paddingVertical: 4,
                          },
                        ]}
                      >
                        <AppText variant="overline" tone="accent">
                          {country.region}
                        </AppText>
                      </View>
                    </View>

                    <AppText variant={isSmallMobile ? 'h1' : 'display'}>
                      {country.name.common}
                    </AppText>

                    {country.name.official ? (
                      <AppText variant="body" tone="secondary">
                        {country.name.official}
                      </AppText>
                    ) : null}

                    {country.subregion ? (
                      <View style={[styles.subregionRow, { gap: theme.spacing.xs }]}>
                        <AppIcon name="compass" size="sm" color={theme.colors.accentText} />
                        <AppText variant="body" tone="secondary">
                          {country.subregion}
                        </AppText>
                      </View>
                    ) : null}

                    {/* Save to Favourites + Share + Refresh actions */}
                    <View
                      style={[
                        isWide ? styles.heroActions : styles.verticalStack,
                        { gap: theme.spacing.sm, marginTop: theme.spacing.xs },
                      ]}
                    >
                      <FavouriteButton
                        countryCode={country.code}
                        countryName={country.name.common}
                        variant="button"
                        fullWidth={!isWide}
                      />
                      <AppButton
                        label="Share summary"
                        variant="secondary"
                        leadingIcon="share-2"
                        fullWidth={!isWide}
                        onPress={() => void handleShare()}
                      />
                      <AppButton
                        label={isBackgroundRefreshing ? 'Refreshing...' : 'Refresh'}
                        variant="ghost"
                        leadingIcon="refresh-cw"
                        loading={isBackgroundRefreshing}
                        disabled={isBackgroundRefreshing}
                        fullWidth={!isWide}
                        onPress={() => void refetch()}
                      />
                    </View>

                    {favouritesStorageError ? (
                      <AppText variant="caption" tone="warning" accessibilityRole="alert">
                        {favouritesStorageError}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              </AppCard>

              {/* C. Quick Facts */}
              <View style={{ gap: theme.spacing.sm }}>
                <AppText variant="h2">Quick facts</AppText>
                <View style={[styles.factsGrid, { gap: theme.spacing.sm }]}>
                  <QuickFactCard
                    icon="map-pin"
                    label="Capital"
                    value={formatCapitals(country.capitals)}
                    isDesktop={isDesktop}
                    isSmallMobile={isSmallMobile}
                  />
                  <QuickFactCard
                    icon="users"
                    label="Population"
                    value={formatPopulation(country.population)}
                    isDesktop={isDesktop}
                    isSmallMobile={isSmallMobile}
                  />
                  <QuickFactCard
                    icon="maximize-2"
                    label="Area"
                    value={formatArea(country.area)}
                    isDesktop={isDesktop}
                    isSmallMobile={isSmallMobile}
                  />
                  <QuickFactCard
                    icon="clock"
                    label="Time zones"
                    value={formatTimezoneSummary(country.timezones)}
                    isDesktop={isDesktop}
                    isSmallMobile={isSmallMobile}
                  />
                </View>
              </View>

              {/* D. Culture & Local Info + E. Geography */}
              <View style={[isWide && styles.twoColumnRow, { gap: theme.spacing.md }]}>
                <AppCard padding="lg" elevation="sm" style={isWide ? styles.columnItem : undefined}>
                  <View style={{ gap: theme.spacing.md }}>
                    <View style={[styles.sectionTitleRow, { gap: theme.spacing.xs }]}>
                      <AppIcon name="message-circle" size="sm" color={theme.colors.primary} />
                      <AppText variant="h2">Culture & local info</AppText>
                    </View>

                    <View style={{ gap: theme.spacing.xs }}>
                      <AppText variant="label" tone="secondary">
                        Languages
                      </AppText>
                      {country.languages.length > 0 ? (
                        <View style={[styles.pillRow, { gap: theme.spacing.xs }]}>
                          {country.languages.map((language) => (
                            <View
                              key={language}
                              style={[
                                styles.tagPill,
                                {
                                  backgroundColor: theme.colors.surfaceSubtle,
                                  borderColor: theme.colors.border,
                                  borderRadius: theme.radius.pill,
                                },
                              ]}
                            >
                              <AppText variant="caption">{language}</AppText>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <AppText variant="body" tone="muted">
                          No languages listed
                        </AppText>
                      )}
                    </View>

                    <View style={{ gap: theme.spacing.xs }}>
                      <AppText variant="label" tone="secondary">
                        Currencies
                      </AppText>
                      {country.currencies.length > 0 ? (
                        <View style={{ gap: theme.spacing.xxs + 2 }}>
                          {country.currencies.map((currency) => (
                            <View
                              key={currency.code}
                              style={[styles.currencyRow, { gap: theme.spacing.xs }]}
                            >
                              <AppIcon name="credit-card" size="xs" color={theme.colors.textMuted} />
                              <AppText variant="body" style={styles.flexShrink}>
                                {formatCurrencyLabel(currency)}
                              </AppText>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <AppText variant="body" tone="muted">
                          No currencies listed
                        </AppText>
                      )}
                    </View>

                    <View style={{ gap: theme.spacing.xs }}>
                      <AppText variant="label" tone="secondary">
                        UTC time zone offsets
                      </AppText>
                      {country.timezones.length > 0 ? (
                        <View style={[styles.pillRow, { gap: theme.spacing.xs }]}>
                          {country.timezones.map((tz) => (
                            <View
                              key={tz}
                              style={[
                                styles.tagPill,
                                {
                                  backgroundColor: theme.colors.surfaceSubtle,
                                  borderColor: theme.colors.border,
                                  borderRadius: theme.radius.pill,
                                },
                              ]}
                            >
                              <AppText variant="caption" tone="secondary">
                                {tz}
                              </AppText>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <AppText variant="body" tone="muted">
                          No time zones listed
                        </AppText>
                      )}
                    </View>
                  </View>
                </AppCard>

                <AppCard padding="lg" elevation="sm" style={isWide ? styles.columnItem : undefined}>
                  <View style={{ gap: theme.spacing.md }}>
                    <View style={[styles.sectionTitleRow, { gap: theme.spacing.xs }]}>
                      <AppIcon name="map" size="sm" color={theme.colors.primary} />
                      <AppText variant="h2">Geography</AppText>
                    </View>

                    <View style={{ gap: theme.spacing.sm }}>
                      <View style={styles.geoRow}>
                        <AppText variant="label" tone="secondary">
                          Region
                        </AppText>
                        <AppText variant="bodyStrong">{country.region}</AppText>
                      </View>

                      <View
                        style={[
                          styles.geoRow,
                          {
                            borderTopColor: theme.colors.border,
                            borderTopWidth: StyleSheet.hairlineWidth,
                            paddingTop: theme.spacing.sm,
                          },
                        ]}
                      >
                        <AppText variant="label" tone="secondary">
                          Subregion
                        </AppText>
                        <AppText variant="bodyStrong">
                          {country.subregion ?? 'Not listed'}
                        </AppText>
                      </View>
                    </View>

                    {country.borders.length > 0 ? (
                      <View
                        style={{
                          gap: theme.spacing.xs,
                          borderTopColor: theme.colors.border,
                          borderTopWidth: StyleSheet.hairlineWidth,
                          paddingTop: theme.spacing.sm,
                        }}
                      >
                        <AppText variant="label" tone="secondary">
                          Provider-listed neighbouring codes
                        </AppText>
                        <AppText variant="caption" tone="muted">
                          Tap an ISO code to view that destination.
                        </AppText>
                        <View style={[styles.pillRow, { gap: theme.spacing.xs }]}>
                          {country.borders.map((borderCode) => (
                            <Pressable
                              key={borderCode}
                              onPress={() => handleOpenCountry(borderCode)}
                              accessibilityRole="button"
                              accessibilityLabel={`Open country details for ${borderCode}`}
                              style={({ pressed }) => [
                                styles.borderChip,
                                {
                                  minHeight: theme.touchTargets.min,
                                  backgroundColor: pressed
                                    ? theme.colors.primarySoft
                                    : theme.colors.surfaceSubtle,
                                  borderColor: theme.colors.borderStrong,
                                  borderRadius: theme.radius.pill,
                                  paddingHorizontal: theme.spacing.md,
                                },
                              ]}
                            >
                              <AppText variant="label" tone="accent">
                                {borderCode}
                              </AppText>
                            </Pressable>
                          ))}
                        </View>
                      </View>
                    ) : null}
                  </View>
                </AppCard>
              </View>

              {/* F. Related Destinations */}
              {relatedCountries.length > 0 ? (
                <View style={{ gap: theme.spacing.sm }}>
                  <View style={{ gap: 2 }}>
                    <AppText variant="h2">Explore more in {country.region}</AppText>
                    <AppText variant="caption" tone="secondary">
                      Other destinations in the same region.
                    </AppText>
                  </View>

                  <View style={[styles.relatedGrid, { gap: theme.spacing.sm }]}>
                    {relatedCountries.map((related) => (
                      <RelatedDestinationCard
                        key={related.code}
                        country={related}
                        isWide={isWide}
                        onPress={handleOpenCountry}
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              {/* G. Explore More */}
              <AppCard padding="md" elevation="none" subtle>
                <View
                  style={[
                    isWide ? styles.exploreMoreRowWide : styles.verticalStack,
                    { gap: theme.spacing.md },
                  ]}
                >
                  <View style={isWide ? styles.rowTextBlock : styles.fullWidthBlock}>
                    <AppText variant="bodyStrong">Ready for your next destination?</AppText>
                    <AppText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                      Return to the full country catalog on Discover.
                    </AppText>
                  </View>
                  <AppButton
                    label="Explore more countries"
                    variant="primary"
                    leadingIcon="compass"
                    fullWidth={!isWide}
                    onPress={handleGoToDiscover}
                  />
                </View>
              </AppCard>
            </>
          ) : null}
        </View>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  headerIconButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  centeredContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredBlock: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 24,
  },
  stateCard: {
    width: '100%',
    maxWidth: 460,
  },
  stack: {
    width: '100%',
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
  refreshErrorRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  desktopHeroRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroFlagFrame: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  desktopHeroFlag: {
    maxWidth: 360,
  },
  heroCopy: {
    justifyContent: 'center',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  pill: {
    alignSelf: 'flex-start',
  },
  subregionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  factsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  factCard: {
    flexGrow: 1,
    minWidth: 0,
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  factIconBadge: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  twoColumnRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  columnItem: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tagPill: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  currencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  geoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  borderChip: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  relatedGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  relatedCard: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  relatedFlagFrame: {
    width: 56,
    height: 38,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  exploreMoreRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
});
