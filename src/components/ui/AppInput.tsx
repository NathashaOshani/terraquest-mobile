import { useState, type ComponentRef, type Ref } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export type AppInputHandle = ComponentRef<typeof TextInput>;

export interface AppInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  helperText?: string;
  error?: string;
  leadingIcon?: FeatherIconName;
  trailingIcon?: FeatherIconName;
  onTrailingIconPress?: () => void;
  trailingIconAccessibilityLabel?: string;
  disabled?: boolean;
  inputRef?: Ref<AppInputHandle>;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  helperText,
  error,
  leadingIcon,
  trailingIcon,
  onTrailingIconPress,
  trailingIconAccessibilityLabel,
  disabled = false,
  inputRef,
  containerStyle,
  accessibilityLabel,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const theme = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  const hasError = Boolean(error);

  const borderColor = disabled
    ? theme.colors.disabledBorder
    : hasError
      ? theme.colors.error
      : isFocused
        ? theme.colors.borderFocus
        : theme.colors.border;

  const backgroundColor = disabled
    ? theme.colors.disabledBackground
    : theme.colors.surface;

  const iconColor = disabled
    ? theme.colors.disabledText
    : hasError
      ? theme.colors.error
      : isFocused
        ? theme.colors.primary
        : theme.colors.textMuted;

  return (
    <View style={[styles.wrapper, { gap: theme.spacing.xxs + 2 }, containerStyle]}>
      {label ? (
        <AppText variant="label" tone={disabled ? 'disabled' : 'primary'}>
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.fieldContainer,
          {
            minHeight: theme.touchTargets.min,
            borderRadius: theme.radius.md,
            borderColor,
            backgroundColor,
            paddingHorizontal: theme.spacing.sm + 2,
            gap: theme.spacing.xs,
          },
          isFocused && !hasError && !disabled && styles.focusedBorder,
        ]}
      >
        {leadingIcon ? <AppIcon name={leadingIcon} size="sm" color={iconColor} /> : null}

        <TextInput
          ref={inputRef}
          editable={!disabled}
          accessibilityLabel={accessibilityLabel ?? label ?? rest.placeholder}
          accessibilityState={{ disabled }}
          placeholderTextColor={theme.colors.textMuted}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            theme.typography.body,
            {
              color: disabled ? theme.colors.disabledText : theme.colors.textPrimary,
            },
          ]}
          {...rest}
        />

        {trailingIcon ? (
          onTrailingIconPress ? (
            <Pressable
              onPress={onTrailingIconPress}
              disabled={disabled}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel={trailingIconAccessibilityLabel ?? 'Input action'}
              accessibilityState={{ disabled }}
              style={styles.trailingButton}
            >
              <AppIcon name={trailingIcon} size="sm" color={iconColor} />
            </Pressable>
          ) : (
            <AppIcon name={trailingIcon} size="sm" color={iconColor} />
          )
        ) : null}
      </View>

      {hasError ? (
        <View style={[styles.errorRow, { gap: theme.spacing.xxs }]}>
          <AppIcon name="alert-circle" size="xs" color={theme.colors.error} />
          <AppText variant="caption" tone="error" accessibilityRole="alert">
            {error}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText variant="caption" tone="muted">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  fieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  focusedBorder: {
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 10,
  },
  trailingButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
