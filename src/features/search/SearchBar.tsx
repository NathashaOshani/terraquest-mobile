import { StyleSheet, View } from 'react-native';

import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme/useAppTheme';

export interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  onFocusChange?: (focused: boolean) => void;
  isDebouncing?: boolean;
  disabled?: boolean;
}

export function SearchBar({
  value,
  onChangeText,
  onClear,
  onSubmit,
  onFocusChange,
  isDebouncing = false,
  disabled = false,
}: SearchBarProps) {
  const theme = useAppTheme();
  const hasText = value.length > 0;

  return (
    <View style={[styles.container, { gap: theme.spacing.xxs }]}>
      <AppInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search country, capital or code"
        accessibilityLabel="Search country, capital or code"
        leadingIcon="search"
        trailingIcon={hasText ? 'x' : undefined}
        onTrailingIconPress={hasText ? onClear : undefined}
        trailingIconAccessibilityLabel="Clear search query"
        returnKeyType="search"
        autoCapitalize="none"
        autoCorrect={false}
        disabled={disabled}
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        onSubmitEditing={onSubmit}
      />

      {isDebouncing && hasText ? (
        <AppText variant="caption" tone="muted" accessibilityLiveRegion="polite">
          Updating results...
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
