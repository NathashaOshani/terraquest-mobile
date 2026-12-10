import { lightTheme, type AppTheme } from '@/theme/theme';

/**
 * Returns the active TerraQuest design system theme.
 * Defaults to lightTheme during Task 02; persistent theme switching will be
 * wired in a future task without changing consumer call sites.
 */
export function useAppTheme(): AppTheme {
  return lightTheme;
}
