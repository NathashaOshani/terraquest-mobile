import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppInput, type AppInputHandle } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { AuthBrandHeader } from '@/features/auth/AuthBrandHeader';
import { registerSchema, type RegisterFormValues } from '@/features/auth/authSchemas';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { registerDemoAccount } from '@/services/api/authService';
import { useAppTheme } from '@/theme/useAppTheme';

export function RegisterScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { isSmallMobile, isDesktop } = useResponsiveLayout();

  const emailRef = useRef<AppInputHandle>(null);
  const usernameRef = useRef<AppInputHandle>(null);
  const passwordRef = useRef<AppInputHandle>(null);
  const confirmPasswordRef = useRef<AppInputHandle>(null);
  const submittingRef = useRef(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onSubmit',
  });

  const handleBackToLogin = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(auth)/login');
  };

  const onSubmit = async (values: RegisterFormValues) => {
    if (submittingRef.current) {
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await registerDemoAccount({
        fullName: values.fullName,
        email: values.email,
        username: values.username,
        password: values.password,
      });

      if (!result.ok) {
        setSubmitError(result.error.message);
        return;
      }

      // Redirect to Login with clear notice that DummyJSON does not persist new accounts.
      router.replace({
        pathname: '/(auth)/login',
        params: { registered: '1' },
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const formCard = (
    <AppCard padding={isSmallMobile ? 'md' : 'lg'} elevation="md" style={styles.formCard}>
      <View style={{ gap: theme.spacing.md }}>
        <View style={{ gap: theme.spacing.xxs }}>
          <AppText variant="h1">Create account</AppText>
          <AppText variant="body" tone="secondary">
            Try the educational registration flow using fictional demonstration details.
          </AppText>
        </View>

        <View
          style={[
            styles.noticeBox,
            {
              backgroundColor: theme.colors.warningSurface,
              borderColor: theme.brand.secondaryAccent,
              borderRadius: theme.radius.md,
              padding: theme.spacing.sm,
              gap: theme.spacing.xs,
            },
          ]}
        >
          <AppIcon name="info" size="sm" color={theme.colors.warning} />
          <AppText variant="caption" tone="warning" style={styles.flexShrink}>
            Educational Demo: Registration calls DummyJSON&apos;s simulated endpoint and does not
            permanently create a login account. Use fictional details rather than real personal
            credentials.
          </AppText>
        </View>

        {submitError ? (
          <View
            accessibilityRole="alert"
            style={[
              styles.noticeBox,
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
            name="fullName"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                label="Full name"
                placeholder="e.g. Alex Rivera"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.fullName?.message}
                leadingIcon="user"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                disabled={isSubmitting}
                onSubmitEditing={() => emailRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                inputRef={emailRef}
                label="Email address"
                placeholder="e.g. alex.demo@example.com"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
                leadingIcon="mail"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                disabled={isSubmitting}
                onSubmitEditing={() => usernameRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="username"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                inputRef={usernameRef}
                label="Username"
                placeholder="e.g. alex_explorer"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
                leadingIcon="at-sign"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="next"
                disabled={isSubmitting}
                onSubmitEditing={() => passwordRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                inputRef={passwordRef}
                label="Password"
                placeholder="Minimum 8 characters"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                helperText="Use at least 8 characters (fictional demo password)."
                leadingIcon="lock"
                trailingIcon={showPassword ? 'eye-off' : 'eye'}
                onTrailingIconPress={() => setShowPassword((prev) => !prev)}
                trailingIconAccessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                disabled={isSubmitting}
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <AppInput
                inputRef={confirmPasswordRef}
                label="Confirm password"
                placeholder="Re-enter your password"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
                leadingIcon="shield"
                trailingIcon={showConfirmPassword ? 'eye-off' : 'eye'}
                onTrailingIconPress={() => setShowConfirmPassword((prev) => !prev)}
                trailingIconAccessibilityLabel={
                  showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                }
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                disabled={isSubmitting}
                onSubmitEditing={() => void handleSubmit(onSubmit)()}
              />
            )}
          />
        </View>

        <AppButton
          label={isSubmitting ? 'Creating account...' : 'Create account'}
          variant="primary"
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
          onPress={() => void handleSubmit(onSubmit)()}
        />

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
            Already have an account?
          </AppText>
          <AppButton
            label="Back to sign in"
            variant="secondary"
            leadingIcon="arrow-left"
            disabled={isSubmitting}
            fullWidth
            onPress={handleBackToLogin}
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
                eyebrow="New Explorer"
                headline="Start your journey."
                description="Preview the TerraQuest onboarding experience. Afterward, sign in with the public DummyJSON demo account."
              />
            </View>
            <View style={styles.splitForm}>{formCard}</View>
          </View>
        ) : (
          <View style={[styles.mobileStack, { gap: theme.spacing.lg }]}>
            <AuthBrandHeader
              variant="compact"
              eyebrow="New Explorer"
              headline="Join TerraQuest"
              description="Preview registration with fictional demo details."
            />
            {formCard}
          </View>
        )}
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 32,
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
    maxWidth: 480,
  },
  mobileStack: {
    width: '100%',
    maxWidth: 480,
  },
  formCard: {
    width: '100%',
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
  },
  flexShrink: {
    flex: 1,
    minWidth: 0,
  },
  footerRow: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
