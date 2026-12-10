import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import type { ElevationLevel } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

export interface AppCardProps extends ViewProps {
  padding?: CardPadding;
  elevation?: ElevationLevel;
  subtle?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppCard({
  padding = 'md',
  elevation = 'sm',
  subtle = false,
  style,
  children,
  ...rest
}: AppCardProps) {
  const theme = useAppTheme();

  const paddingMap: Record<CardPadding, number> = {
    none: 0,
    sm: theme.spacing.sm,
    md: theme.spacing.md,
    lg: theme.spacing.lg,
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: subtle ? theme.colors.surfaceSubtle : theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radius.lg,
          padding: paddingMap[padding],
        },
        theme.elevation[elevation],
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
  },
});
