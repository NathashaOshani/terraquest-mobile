import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: FeatherIconName;
  disabled?: boolean;
  accessibilityLabel?: string;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

export function FilterChip({
  label,
  selected = false,
  onPress,
  icon,
  disabled = false,
  accessibilityLabel,
  testID,
  style,
}: FilterChipProps) {
  const theme = useAppTheme();

  const backgroundColor = disabled
    ? theme.colors.disabledBackground
    : selected
      ? theme.colors.primary
      : theme.colors.surface;

  const borderColor = disabled
    ? theme.colors.disabledBorder
    : selected
      ? theme.colors.primary
      : theme.colors.borderStrong;

  const contentColor = disabled
    ? theme.colors.disabledText
    : selected
      ? theme.colors.onPrimary
      : theme.colors.textPrimary;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      testID={testID}
      style={({ pressed }) => [
        styles.chip,
        {
          minHeight: theme.touchTargets.min,
          borderRadius: theme.radius.pill,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.xs,
          gap: theme.spacing.xs,
          backgroundColor:
            pressed && !disabled
              ? selected
                ? theme.colors.primaryPressed
                : theme.colors.primarySoft
              : backgroundColor,
          borderColor,
        },
        style,
      ]}
    >
      {icon ? <AppIcon name={icon} size="xs" color={contentColor} /> : null}
      <AppText variant="label" style={{ color: contentColor }} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
