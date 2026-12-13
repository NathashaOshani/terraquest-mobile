import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface EmptyStateProps {
  icon?: FeatherIconName;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  icon = 'compass',
  title,
  description,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const theme = useAppTheme();

  return (
    <View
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
            backgroundColor: theme.colors.primarySoft,
            borderRadius: theme.radius.pill,
          },
        ]}
      >
        <AppIcon name={icon} size="lg" color={theme.colors.primary} />
      </View>

      <AppText variant="h3" align="center">
        {title}
      </AppText>

      <AppText variant="body" tone="secondary" align="center" style={styles.description}>
        {description}
      </AppText>

      {actionLabel && onAction ? (
        <View style={{ marginTop: theme.spacing.xs }}>
          <AppButton label={actionLabel} onPress={onAction} variant="primary" />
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
  description: {
    maxWidth: 360,
  },
});
