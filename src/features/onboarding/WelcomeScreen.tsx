import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { AppearanceSettingsCard } from '@/features/appearance/AppearanceSettingsCard';
import { selectAuthUser, selectIsAuthenticated } from '@/features/auth/authSlice';
import { getEditorialPhoto } from '@/features/media/destinationMediaHelpers';
import {
  completeOnboardingPreference,
  dismissWelcome,
  selectHasCompletedOnboarding,
} from '@/features/onboarding/onboardingSlice';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function WelcomeScreen() {
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { isSmallMobile, isTablet, isDesktop } = useResponsiveLayout();
  const isWide = isTablet || isDesktop;
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authUser = useAppSelector(selectAuthUser);
  const hasCompletedOnboarding = useAppSelector(selectHasCompletedOnboarding);
  const [isContinuing, setIsContinuing] = useState(false);
  const [panel, setPanel] = useState<'appearance' | 'credits' | null>(null);

  const heroPhoto = getEditorialPhoto('welcome');
  const firstName = authUser?.firstName?.trim() || authUser?.username || 'Explorer';

  const handleGetStarted = useCallback(() => {
    dispatch(dismissWelcome('/(auth)/onboarding'));
  }, [dispatch]);

  const handleSignIn = useCallback(async () => {
    if (isContinuing) {
      return;
    }
    setIsContinuing(true);
    try {
      if (!hasCompletedOnboarding) {
        await completeOnboardingPreference(dispatch);
      }
      dispatch(dismissWelcome('/(auth)/login'));
    } finally {
      setIsContinuing(false);
    }
  }, [dispatch, hasCompletedOnboarding, isContinuing]);

  const handleContinueAuthenticated = useCallback(() => {
    dispatch(dismissWelcome('/(app)/(tabs)'));
  }, [dispatch]);

  const primaryLabel = isAuthenticated
    ? 'Continue to Discover'
    : hasCompletedOnboarding
      ? isContinuing ? 'Opening Sign in...' : 'Sign in'
      : 'Get started';
  const primaryAccessibilityLabel = isAuthenticated
    ? `Continue to Discover Home as ${firstName}`
    : hasCompletedOnboarding
      ? 'Sign in to TerraQuest'
      : 'Get started with TerraQuest onboarding';

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <Image
        source={require('../../../assets/travel/welcome-background.jpg')}
        placeholder={heroPhoto.source}
        placeholderContentFit="cover"
        contentFit="cover"
        contentPosition={{ left: isWide ? '50%' : '82%', top: '42%' }}
        accessibilityLabel={heroPhoto.alt}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.scrim]} />
      <SafeAreaView style={styles.safeArea}>
        {/* Natural content height enables scrolling only when space or text scaling requires it. */}
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[styles.content, { paddingHorizontal: isWide ? 48 : 24 }]}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.toolbar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open appearance settings"
              onPress={() => setPanel('appearance')}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            >
              <AppIcon name="settings" size={21} color="#FFFFFF" />
            </Pressable>
          </View>

          <View style={styles.brand}>
            <AppIcon name="compass" size={isWide ? 52 : 42} color="#FFFFFF" />
            <AppText
              accessibilityRole="header"
              style={[styles.wordmark, { fontSize: isWide ? 56 : isSmallMobile ? 38 : 44, lineHeight: isWide ? 68 : 54 }]}
            >
              TerraQuest
            </AppText>
            <AppText style={styles.tagline}>Discover beyond borders.</AppText>
          </View>

          <View style={styles.landscapeSpace} />

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={primaryAccessibilityLabel}
              accessibilityState={{ disabled: isContinuing, busy: isContinuing }}
              disabled={isContinuing}
              onPress={isAuthenticated ? handleContinueAuthenticated : hasCompletedOnboarding ? () => void handleSignIn() : handleGetStarted}
              style={({ pressed }) => [
                styles.primaryButton,
                { backgroundColor: theme.mode === 'dark' ? theme.brand.accent : '#F5F7F2' },
                (pressed || isContinuing) && styles.pressed,
              ]}
            >
              <AppText variant="label" style={styles.primaryLabel}>{primaryLabel}</AppText>
              {isContinuing ? <ActivityIndicator color="#103F38" /> : <AppIcon name="arrow-right" size={20} color="#103F38" />}
            </Pressable>
            {!isAuthenticated && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={hasCompletedOnboarding ? 'View TerraQuest onboarding tour' : 'Sign in to an existing TerraQuest account'}
                accessibilityState={{ disabled: isContinuing }}
                disabled={isContinuing}
                onPress={hasCompletedOnboarding ? handleGetStarted : () => void handleSignIn()}
                style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}
              >
                <AppText style={styles.secondaryLabel}>{hasCompletedOnboarding ? 'View app tour' : 'Sign in'}</AppText>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Photo credits: ${heroPhoto.attribution.creator}, ${heroPhoto.attribution.license}`}
              onPress={() => setPanel('credits')}
              style={({ pressed }) => [styles.creditButton, pressed && styles.pressed]}
            >
              <AppIcon name="camera" size={13} color="#FFFFFF" />
              <AppText style={styles.creditLabel}>Photo: {heroPhoto.attribution.creator}</AppText>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>

      <Modal visible={panel !== null} transparent onRequestClose={() => setPanel(null)}>
        <SafeAreaView style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.modalScroll} bounces={false}>
            <View accessibilityViewIsModal style={[styles.panel, { backgroundColor: theme.colors.background }]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={panel === 'appearance' ? 'Close appearance settings' : 'Close photo credits'}
                onPress={() => setPanel(null)}
                style={styles.closeButton}
              >
                <AppIcon name="x" size={24} color={theme.colors.textPrimary} />
              </Pressable>
              {panel === 'appearance' ? <AppearanceSettingsCard /> : (
                <View style={styles.credits}>
                  <AppText variant="h3" accessibilityRole="header">Photograph credits</AppText>
                  <AppText>Riffelsee with Matterhorn behind</AppText>
                  <AppText variant="caption">Photograph by {heroPhoto.attribution.creator}</AppText>
                  <Link href={heroPhoto.attribution.sourceUrl as `https://${string}`} target="_blank" rel="noopener noreferrer" style={[styles.creditLink, { color: theme.colors.primary }]}>
                    Original photograph on Wikimedia Commons
                  </Link>
                  <Link href={heroPhoto.attribution.licenseUrl as `https://${string}`} target="_blank" rel="noopener noreferrer" style={[styles.creditLink, { color: theme.colors.primary }]}>
                    {heroPhoto.attribution.license}
                  </Link>
                  <AppText variant="caption" tone="secondary">
                    Resized for display, cropped to fit your screen, with a gradient overlay. The photograph and its adaptations remain under CC BY-SA 4.0.
                  </AppText>
                </View>
              )}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0B201D' },
  safeArea: { flex: 1 },
  scroll: { flex: 1 },
  scrim: {
    backgroundImage: 'linear-gradient(180deg, rgba(4,16,18,0.66) 0%, rgba(4,16,18,0.54) 23%, rgba(4,16,18,0.04) 45%, rgba(4,16,18,0.18) 58%, rgba(4,16,18,0.86) 86%, rgba(4,16,18,0.94) 100%)',
  },
  content: { flexGrow: 1, paddingTop: 12, paddingBottom: 16, alignItems: 'center' },
  toolbar: { width: '100%', alignItems: 'flex-end' },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, backgroundColor: 'rgba(4,16,18,0.32)' },
  pressed: { opacity: 0.75 },
  brand: { alignItems: 'center', width: '100%', maxWidth: 640, paddingTop: 12, gap: 8 },
  wordmark: { color: '#FFFFFF', fontWeight: '600', letterSpacing: -1.8, textAlign: 'center' },
  tagline: { color: '#FFFFFF', fontSize: 16, lineHeight: 24, letterSpacing: 0.5, textAlign: 'center' },
  landscapeSpace: { flexGrow: 1, minHeight: 88 },
  actions: { width: '100%', maxWidth: 400, gap: 4 },
  primaryButton: { minHeight: 58, borderRadius: 16, paddingHorizontal: 24, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  primaryLabel: { color: '#103F38', textAlign: 'center', flexShrink: 1 },
  textButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingVertical: 12 },
  secondaryLabel: { color: '#FFFFFF', fontSize: 14, lineHeight: 22, textAlign: 'center' },
  creditButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
  creditLabel: { color: '#FFFFFF', fontSize: 11, lineHeight: 17, flexShrink: 1, textAlign: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(4,16,18,0.72)' },
  modalScroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  panel: { width: '100%', maxWidth: 480, padding: 16, borderRadius: 24 },
  closeButton: { minWidth: 48, minHeight: 48, alignSelf: 'flex-end', alignItems: 'center', justifyContent: 'center' },
  credits: { padding: 8, gap: 12 },
  creditLink: { minHeight: 44, paddingVertical: 12, textDecorationLine: 'underline', fontSize: 16, lineHeight: 24 },
});
