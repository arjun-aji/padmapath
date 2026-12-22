import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Check,
  CheckCircle2,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react-native';

import { PadmaLogo } from '@/components/common/PadmaLogo';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { DEMO_CREDENTIALS } from '@/mock-data/users';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { UserRole } from '@/types';

export default function LoginScreen() {
  const router = useRouter();
  const { role: paramRole } = useLocalSearchParams<{ role?: string }>();
  const { isDesktop } = useResponsive();
  const { loginWithCredentials, loginDemoRole } = usePadmaPath();

  const initialDemo =
    paramRole === 'hospital'
      ? DEMO_CREDENTIALS[1]
      : paramRole === 'admin'
      ? DEMO_CREDENTIALS[2]
      : DEMO_CREDENTIALS[0];

  const [email, setEmail] = useState(initialDemo.email);
  const [password, setPassword] = useState(initialDemo.password);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const navigateForRole = (role: UserRole) => {
    if (role === 'doctor') router.replace('/(doctor)');
    else if (role === 'hospital') router.replace('/(hospital)');
    else router.replace('/(admin)');
  };

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    setLoading(true);
    const res = await loginWithCredentials(email, password);
    setLoading(false);
    if (!res.ok || !res.role) {
      setErrorMsg(res.error ?? 'Invalid demo credentials.');
      return;
    }
    navigateForRole(res.role);
  };

  const handleQuickDemo = (role: UserRole, demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMsg('');
    loginDemoRole(role);
    navigateForRole(role);
  };

  const roleIcon = (role: UserRole) => {
    if (role === 'doctor') return <Stethoscope size={17} color={PadmaColors.primaryTeal} />;
    if (role === 'hospital') return <Building2 size={17} color={PadmaColors.primaryTeal} />;
    return <ShieldCheck size={17} color={PadmaColors.gold} />;
  };

  return (
    <View style={styles.root}>
      {/* Official PadmaPath Login Background */}
      <Image
        source={require('@/assets/images/brand/padmapath-login-bg.jpg')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              isDesktop && styles.desktopContainer,
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Top Back + Transparent Logo */}
            <View style={styles.topHeader}>
              <Pressable
                onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
                style={styles.backBtn}
                hitSlop={10}
              >
                <ArrowLeft size={20} color={PadmaColors.white} />
              </Pressable>
              <PadmaLogo variant="wordmark" width={234} height={78} />
              <Text style={styles.topTag}>Sign in to your PadmaPath account</Text>
            </View>

            <View style={[styles.layoutGrid, isDesktop && styles.layoutGridDesktop]}>
              {/* Main Login Card */}
              <View style={[styles.formCard, Shadows.elevated, isDesktop && { flex: 1.1 }]}>
                <Text style={styles.formTitle}>Welcome Back</Text>
                <Text style={styles.formSub}>
                  Enter demo credentials or tap a Stage 1 role card below.
                </Text>

                {errorMsg ? (
                  <View style={styles.errorBanner}>
                    <AlertCircle size={16} color={PadmaColors.error} />
                    <Text style={styles.errorBannerText}>{errorMsg}</Text>
                  </View>
                ) : null}

                <InputField
                  label="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="doctor@padmapath.demo"
                  leftIcon={<Mail size={17} color={PadmaColors.textSecondary} />}
                />

                <InputField
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  isPassword
                  placeholder="Enter password"
                  leftIcon={<Lock size={17} color={PadmaColors.textSecondary} />}
                />

                <View style={styles.optionsRow}>
                  <Pressable
                    onPress={() => setRememberMe((r) => !r)}
                    style={styles.rememberRow}
                  >
                    <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                      {rememberMe ? <Check size={13} color={PadmaColors.white} /> : null}
                    </View>
                    <Text style={styles.rememberText}>Remember me</Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setResetEmail(email);
                      setResetSent(false);
                      setForgotOpen(true);
                    }}
                  >
                    <Text style={styles.forgotLink}>Forgot Password?</Text>
                  </Pressable>
                </View>

                <Button
                  title="Login to PadmaPath"
                  onPress={handleLogin}
                  loading={loading}
                  variant="gold"
                  size="lg"
                  fullWidth
                  textStyle={{ fontWeight: '700', fontSize: 16 }}
                />

                <View style={styles.registerPrompt}>
                  <Text style={styles.registerText}>New Doctor or Hospital? </Text>
                  <Pressable onPress={() => router.push('/register')}>
                    <Text style={styles.registerLink}>Create Account</Text>
                  </Pressable>
                </View>
              </View>

              {/* Stage 1 Demo Accounts Card */}
              <View style={[styles.demoPanel, Shadows.card, isDesktop && { flex: 0.9 }]}>
                <Text style={styles.demoHeading}>STAGE 1 DEMO ACCOUNTS (ONE-TAP)</Text>
                <View style={{ gap: Spacing.sm }}>
                  {DEMO_CREDENTIALS.map((cred) => (
                    <Pressable
                      key={cred.role}
                      onPress={() => handleQuickDemo(cred.role, cred.email, cred.password)}
                      style={({ pressed }) => [styles.demoCard, pressed && { opacity: 0.88 }]}
                    >
                      <View style={styles.demoIconBox}>{roleIcon(cred.role)}</View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.demoTitle}>{cred.label}</Text>
                        <Text style={styles.demoCreds}>
                          {cred.email} • {cred.password}
                        </Text>
                      </View>
                      <Text style={styles.demoGo}>Enter →</Text>
                    </Pressable>
                  ))}
                </View>

                <View style={styles.prototypeDisclaimer}>
                  <Text style={styles.disclaimerText}>
                    Stage 1 Prototype: Mock authentication using predefined demo credentials only — not production security.
                  </Text>
                </View>

                <View style={styles.legalRow}>
                  <Pressable onPress={() => router.push('/legal/terms')}>
                    <Text style={styles.legalLink}>Terms & Conditions</Text>
                  </Pressable>
                  <Text style={styles.legalDot}>•</Text>
                  <Pressable onPress={() => router.push('/legal/privacy')}>
                    <Text style={styles.legalLink}>Privacy Policy</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Modal
        visible={forgotOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Forgot Password (Mock UI)</Text>
              <Pressable onPress={() => setForgotOpen(false)} hitSlop={10}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            {resetSent ? (
              <View style={styles.resetDone}>
                <CheckCircle2 size={44} color={PadmaColors.success} />
                <Text style={styles.resetTitle}>Reset Instructions Simulated</Text>
                <Text style={styles.resetDesc}>
                  In Stage 1 prototype mode, no email is dispatched. Use the demo credentials on the login screen.
                </Text>
                <Button
                  title="Return to Login"
                  onPress={() => setForgotOpen(false)}
                  fullWidth
                  style={{ marginTop: Spacing.base }}
                />
              </View>
            ) : (
              <>
                <Text style={styles.modalDesc}>
                  Enter your registered email to simulate password recovery.
                </Text>
                <InputField
                  label="Email Address"
                  value={resetEmail}
                  onChangeText={setResetEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
                <Button
                  title="Simulate Reset Link"
                  onPress={() => setResetSent(true)}
                  fullWidth
                />
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PadmaColors.deepTeal,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    maxWidth: 980,
    width: '100%',
    alignSelf: 'center',
  },
  desktopContainer: {
    justifyContent: 'center',
    minHeight: '100%',
    paddingVertical: Spacing.xl,
  },
  topHeader: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: 0,
    top: 4,
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTag: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
  },
  layoutGrid: {
    gap: Spacing.base,
  },
  layoutGridDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.97)',
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.xl,
  },
  formTitle: {
    ...Typography.h1,
    color: PadmaColors.textPrimary,
  },
  formSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.errorBg,
    borderWidth: 1,
    borderColor: PadmaColors.errorBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  errorBannerText: {
    ...Typography.small,
    color: PadmaColors.error,
    flex: 1,
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: -4,
    marginBottom: Spacing.lg,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: PadmaColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  rememberText: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
  },
  forgotLink: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  registerPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  registerText: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
  },
  registerLink: {
    ...Typography.bodySemiBold,
    color: PadmaColors.primaryTeal,
  },
  demoPanel: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
  },
  demoHeading: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    letterSpacing: 0.7,
    marginBottom: Spacing.md,
  },
  demoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  demoIconBox: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: PadmaColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demoTitle: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  demoCreds: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  demoGo: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  prototypeDisclaimer: {
    marginTop: Spacing.base,
    backgroundColor: '#FBF1D4',
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  disclaimerText: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    textAlign: 'center',
  },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  legalLink: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '600',
  },
  legalDot: {
    color: PadmaColors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5,47,48,0.5)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  modalCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  modalDesc: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.base,
  },
  resetDone: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  resetTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginTop: Spacing.md,
  },
  resetDesc: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
});
