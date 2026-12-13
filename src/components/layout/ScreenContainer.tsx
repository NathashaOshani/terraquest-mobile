import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppTheme } from '@/theme/useAppTheme';

export interface ScreenContainerProps {
  children: ReactNode;
  scrollable?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  children,
  scrollable = false,
  edges = ['top', 'bottom', 'left', 'right'],
  contentStyle,
  style,
}: ScreenContainerProps) {
  const theme = useAppTheme();
  const { horizontalPadding, maxContentWidth } = useResponsiveLayout();

  const innerStyle: StyleProp<ViewStyle> = [
    styles.inner,
    {
      paddingHorizontal: horizontalPadding,
      paddingVertical: theme.spacing.lg,
      maxWidth: maxContentWidth,
    },
    contentStyle,
  ];

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }, style]}
    >
      {scrollable ? (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={innerStyle}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.nonScrollWrapper, innerStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    width: '100%',
  },
  inner: {
    width: '100%',
    alignSelf: 'center',
  },
  nonScrollWrapper: {
    flex: 1,
  },
});
