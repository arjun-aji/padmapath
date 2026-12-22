import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, ChevronRight, ShieldCheck, Stethoscope } from 'lucide-react-native';

import { PadmaLogo } from '@/components/common/PadmaLogo';
import { Button } from '@/components/ui/Button';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function WelcomeRoleScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const { loginDemoRole } = usePadmaPath();
  const [selectedRole, setSelectedRole] = useState<'doctor' | 'hospital'>('doctor');

  const handleSelectRole = (role: 'doctor' | 'hospital') => {
    setSelectedRole(role);
    router.push({ pathname: '/login', params: { role } });
  };

  return (
    <View style={styles.root}>
      {/* Official PadmaPath Mobile & Hero Background */}
      <Image
        source={require('@/assets/images/brand/padmapath-login-bg.jpg')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop && styles.scrollContentDesktop,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Top Transparent Logo + Headline sitting on Dark Teal Wave */}
          <View style={styles.heroBlock}>
            <PadmaLogo variant="wordmark" width={264} height={88} />
            <Text style={styles.heroTitle}>Healthcare Careers,{'\n'}Made Simple</Text>
            <Text style={styles.heroSubtitle}>
              Connect with verified hospitals, explore opportunities, and grow your career.
            </Text>
          </View>

          {/* Lower Cards & Actions sitting on Light Mint/White Wave */}
          <View style={styles.lowerBlock}>
            <View style={styles.cardsStack}>
              <Pressable
                onPress={() => handleSelectRole('doctor')}
                style={({ pressed }) => [
                  styles.roleCard,
                  Shadows.card,
                  selectedRole === 'doctor' && styles.roleCardGold,
                  pressed && { opacity: 0.92 },
                ]}
              >
                <View style={[styles.iconBox, styles.iconBoxGold]}>
                  <Stethoscope size={24} color={PadmaColors.primaryTeal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleTitle}>I’m a Doctor</Text>
                  <Text style={styles.roleSub}>Find and apply for opportunities</Text>
                </View>
                <ChevronRight size={20} color="#9A6B12" />
              </Pressable>

              <Pressable
                onPress={() => handleSelectRole('hospital')}
                style={({ pressed }) => [
                  styles.roleCard,
                  Shadows.card,
                  selectedRole === 'hospital' && styles.roleCardTeal,
                  pressed && { opacity: 0.92 },
                ]}
              >
                <View style={[styles.iconBox, styles.iconBoxTeal]}>
                  <Building2 size={24} color={PadmaColors.primaryTeal} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.roleTitle}>I’m a Hospital / Recruiter</Text>
                  <Text style={styles.roleSub}>Hire the right medical professionals</Text>
                </View>
                <ChevronRight size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.ctaStack}>
              <Button
                title="Login"
                onPress={() => router.push({ pathname: '/login', params: { role: selectedRole } })}
                variant="gold"
                size="lg"
                fullWidth
                textStyle={{ fontWeight: '700', fontSize: 16 }}
              />
              <Button
                title="Create Account"
                onPress={() => router.push('/register')}
                variant="outline"
                size="lg"
                fullWidth
                textStyle={{ fontWeight: '700', fontSize: 16 }}
              />
            </View>

            <Pressable
              onPress={() => {
                loginDemoRole('admin');
                router.replace('/(admin)');
              }}
              style={styles.adminShortcut}
            >
              <ShieldCheck size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.adminShortcutText}>Super Admin Demo Portal →</Text>
            </Pressable>

            <View style={styles.legalFooter}>
              <Text style={styles.legalPrefix}>By continuing, you agree to our </Text>
              <View style={styles.legalLinksRow}>
                <Pressable onPress={() => router.push('/legal/terms')}>
                  <Text style={styles.legalLink}>Terms & Conditions</Text>
                </Pressable>
                <Text style={styles.legalPrefix}> and </Text>
                <Pressable onPress={() => router.push('/legal/privacy')}>
                  <Text style={styles.legalLink}>Privacy Policy</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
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
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xl,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  scrollContentDesktop: {
    maxWidth: 520,
    paddingVertical: Spacing.xxl,
  },
  heroBlock: {
    alignItems: 'center',
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  heroTitle: {
    ...Typography.hero,
    fontSize: 28,
    lineHeight: 34,
    color: PadmaColors.white,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
  heroSubtitle: {
    ...Typography.body,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    marginTop: Spacing.sm,
    maxWidth: 340,
  },
  lowerBlock: {
    marginTop: Spacing.lg,
  },
  cardsStack: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
  },
  roleCardGold: {
    backgroundColor: '#FFFDF7',
    borderColor: PadmaColors.gold,
  },
  roleCardTeal: {
    borderColor: PadmaColors.primaryTeal,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxGold: {
    backgroundColor: '#FBF1D4',
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
  },
  iconBoxTeal: {
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  roleTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  roleSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  ctaStack: {
    gap: Spacing.md,
  },
  adminShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Spacing.lg,
    paddingVertical: 6,
  },
  adminShortcutText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  legalFooter: {
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  legalLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  legalPrefix: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  legalLink: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
