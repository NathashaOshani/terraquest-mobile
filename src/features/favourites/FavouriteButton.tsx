import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { selectIsAuthenticated } from '@/features/auth/authSlice';
import {
  selectIsFavourite,
  selectIsFavouritesHydrated,
  toggleFavourite,
} from '@/features/favourites/favouritesSlice';
import type { CountryCode } from '@/features/favourites/favouritesTypes';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export interface FavouriteButtonProps {
  countryCode: CountryCode;
  countryName: string;
  variant?: 'icon' | 'button';
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable favourite toggle backed directly by Redux `favouritesSlice`.
 * Uses Feather `heart` with distinct saved/unsaved visual states and minimum
 * 48dp touch targets. Disabled until authentication and favourites hydration
 * are complete so unhydrated or unauthenticated mutations cannot occur.
 */
export function FavouriteButton({
  countryCode,
  countryName,
  variant = 'icon',
  fullWidth = false,
  style,
}: FavouriteButtonProps) {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();

  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isHydrated = useAppSelector(selectIsFavouritesHydrated);
  const isSaved = useAppSelector((state) => selectIsFavourite(state, countryCode));

  const isDisabled = !isAuthenticated || !isHydrated;
  const accessibilityLabel = isSaved
    ? `Remove ${countryName} from favourites`
    : `Save ${countryName} to favourites`;

  const handleToggle = () => {
    if (isDisabled) {
      return;
    }
    dispatch(toggleFavourite(countryCode));
  };

  const savedIconColor = theme.mode === 'dark' ? theme.colors.onPrimary : theme.brand.accent;

  if (variant === 'icon') {
    return (
      <Pressable
        onPress={handleToggle}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ selected: isSaved, disabled: isDisabled }}
        style={({ pressed }) => [
          styles.iconButton,
          {
            minWidth: theme.touchTargets.min,
            minHeight: theme.touchTargets.min,
            borderRadius: theme.radius.pill,
            backgroundColor: isDisabled
              ? theme.colors.disabledBackground
              : isSaved
                ? pressed
                  ? theme.colors.primaryPressed
                  : theme.colors.primary
                : pressed
                  ? theme.colors.primarySoft
                  : theme.colors.surfaceSubtle,
            borderColor: isDisabled
              ? theme.colors.disabledBorder
              : isSaved
                ? theme.colors.primary
                : theme.colors.borderStrong,
          },
          style,
        ]}
      >
        <AppIcon
          name="heart"
          size="md"
          color={
            isDisabled
              ? theme.colors.disabledText
              : isSaved
                ? savedIconColor
                : theme.colors.textSecondary
          }
        />
      </Pressable>
    );
  }

  const label = isSaved ? 'Saved to favourites' : 'Save to favourites';
  const contentColor = isDisabled
    ? theme.colors.disabledText
    : isSaved
      ? theme.colors.onPrimary
      : theme.colors.primary;

  return (
    <Pressable
      onPress={handleToggle}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: isSaved, disabled: isDisabled }}
      style={({ pressed }) => [
        styles.labeledButton,
        {
          minHeight: theme.touchTargets.min,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
          backgroundColor: isDisabled
            ? theme.colors.disabledBackground
            : isSaved
              ? pressed
                ? theme.colors.primaryPressed
                : theme.colors.primary
              : pressed
                ? theme.colors.primarySoft
                : theme.colors.surface,
          borderColor: isDisabled
            ? theme.colors.disabledBorder
            : theme.colors.primary,
          borderWidth: isSaved ? 1 : 1.5,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      <View style={[styles.buttonContent, { gap: theme.spacing.xs }]}>
        <AppIcon
          name="heart"
          size="sm"
          color={isDisabled ? theme.colors.disabledText : isSaved ? savedIconColor : contentColor}
        />
        <AppText variant="label" style={{ color: contentColor }} numberOfLines={1}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 48,
    height: 48,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labeledButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
