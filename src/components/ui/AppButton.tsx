import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface AppButtonProps {
  label: string;
  onPress?: () => void;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  leadingIcon?: FeatherIconName;
  trailingIcon?: FeatherIconName;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  style,
}: AppButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;

  const getContainerColors = (pressed: boolean): ViewStyle => {
    if (isDisabled) {
      if (variant === 'ghost') {
        return {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
          borderWidth: 1,
        };
      }
      return {
        backgroundColor: theme.colors.disabledBackground,
        borderColor: theme.colors.disabledBorder,
        borderWidth: 1,
      };
    }

    if (variant === 'primary') {
      return {
        backgroundColor: pressed ? theme.colors.primaryPressed : theme.colors.primary,
        borderColor: pressed ? theme.colors.primaryPressed : theme.colors.primary,
        borderWidth: 1,
      };
    }

    if (variant === 'secondary') {
      return {
        backgroundColor: pressed ? theme.colors.primarySoft : theme.colors.surface,
        borderColor: theme.colors.primary,
        borderWidth: 1.5,
      };
    }

    return {
      backgroundColor: pressed ? theme.colors.primarySoft : 'transparent',
      borderColor: 'transparent',
      borderWidth: 1,
    };
  };

  const contentColor = isDisabled
    ? theme.colors.disabledText
    : variant === 'primary'
      ? theme.colors.onPrimary
      : theme.colors.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        {
          minHeight: theme.touchTargets.min,
          borderRadius: theme.radius.md,
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
        },
        getContainerColors(pressed),
        fullWidth && styles.fullWidth,
        style,
      ]}
    >
      <View style={[styles.content, { gap: theme.spacing.xs }]}>
        {loading ? (
          <ActivityIndicator size="small" color={contentColor} />
        ) : (
          leadingIcon && <AppIcon name={leadingIcon} size="sm" color={contentColor} />
        )}
        <AppText variant="label" style={{ color: contentColor }} numberOfLines={1}>
          {label}
        </AppText>
        {!loading && trailingIcon ? (
          <AppIcon name={trailingIcon} size="sm" color={contentColor} />
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
