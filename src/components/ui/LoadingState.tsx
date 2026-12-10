import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface LoadingStateProps {
  message?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function LoadingState({
  message = 'Loading...',
  compact = false,
  style,
}: LoadingStateProps) {
  const theme = useAppTheme();

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLiveRegion="polite"
      accessibilityLabel={message}
      style={[
        styles.container,
        {
          paddingVertical: compact ? theme.spacing.lg : theme.spacing.xxl,
          paddingHorizontal: theme.spacing.md,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <ActivityIndicator size="large" color={theme.colors.primary} />
      <AppText variant="body" tone="secondary" align="center">
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
