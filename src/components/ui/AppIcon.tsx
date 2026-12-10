import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import type { StyleProp, TextStyle } from 'react-native';

import type { IconSizeToken } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface AppIconProps {
  name: FeatherIconName;
  size?: IconSizeToken | number;
  color?: string;
  accessibilityLabel?: string;
  style?: StyleProp<TextStyle>;
}

export function AppIcon({
  name,
  size = 'md',
  color,
  accessibilityLabel,
  style,
}: AppIconProps) {
  const theme = useAppTheme();
  const resolvedSize = typeof size === 'number' ? size : theme.iconSizes[size];
  const resolvedColor = color ?? theme.colors.textPrimary;

  return (
    <Feather
      name={name}
      size={resolvedSize}
      color={resolvedColor}
      style={style}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
    />
  );
}
