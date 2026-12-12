import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppInput, type AppInputHandle } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { AuthBrandHeader } from '@/features/auth/AuthBrandHeader';
import { DEMO_ACCOUNT, loginSchema, type LoginFormValues } from '@/features/auth/authSchemas';
import { loginSession } from '@/features/auth/authSessionManager';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { resetWelcomeState } from '@/features/onboarding/onboardingSlice';
import { useAppDispatch } from '@/store/hooks';
import { useAppTheme } from '@/theme/useAppTheme';

export function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ registered?: string }>();
  const dispatch = useAppDispatch();
  const theme = useAppTheme();
  const { isDesktop } = useResponsiveLayout();

  const passwordInputRef = useRef<AppInputHandle>(null);
  const submittingRef = useRef(false);

  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
    mode: 'onSubmit',
  });

  const showRegistrationNotice = params.registered === '1';

  const onSubmit = async (values: LoginFormValues) => {
    if (submittingRef.current) {
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await loginSession(
        {
          username: values.username,
          password: values.password,
        },
        dispatch,
      );

      if (!result.ok && !result.cancelled) {
        setSubmitError(result.message);
      }
      // On success, Stack.Protected in RootLayout transitions to /(app)/(tabs) automatically.
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleBackToWelcome = () => {
    dispatch(resetWelcomeState());
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/welcome');
    }
  };

  const handleFillDemoAccount = () => {
    if (isSubmitting) {
      return;
    }
    setSubmitError(null);
    setValue('username', DEMO_ACCOUNT.username, { shouldValidate: false });
    setValue('password', DEMO_ACCOUNT.password, { shouldValidate: false });
  };

  const formCard = (
    <AppCard padding="lg" elevation="md" style={styles.formCard}>
      <View style={{ gap: theme.spacing.md }}>
        <View style={{ gap: theme.spacing.xxs }}>
          <Pressable
            onPress={handleBackToWelcome}
            accessible
            accessibilityRole="button"
            accessibilityLabel="Go back to Welcome screen"
            hitSlop={8}
            style={styles.backButton}
          >
            <AppIcon name="arrow-left" size="md" color={theme.colors.textPrimary} />
          </Pressable>
          <AppText variant="h1">Sign in</AppText>
          <AppText variant="body" tone="secondary">
            Enter your account credentials to continue your journey.
          </AppText>
        </View>

        {showRegistrationNotice ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.banner,
              {
                backgroundColor: theme.colors.successSurface,
                borderColor: theme.colors.success,
                borderRadius: theme.radius.md,
                padding: theme.spacing.sm,
                gap: theme.spacing.xs,
              },
            ]}
          >
            <AppIcon name="check-circle" size="sm" color={theme.colors.success} />
            <AppText variant="caption" tone="success" style={styles.flexShrink}>
              Demo registration succeeded. Because DummyJSON does not persist new accounts, sign in
              with the public demo account ({DEMO_ACCOUNT.username}) below.
            </AppText>
          </View>
        ) : null}

        {submitError ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.banner,
              {
                backgroundColor: theme.colors.errorSurface,
                borderColor: theme.colors.error,
                borderRadius: theme.radius.md,
                padding: theme.spacing.sm,
                gap: theme.spacing.xs,
              },
            ]}
          >
            <AppIcon name="alert-circle" size="sm" color={theme.colors.error} />
            <AppText variant="caption" tone="error" style={styles.flexShrink}>
              {submitError}
            </AppText>
          </View>
        ) : null}

        <View style={{ gap: theme.spacing.md }}>
          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Username"
                placeholder="Enter your username"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
                leadingIcon="user"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                disabled={isSubmitting}
                onSubmitEditing={() => passwordInputRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                inputRef={passwordInputRef}
                label="Password"
                placeholder="Enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                leadingIcon="lock"
                trailingIcon={showPassword ? 'eye-off' : 'eye'}
                onTrailingIconPress={() => setShowPassword((prev) => !prev)}
                trailingIconAccessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="password"
                textContentType="password"
                returnKeyType="done"
                disabled={isSubmitting}
                onSubmitEditing={() => void handleSubmit(onSubmit)()}
              />
            )}
          />
        </View>

        <AppButton
          label={isSubmitting ? 'Signing in...' : 'Sign in'}
          variant="primary"
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
          onPress={() => void handleSubmit(onSubmit)()}
        />

        <AppCard padding="sm" elevation="none" subtle>
          <View style={{ gap: theme.spacing.xs }}>
            <View style={[styles.demoHeader, { gap: theme.spacing.xs }]}>
              <AppIcon name="info" size="xs" color={theme.colors.primary} />
              <AppText variant="label">Educational Demo Account (DummyJSON)</AppText>
            </View>
            <AppText variant="caption" tone="secondary">
              Username: {DEMO_ACCOUNT.username} · Password: {DEMO_ACCOUNT.password}
            </AppText>
            <AppButton
              label="Fill demo credentials"
              variant="ghost"
              leadingIcon="edit-3"
              disabled={isSubmitting}
              fullWidth
              onPress={handleFillDemoAccount}
              accessibilityHint="Populates the username and password fields with the public DummyJSON demo account without automatically signing in"
            />
          </View>
        </AppCard>

        <View
          style={[
            styles.footerRow,
            {
              borderTopColor: theme.colors.border,
              paddingTop: theme.spacing.sm,
              gap: theme.spacing.xs,
            },
          ]}
        >
          <AppText variant="body" tone="secondary" align="center">
            New to TerraQuest?
          </AppText>
          <AppButton
            label="Create an account"
            variant="secondary"
            trailingIcon="arrow-right"
            disabled={isSubmitting}
            fullWidth
            onPress={() => router.push('/(auth)/register')}
          />
        </View>
      </View>
    </AppCard>
  );

  return (
    <ScreenContainer scrollable contentStyle={styles.screenContent}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        {isDesktop ? (
          <View style={[styles.splitLayout, { gap: theme.spacing.xl }]}>
            <View style={styles.splitBrand}>
              <AuthBrandHeader
                variant="panel"
                eyebrow="Travel Discovery"
                headline="Welcome back, explorer."
                description="Sign in to browse destinations around the globe and keep your travel wishlist organized."
              />
            </View>
            <View style={styles.splitForm}>{formCard}</View>
          </View>
        ) : (
          <View style={[styles.mobileStack, { gap: theme.spacing.lg }]}>
            <AuthBrandHeader
              variant="compact"
              eyebrow="Travel Discovery"
              headline="Welcome back"
              description="Sign in to explore countries and curate your personal wishlist."
            />
            {formCard}
          </View>
        )}
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignSelf: 'flex-start',
    padding: 4,
    marginBottom: 4,
  },
  screenContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  keyboardView: {
    width: '100%',
    alignItems: 'center',
  },
  splitLayout: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  splitBrand: {
    flex: 1,
    minWidth: 0,
  },
  splitForm: {
    flex: 1,
    minWidth: 0,
    maxWidth: 460,
  },
  mobileStack: {
    width: '100%',
    maxWidth: 460,
  },
  formCard: {
    width: '100%',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
