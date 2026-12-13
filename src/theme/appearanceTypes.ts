export type AppearancePreference = 'light' | 'dark' | 'system';

export type ResolvedAppearance = 'light' | 'dark';

export const DEFAULT_APPEARANCE_PREFERENCE: AppearancePreference = 'system';

export function isValidAppearancePreference(value: unknown): value is AppearancePreference {
  return value === 'light' || value === 'dark' || value === 'system';
}

/**
 * Resolves the effective Light/Dark theme from the user's selected preference
 * and the platform's reported system colour scheme. Safely falls back to
 * `'light'` when the system scheme is unavailable (`null`/`undefined`).
 */
export function resolveAppearance(
  preference: AppearancePreference,
  systemColorScheme?: 'light' | 'dark' | null,
): ResolvedAppearance {
  if (preference === 'light' || preference === 'dark') {
    return preference;
  }
  return systemColorScheme === 'dark' ? 'dark' : 'light';
}
