import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowRight, Building2, Lock, ShieldCheck, Stethoscope } from 'lucide-react-native';

import { PadmaLogo } from '@/components/common/PadmaLogo';
import { Button } from '@/components/ui/Button';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

const HIGHLIGHTS = [
  {
    icon: Stethoscope,
    title: 'For Medical Doctors',
    desc: 'Discover verified permanent & locum roles across premier hospitals while keeping your phone number and email private by default.',
  },
  {
    icon: Building2,
    title: 'For Hospitals & Recruiters',
    desc: 'Review sequential anonymised applicant queues, run in-app chats and audio discussions, and manage structured placement workflows.',
  },
  {
    icon: Lock,
    title: 'Privacy & Transparent Governance',
    desc: 'Explicit doctor-controlled disclosure consents, clear anti-circumvention terms, and auditable recruitment commission tracking.',
  },
];

export default function WelcomeOnboardingScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const [activeSlide, setActiveSlide] = useState(0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.desktopScroll,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroCard, Shadows.elevated]}>
          <PadmaLogo variant="wordmark" width={260} height={152} />

          <View style={styles.stageBadge}>
            <ShieldCheck size={14} color={PadmaColors.lightGold} />
            <Text style={styles.stageBadgeText}>
              Stage 1 Interactive Prototype • Permanent & Locum Medical Recruitment
            </Text>
          </View>

          <Text style={styles.heroHeadline}>
            Trusted Healthcare Talent & Hospital Placement Platform
          </Text>
          <Text style={styles.heroBody}>
            Built for physicians, verified hospitals, and transparent recruitment governance across India.
          </Text>

          <View style={styles.ctaRow}>
            <Button
              title="Sign In / Explore Demo"
              onPress={() => router.push('/login')}
              variant="gold"
              size="lg"
              iconRight={<ArrowRight size={18} color={PadmaColors.deepTeal} />}
              style={{ flex: 1 }}
            />
            <Button
              title="Create Account"
              onPress={() => router.push('/register')}
              variant="outline"
              size="lg"
              style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderColor: PadmaColors.goldBorder }}
              textStyle={{ color: PadmaColors.white }}
            />
          </View>
        </View>

        <View style={[styles.cardsRow, isDesktop && styles.cardsRowDesktop]}>
          {HIGHLIGHTS.map((item, idx) => {
            const IconComp = item.icon;
            const selected = activeSlide === idx;
            return (
              <Pressable
                key={item.title}
                onPress={() => setActiveSlide(idx)}
                style={[
                  styles.featureCard,
                  Shadows.soft,
                  isDesktop && { flex: 1 },
                  selected && styles.featureCardSelected,
                ]}
              >
                <View style={styles.iconBox}>
                  <IconComp size={20} color={PadmaColors.primaryTeal} />
                </View>
                <Text style={styles.featureTitle}>{item.title}</Text>
                <Text style={styles.featureDesc}>{item.desc}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legalFooter}>
          <Pressable onPress={() => router.push('/legal/terms')}>
            <Text style={styles.legalLink}>Terms & Conditions</Text>
          </Pressable>
          <Text style={styles.legalSep}>•</Text>
          <Pressable onPress={() => router.push('/legal/privacy')}>
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </Pressable>
          <Text style={styles.legalSep}>•</Text>
          <Pressable onPress={() => router.push('/help-support')}>
            <Text style={styles.legalLink}>Help & Support</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    maxWidth: 1080,
    width: '100%',
    alignSelf: 'center',
  },
  desktopScroll: {
    paddingTop: Spacing.xxl,
  },
  heroCard: {
    backgroundColor: PadmaColors.deepTeal,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(212,177,95,0.35)',
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  stageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(212,177,95,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    marginTop: Spacing.md,
    marginBottom: Spacing.base,
  },
  stageBadgeText: {
    ...Typography.small,
    color: PadmaColors.lightGold,
    fontWeight: '600',
    textAlign: 'center',
  },
  heroHeadline: {
    ...Typography.hero,
    color: PadmaColors.white,
    textAlign: 'center',
    maxWidth: 640,
  },
  heroBody: {
    ...Typography.body,
    color: 'rgba(255,255,255,0.82)',
    textAlign: 'center',
    marginTop: Spacing.sm,
    maxWidth: 560,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    width: '100%',
    maxWidth: 460,
    marginTop: Spacing.xl,
  },
  cardsRow: {
    gap: Spacing.md,
  },
  cardsRowDesktop: {
    flexDirection: 'row',
  },
  featureCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
  },
  featureCardSelected: {
    borderColor: PadmaColors.gold,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  featureTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  featureDesc: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
    marginTop: 6,
    fontSize: 14,
    lineHeight: 21,
  },
  legalFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xl,
  },
  legalLink: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '600',
  },
  legalSep: {
    color: PadmaColors.textMuted,
  },
});
