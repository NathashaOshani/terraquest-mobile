import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import {
  selectAppearancePreference,
  selectAppearanceStorageError,
  setAppearancePreference,
} from '@/features/appearance/appearanceSlice';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import type { AppearancePreference } from '@/theme/appearanceTypes';
import { useAppTheme, useResolvedAppearance } from '@/theme/useAppTheme';

interface AppearanceOption {
  value: AppearancePreference;
  label: string;
  description: string;
  icon: FeatherIconName;
}

const APPEARANCE_OPTIONS: readonly AppearanceOption[] = [
  {
    value: 'light',
    label: 'Light',
    description: 'A bright and refreshing experience.',
    icon: 'sun',
  },
  {
    value: 'dark',
    label: 'Dark',
    description: 'A calmer appearance for low-light environments.',
    icon: 'moon',
  },
  {
    value: 'system',
    label: 'System',
    description: 'Follow your device appearance.',
    icon: 'smartphone',
  },
];

export function AppearanceSettingsCard() {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const resolved = useResolvedAppearance();
  const { isSmallMobile } = useResponsiveLayout();

  const selectedPreference = useAppSelector(selectAppearancePreference);
  const storageError = useAppSelector(selectAppearanceStorageError);

  return (
    <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="sm">
      <View style={{ gap: theme.spacing.md }}>
        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="h3">Appearance</AppText>
          <AppText variant="caption" tone="secondary">
            Choose how TerraQuest looks on this device.
          </AppText>
        </View>

        <View accessibilityRole="radiogroup" style={{ gap: theme.spacing.sm }}>
          {APPEARANCE_OPTIONS.map((option) => {
            const isSelected = selectedPreference === option.value;
            const subtitle =
              option.value === 'system' && isSelected
                ? `${option.description} Currently using ${resolved === 'dark' ? 'Dark' : 'Light'}.`
                : option.description;

            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                accessibilityLabel={`${option.label} appearance. ${subtitle}`}
                onPress={() => dispatch(setAppearancePreference(option.value))}
                style={({ pressed }) => [
                  styles.optionRow,
                  {
                    backgroundColor: isSelected
                      ? theme.colors.primarySoft
                      : theme.colors.surfaceSubtle,
                    borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                    borderWidth: isSelected ? 1.5 : 1,
                    borderRadius: theme.radius.md,
                    paddingHorizontal: theme.spacing.md,
                    paddingVertical: theme.spacing.sm,
                    opacity: pressed ? 0.86 : 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    {
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      borderRadius: theme.radius.sm,
                    },
                  ]}
                >
                  <AppIcon
                    name={option.icon}
                    size="sm"
                    color={isSelected ? theme.colors.onPrimary : theme.colors.textSecondary}
                  />
                </View>

                <View style={styles.optionText}>
                  <AppText variant="label">{option.label}</AppText>
                  <AppText variant="caption" tone="secondary">
                    {subtitle}
                  </AppText>
                </View>

                <View
                  style={[
                    styles.radioOuter,
                    {
                      borderColor: isSelected ? theme.colors.primary : theme.colors.borderStrong,
                    },
                  ]}
                >
                  {isSelected ? (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: theme.colors.primary },
                      ]}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {storageError ? (
          <AppText variant="caption" tone="warning" accessibilityRole="alert">
            Theme updated for this session, but saving the preference failed: {storageError}
          </AppText>
        ) : null}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  optionText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
