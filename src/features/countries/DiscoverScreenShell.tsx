import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { logoutSession } from '@/features/auth/authSessionManager';
import { selectAuthUser } from '@/features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function DiscoverScreenShell() {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const user = useAppSelector(selectAuthUser);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutWarning, setLogoutWarning] = useState<string | null>(null);

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Explorer';

  const handleLogout = async () => {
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
  };

  return (
    <ScreenContainer scrollable edges={['top', 'left', 'right']}>
      <View style={[styles.stack, { gap: theme.spacing.lg }]}>
        {/* Authenticated User & TerraQuest Header */}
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
                <AppText variant="h3" numberOfLines={1}>
                  Welcome, {displayName}
                </AppText>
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

        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="display">Discover</AppText>
          <AppText variant="body" tone="secondary">
            Discover beyond borders.
          </AppText>
        </View>

        <AppCard padding="lg" elevation="sm">
          <View style={[styles.cardBody, { gap: theme.spacing.sm }]}>
            <View
              style={[
                styles.iconBadge,
                {
                  backgroundColor: theme.colors.primarySoft,
                  borderRadius: theme.radius.pill,
                },
              ]}
            >
              <AppIcon name="compass" size="lg" color={theme.colors.primary} />
            </View>
            <AppText variant="h2">Country Discovery Shell</AppText>
            <AppText variant="body" tone="secondary">
              The live REST Countries feed, Smart Search bar, and region filter chips will be
              implemented in upcoming tasks.
            </AppText>
          </View>
        </AppCard>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stack: {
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
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  cardBody: {
    alignItems: 'flex-start',
  },
  iconBadge: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
