import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface ErrorStateProps {
  title?: string;
  message: string;
  retryLabel?: string;
  onRetry?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  retryLabel = 'Try again',
  onRetry,
  style,
}: ErrorStateProps) {
  const theme = useAppTheme();

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          paddingVertical: theme.spacing.xl,
          paddingHorizontal: theme.spacing.md,
          gap: theme.spacing.sm,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: theme.colors.errorSurface,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <AppIcon name="alert-triangle" size="lg" color={theme.colors.error} />
      </View>

      <AppText variant="h3" align="center">
        {title}
      </AppText>

      <AppText variant="body" tone="secondary" align="center" style={styles.message}>
        {message}
      </AppText>

      {onRetry ? (
        <View style={{ marginTop: theme.spacing.xs }}>
          <AppButton
            label={retryLabel}
            onPress={onRetry}
            variant="secondary"
            leadingIcon="refresh-cw"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadge: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    maxWidth: 360,
  },
});
