import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import type { TypographyVariant } from '@/theme/tokens';
import { useAppTheme } from '@/theme/useAppTheme';

export type TextTone =
  | 'primary'
  | 'secondary'
  | 'muted'
  | 'onPrimary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'disabled';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

export function AppText({
  variant = 'body',
  tone = 'primary',
  align,
  style,
  children,
  ...rest
}: AppTextProps) {
  const theme = useAppTheme();

  const toneColorMap: Record<TextTone, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    onPrimary: theme.colors.onPrimary,
    accent: theme.colors.accentText,
    success: theme.colors.success,
    warning: theme.colors.warning,
    error: theme.colors.error,
    disabled: theme.colors.disabledText,
  };

  return (
    <Text
      style={[
        theme.typography[variant],
        { color: toneColorMap[tone] },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
