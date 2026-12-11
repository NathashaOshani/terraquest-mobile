import { Image } from 'expo-image';
import { Stack, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { AppearanceSettingsCard } from '@/features/appearance/AppearanceSettingsCard';
import { logoutSession } from '@/features/auth/authSessionManager';
import { selectAuthUser } from '@/features/auth/authSlice';
import { getUserInitials } from '@/features/countries/countryFormatters';
import { selectFavouriteCount } from '@/features/favourites/favouritesSlice';
import {
  clearRecentlyViewed,
  selectRecentlyViewedCount,
  selectRecentlyViewedStorageError,
} from '@/features/recently-viewed/recentlyViewedSlice';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import {
  buildSearchHistoryScope,
  notifySearchHistoryCleared,
  searchHistoryPersistence,
} from '@/services/storage/searchHistoryPersistence';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

function isValidAvatarUrl(rawUrl?: string | null): boolean {
  if (!rawUrl) {
    return false;
  }
  const trimmed = rawUrl.trim();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

export function ProfileScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;

  const user = useAppSelector(selectAuthUser);
  const savedCount = useAppSelector(selectFavouriteCount);
  const recentlyViewedCount = useAppSelector(selectRecentlyViewedCount);
  const recentlyViewedError = useAppSelector(selectRecentlyViewedStorageError);

  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isClearingSearches, setIsClearingSearches] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'warning';
    text: string;
  } | null>(null);

  const fullName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Explorer';
  const username = user?.username ?? null;
  const email = user?.email?.trim() || null;
  const initials = getUserInitials(user?.firstName, user?.lastName, user?.username);
  const avatarUrl = user?.image && isValidAvatarUrl(user.image) && !avatarFailed ? user.image : null;

  const handleGoBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(app)/(tabs)');
  }, [router]);

  const handleViewFavourites = useCallback(() => {
    router.replace('/(app)/(tabs)/favourites');
  }, [router]);

  const handleClearRecentlyViewed = useCallback(() => {
    dispatch(clearRecentlyViewed());
    setFeedback({
      tone: 'success',
      text: 'Recently viewed history cleared.',
    });
  }, [dispatch]);

  const handleClearRecentSearches = useCallback(async () => {
    if (!user || isClearingSearches) {
      return;
    }
    setIsClearingSearches(true);
    setFeedback(null);
    try {
      const scope = buildSearchHistoryScope(user.id);
      const result = await searchHistoryPersistence.clearHistory(scope);
      if (!result.ok) {
        setFeedback({
          tone: 'warning',
          text: result.error.message,
        });
        return;
      }
      notifySearchHistoryCleared(scope);
      setFeedback({
        tone: 'success',
        text: 'Recent search history cleared.',
      });
    } finally {
      setIsClearingSearches(false);
    }
  }, [isClearingSearches, user]);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }
    setIsLoggingOut(true);
    setFeedback(null);
    try {
      const result = await logoutSession(dispatch);
      if (!result.ok) {
        setFeedback({
          tone: 'warning',
          text: result.message,
        });
      }
    } finally {
      setIsLoggingOut(false);
    }
  }, [dispatch, isLoggingOut]);

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Profile',
          headerLeft: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={handleGoBack}
              style={({ pressed }) => [
                styles.headerBackButton,
                { opacity: pressed ? 0.7 : 1 },
              ]}
            >
              <AppIcon name="arrow-left" size="md" color={theme.colors.primary} />
            </Pressable>
          ),
        }}
      />

      <ScreenContainer scrollable contentStyle={styles.scrollContent}>
        <View style={[styles.container, { gap: theme.spacing.lg }]}>
          {/* User Identity Card */}
          <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="sm">
            <View
              style={[
                isWide ? styles.identityRowWide : styles.identityStack,
                { gap: theme.spacing.md },
              ]}
            >
              <View
                style={[
                  styles.avatarFrame,
                  {
                    backgroundColor: theme.brand.primary,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.pill,
                  },
                ]}
              >
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatarImage}
                    contentFit="cover"
                    accessibilityLabel={`Profile picture of ${fullName}`}
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <AppText variant="h2" style={{ color: theme.brand.accent }}>
                    {initials}
                  </AppText>
                )}
              </View>

              <View style={[styles.identityText, { gap: theme.spacing.xxs }]}>
                <AppText variant="overline" tone="accent">
                  TerraQuest Explorer
                </AppText>
                <AppText variant="h1">{fullName}</AppText>
                {username ? (
                  <AppText variant="body" tone="secondary">
                    @{username}
                  </AppText>
                ) : null}
                {email ? (
                  <View style={[styles.emailRow, { gap: theme.spacing.xs }]}>
                    <AppIcon name="mail" size="sm" color={theme.colors.textMuted} />
                    <AppText variant="caption" tone="secondary" style={styles.flexShrink}>
                      {email}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </View>
          </AppCard>

          {/* Collection Statistics */}
          <View style={[styles.statsRow, { gap: theme.spacing.md }]}>
            <AppCard padding="md" elevation="sm" style={styles.statCard}>
              <View style={{ gap: theme.spacing.xs }}>
                <View style={[styles.statHeader, { gap: theme.spacing.xs }]}>
                  <AppIcon name="heart" size="sm" color={theme.colors.accentText} />
                  <AppText variant="overline" tone="muted">
                    Saved destinations
                  </AppText>
                </View>
                <AppText variant="display">{savedCount}</AppText>
                <AppText variant="caption" tone="secondary">
                  Persisted for your account
                </AppText>
              </View>
            </AppCard>

            <AppCard padding="md" elevation="sm" style={styles.statCard}>
              <View style={{ gap: theme.spacing.xs }}>
                <View style={[styles.statHeader, { gap: theme.spacing.xs }]}>
                  <AppIcon name="clock" size="sm" color={theme.colors.accentText} />
                  <AppText variant="overline" tone="muted">
                    Recently viewed
                  </AppText>
                </View>
                <AppText variant="display">{recentlyViewedCount}</AppText>
                <AppText variant="caption" tone="secondary">
                  Up to 8 recent countries
                </AppText>
              </View>
            </AppCard>
          </View>

          {/* Appearance Settings */}
          <AppearanceSettingsCard />

          {/* Action Feedback */}
          {feedback ? (
            <AppCard
              padding="sm"
              elevation="none"
              style={{
                backgroundColor:
                  feedback.tone === 'warning'
                    ? theme.colors.warningSurface
                    : theme.colors.primarySoft,
                borderColor:
                  feedback.tone === 'warning'
                    ? theme.brand.secondaryAccent
                    : theme.colors.border,
              }}
            >
              <AppText
                variant="caption"
                tone={feedback.tone === 'warning' ? 'warning' : 'accent'}
                accessibilityRole="alert"
              >
                {feedback.text}
              </AppText>
            </AppCard>
          ) : null}

          {recentlyViewedError ? (
            <AppCard
              padding="sm"
              elevation="none"
              style={{
                backgroundColor: theme.colors.warningSurface,
                borderColor: theme.brand.secondaryAccent,
              }}
            >
              <AppText variant="caption" tone="warning" accessibilityRole="alert">
                {recentlyViewedError}
              </AppText>
            </AppCard>
          ) : null}

          {/* Account & Collection Actions */}
          <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="sm">
            <View style={{ gap: theme.spacing.md }}>
              <View style={{ gap: theme.spacing.xxs }}>
                <AppText variant="h3">Account & Collection</AppText>
                <AppText variant="caption" tone="secondary">
                  Manage your saved destinations, local browsing history and active session.
                </AppText>
              </View>

              <View style={{ gap: theme.spacing.sm }}>
                <AppButton
                  label={`View saved destinations (${savedCount})`}
                  variant="primary"
                  leadingIcon="heart"
                  fullWidth
                  accessibilityLabel="Open your saved destinations"
                  onPress={handleViewFavourites}
                />

                <AppButton
                  label="Clear recently viewed history"
                  variant="secondary"
                  leadingIcon="clock"
                  fullWidth
                  disabled={recentlyViewedCount === 0}
                  accessibilityLabel="Clear recently viewed countries history"
                  onPress={handleClearRecentlyViewed}
                />

                <AppButton
                  label={isClearingSearches ? 'Clearing recent searches...' : 'Clear recent searches'}
                  variant="secondary"
                  leadingIcon="search"
                  fullWidth
                  loading={isClearingSearches}
                  disabled={isClearingSearches || !user}
                  accessibilityLabel="Clear saved recent search terms"
                  onPress={() => void handleClearRecentSearches()}
                />

                <View
                  style={[
                    styles.signOutDivider,
                    {
                      borderTopColor: theme.colors.border,
                      paddingTop: theme.spacing.sm,
                      marginTop: theme.spacing.xs,
                    },
                  ]}
                >
                  <AppButton
                    label={isLoggingOut ? 'Signing out...' : 'Sign out'}
                    variant="ghost"
                    leadingIcon="log-out"
                    fullWidth
                    loading={isLoggingOut}
                    disabled={isLoggingOut}
                    accessibilityLabel="Sign out of TerraQuest"
                    onPress={() => void handleLogout()}
                  />
                </View>
              </View>
            </View>
          </AppCard>
        </View>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  headerBackButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  scrollContent: {
    paddingVertical: 16,
    paddingBottom: 32,
  },
  container: {
    width: '100%',
  },
  identityRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  identityStack: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  avatarFrame: {
    width: 72,
    height: 72,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    flexShrink: 0,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  identityText: {
    flex: 1,
    minWidth: 0,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statCard: {
    flex: 1,
    minWidth: 140,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  signOutDivider: {
    borderTopWidth: 1,
  },
  flexShrink: {
    flexShrink: 1,
  },
});
