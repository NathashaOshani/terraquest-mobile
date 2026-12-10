import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon, type FeatherIconName } from '@/components/ui/AppIcon';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FilterChip } from '@/components/ui/FilterChip';
import { LoadingState } from '@/components/ui/LoadingState';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppTheme } from '@/theme/useAppTheme';

const PREVIEW_ICONS: { name: FeatherIconName; label: string }[] = [
  { name: 'compass', label: 'compass' },
  { name: 'globe', label: 'globe' },
  { name: 'map-pin', label: 'map-pin' },
  { name: 'search', label: 'search' },
  { name: 'heart', label: 'heart' },
  { name: 'sliders', label: 'sliders' },
  { name: 'user', label: 'user' },
  { name: 'bookmark', label: 'bookmark' },
];

const PREVIEW_CHIPS = ['All', 'Primary', 'Secondary', 'Compact'] as const;

export function DesignSystemPreviewScreen() {
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWideLayout = isTablet || isDesktop;

  const [sampleText, setSampleText] = useState('');
  const [selectedChip, setSelectedChip] = useState<string>('All');
  const [retryCount, setRetryCount] = useState(0);

  const colorSwatches = [
    { name: 'Primary', hex: theme.brand.primary },
    { name: 'Accent', hex: theme.brand.accent },
    { name: 'Secondary Accent', hex: theme.brand.secondaryAccent },
    { name: 'Background', hex: theme.colors.background },
    { name: 'Surface', hex: theme.colors.surface },
    { name: 'Primary Text', hex: theme.colors.textPrimary },
  ];

  return (
    <ScreenContainer scrollable>
      <View style={[styles.stack, { gap: theme.spacing.lg }]}>
        {/* Temporary Preview Banner & Brand Header */}
        <AppCard
          padding="lg"
          elevation="md"
          style={{
            backgroundColor: theme.colors.primary,
            borderColor: theme.colors.primary,
          }}
        >
          <View style={[styles.headerContent, { gap: theme.spacing.sm }]}>
            <View style={[styles.badgeRow, { gap: theme.spacing.xs }]}>
              <View
                style={[
                  styles.previewBadge,
                  {
                    backgroundColor: theme.colors.accent,
                    borderRadius: theme.radius.pill,
                    paddingHorizontal: theme.spacing.sm,
                    paddingVertical: theme.spacing.xxs,
                  },
                ]}
              >
                <AppText variant="overline" style={{ color: theme.brand.primaryDark }}>
                  Temporary Dev Preview
                </AppText>
              </View>
            </View>

            <View style={[styles.brandRow, { gap: theme.spacing.sm }]}>
              <AppIcon name="compass" size="xl" color={theme.colors.accent} />
              <View style={styles.flexShrink}>
                <AppText variant="display" tone="onPrimary">
                  TerraQuest
                </AppText>
                <AppText variant="body" style={{ color: theme.colors.primarySoft }}>
                  Discover beyond borders.
                </AppText>
              </View>
            </View>

            <AppText variant="caption" style={{ color: theme.colors.primarySoft }}>
              Design System Preview — showcases shared tokens, primitives, and responsive layouts.
              This screen will be replaced during navigation setup.
            </AppText>
          </View>
        </AppCard>

        {/* Brand Palette & Typography */}
        <View style={[isWideLayout && styles.twoColumnRow, { gap: theme.spacing.md }]}>
          <AppCard padding="lg" style={isWideLayout ? styles.columnItem : undefined}>
            <View style={{ gap: theme.spacing.sm }}>
              <AppText variant="overline" tone="accent">
                Brand Palette
              </AppText>
              <AppText variant="h2">Color Tokens</AppText>
              <View style={[styles.swatchGrid, { gap: theme.spacing.sm }]}>
                {colorSwatches.map((swatch) => (
                  <View
                    key={swatch.name}
                    style={[
                      styles.swatchItem,
                      {
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.sm,
                        padding: theme.spacing.xs,
                        backgroundColor: theme.colors.surface,
                        width: isSmallMobile ? '100%' : '47%',
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.swatchDot,
                        {
                          backgroundColor: swatch.hex,
                          borderColor: theme.colors.borderStrong,
                          borderRadius: theme.radius.xs,
                        },
                      ]}
                    />
                    <View style={styles.flexShrink}>
                      <AppText variant="label" numberOfLines={1}>
                        {swatch.name}
                      </AppText>
                      <AppText variant="caption" tone="muted">
                        {swatch.hex}
                      </AppText>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </AppCard>

          <AppCard padding="lg" style={isWideLayout ? styles.columnItem : undefined}>
            <View style={{ gap: theme.spacing.xs }}>
              <AppText variant="overline" tone="accent">
                Typography Scale
              </AppText>
              <AppText variant="display">Display Heading</AppText>
              <AppText variant="h1">Heading 1</AppText>
              <AppText variant="h2">Heading 2</AppText>
              <AppText variant="h3">Heading 3</AppText>
              <AppText variant="body">
                Body text designed for comfortable mobile and desktop readability.
              </AppText>
              <AppText variant="bodyStrong">Body Strong — emphasized content.</AppText>
              <AppText variant="caption" tone="muted">
                Caption / metadata text with accessible contrast.
              </AppText>
            </View>
          </AppCard>
        </View>

        {/* Buttons */}
        <AppCard padding="lg">
          <View style={{ gap: theme.spacing.md }}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="overline" tone="accent">
                Actions
              </AppText>
              <AppText variant="h2">Buttons</AppText>
            </View>

            <View style={[styles.wrapRow, { gap: theme.spacing.sm }]}>
              <AppButton
                label="Primary Action"
                variant="primary"
                leadingIcon="compass"
                onPress={() => {}}
                fullWidth={isSmallMobile}
              />
              <AppButton
                label="Secondary Action"
                variant="secondary"
                leadingIcon="bookmark"
                onPress={() => {}}
                fullWidth={isSmallMobile}
              />
              <AppButton
                label="Ghost Action"
                variant="ghost"
                trailingIcon="arrow-right"
                onPress={() => {}}
                fullWidth={isSmallMobile}
              />
              <AppButton
                label="Loading"
                variant="primary"
                loading
                fullWidth={isSmallMobile}
              />
              <AppButton
                label="Disabled"
                variant="primary"
                disabled
                fullWidth={isSmallMobile}
              />
            </View>
          </View>
        </AppCard>

        {/* Inputs */}
        <AppCard padding="lg">
          <View style={{ gap: theme.spacing.md }}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="overline" tone="accent">
                Form Controls
              </AppText>
              <AppText variant="h2">Inputs & Validation</AppText>
            </View>

            <View style={[isWideLayout && styles.twoColumnRow, { gap: theme.spacing.md }]}>
              <View style={isWideLayout ? styles.columnItem : undefined}>
                <AppInput
                  label="Text Input"
                  placeholder="Type to test input styling..."
                  value={sampleText}
                  onChangeText={setSampleText}
                  leadingIcon="search"
                  trailingIcon={sampleText.length > 0 ? 'x' : undefined}
                  onTrailingIconPress={sampleText.length > 0 ? () => setSampleText('') : undefined}
                  trailingIconAccessibilityLabel="Clear input"
                  helperText="Supports leading and interactive trailing Feather icons."
                />
              </View>

              <View style={isWideLayout ? styles.columnItem : undefined}>
                <AppInput
                  label="Validation Error State"
                  placeholder="Enter a required value"
                  defaultValue="invalid-input"
                  leadingIcon="mail"
                  error="Please enter a valid format before continuing."
                />
              </View>
            </View>

            <AppInput
              label="Disabled Input"
              placeholder="Unavailable field"
              defaultValue="Read-only preview value"
              leadingIcon="lock"
              disabled
            />
          </View>
        </AppCard>

        {/* Filter Chips & Feather Icons */}
        <View style={[isWideLayout && styles.twoColumnRow, { gap: theme.spacing.md }]}>
          <AppCard padding="lg" style={isWideLayout ? styles.columnItem : undefined}>
            <View style={{ gap: theme.spacing.md }}>
              <View style={{ gap: theme.spacing.xxs }}>
                <AppText variant="overline" tone="accent">
                  Selection
                </AppText>
                <AppText variant="h2">Filter Chips</AppText>
                <AppText variant="caption" tone="secondary">
                  Tap a chip to preview selected and unselected states.
                </AppText>
              </View>

              <View style={[styles.wrapRow, { gap: theme.spacing.xs }]}>
                {PREVIEW_CHIPS.map((chip) => (
                  <FilterChip
                    key={chip}
                    label={chip}
                    selected={selectedChip === chip}
                    icon={selectedChip === chip ? 'check' : undefined}
                    onPress={() => setSelectedChip(chip)}
                  />
                ))}
                <FilterChip label="Disabled" disabled />
              </View>
            </View>
          </AppCard>

          <AppCard padding="lg" style={isWideLayout ? styles.columnItem : undefined}>
            <View style={{ gap: theme.spacing.md }}>
              <View style={{ gap: theme.spacing.xxs }}>
                <AppText variant="overline" tone="accent">
                  Iconography
                </AppText>
                <AppText variant="h2">Feather Icons</AppText>
              </View>

              <View style={[styles.wrapRow, { gap: theme.spacing.sm }]}>
                {PREVIEW_ICONS.map((item) => (
                  <View
                    key={item.name}
                    style={[
                      styles.iconTile,
                      {
                        backgroundColor: theme.colors.surfaceSubtle,
                        borderColor: theme.colors.border,
                        borderRadius: theme.radius.md,
                        paddingVertical: theme.spacing.sm,
                        paddingHorizontal: theme.spacing.sm,
                      },
                    ]}
                  >
                    <AppIcon name={item.name} size="md" color={theme.colors.primary} />
                    <AppText variant="caption" tone="secondary" numberOfLines={1}>
                      {item.label}
                    </AppText>
                  </View>
                ))}
              </View>
            </View>
          </AppCard>
        </View>

        {/* Cards */}
        <AppCard padding="lg">
          <View style={{ gap: theme.spacing.md }}>
            <View style={{ gap: theme.spacing.xxs }}>
              <AppText variant="overline" tone="accent">
                Surfaces
              </AppText>
              <AppText variant="h2">Cards</AppText>
            </View>

            <View style={[isWideLayout && styles.twoColumnRow, { gap: theme.spacing.md }]}>
              <AppCard
                padding="md"
                elevation="sm"
                style={isWideLayout ? styles.columnItem : undefined}
              >
                <View style={{ gap: theme.spacing.xs }}>
                  <AppText variant="h3">Standard Surface Card</AppText>
                  <AppText variant="body" tone="secondary">
                    Uses semantic surface background, crisp border token, and subtle elevation.
                  </AppText>
                </View>
              </AppCard>

              <AppCard
                padding="md"
                elevation="none"
                subtle
                style={isWideLayout ? styles.columnItem : undefined}
              >
                <View style={{ gap: theme.spacing.xs }}>
                  <AppText variant="h3">Subtle Tinted Card</AppText>
                  <AppText variant="body" tone="secondary">
                    Useful for secondary callouts, metadata blocks, and nested sections.
                  </AppText>
                </View>
              </AppCard>
            </View>
          </View>
        </AppCard>

        {/* Feedback States: Loading, Error, Empty */}
        <View style={{ gap: theme.spacing.md }}>
          <View style={{ gap: theme.spacing.xxs }}>
            <AppText variant="overline" tone="accent">
              Feedback Components
            </AppText>
            <AppText variant="h2">Loading, Error & Empty States</AppText>
          </View>

          <View style={[isWideLayout && styles.threeColumnRow, { gap: theme.spacing.md }]}>
            <AppCard padding="md" style={isWideLayout ? styles.columnItem : undefined}>
              <LoadingState compact message="Loading preview content..." />
            </AppCard>

            <AppCard padding="md" style={isWideLayout ? styles.columnItem : undefined}>
              <ErrorState
                title="Preview Error State"
                message={
                  retryCount > 0
                    ? `Retry callback invoked (${retryCount}).`
                    : 'Displays a clear message and an accessible retry action.'
                }
                onRetry={() => setRetryCount((count) => count + 1)}
              />
            </AppCard>

            <AppCard padding="md" style={isWideLayout ? styles.columnItem : undefined}>
              <EmptyState
                icon="inbox"
                title="Preview Empty State"
                description="Communicates when no items match the current view."
                actionLabel="Reset View"
                onAction={() => {
                  setSampleText('');
                  setSelectedChip('All');
                  setRetryCount(0);
                }}
              />
            </AppCard>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  stack: {
    width: '100%',
  },
  headerContent: {
    width: '100%',
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  previewBadge: {
    alignSelf: 'flex-start',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  twoColumnRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  threeColumnRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  columnItem: {
    flex: 1,
    minWidth: 0,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  swatchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    minWidth: 0,
  },
  swatchDot: {
    width: 32,
    height: 32,
    borderWidth: 1,
    flexShrink: 0,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  iconTile: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    gap: 6,
    minWidth: 74,
  },
});
