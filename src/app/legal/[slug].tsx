import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, FileText } from 'lucide-react-native';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { LEGAL_POLICIES } from '@/mock-data/legal';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { LegalPolicySlug } from '@/types';

const POLICY_TABS: { slug: LegalPolicySlug; short: string }[] = [
  { slug: 'terms', short: 'Terms' },
  { slug: 'privacy', short: 'Privacy' },
  { slug: 'doctor-disclosure', short: 'Doctor Sharing' },
  { slug: 'hospital-terms', short: 'Hospital Terms' },
  { slug: 'commission-policy', short: 'Commission' },
  { slug: 'communication-policy', short: 'Communication' },
  { slug: 'account-deletion', short: 'Deletion' },
];

export default function LegalPolicyScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();

  const resolvedSlug: LegalPolicySlug =
    slug && slug in LEGAL_POLICIES ? (slug as LegalPolicySlug) : 'terms';
  const doc = LEGAL_POLICIES[resolvedSlug];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title={doc.title} subtitle={`${doc.version} • ${doc.lastUpdated}`} showBack />

      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {POLICY_TABS.map((t) => {
            const active = t.slug === resolvedSlug;
            return (
              <Pressable
                key={t.slug}
                onPress={() => router.replace(`/legal/${t.slug}`)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.short}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.draftBanner}>
          <FileText size={16} color={PadmaColors.primaryTeal} />
          <Text style={styles.draftText}>{doc.draftNotice}</Text>
        </View>

        {doc.highlightedSection ? (
          <View style={[styles.highlightCard, Shadows.soft]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <AlertTriangle size={18} color={PadmaColors.warning} />
              <Text style={styles.highlightTitle}>{doc.highlightedSection.title}</Text>
            </View>
            <Text style={styles.highlightBody}>{doc.highlightedSection.body}</Text>
            <Pressable
              onPress={() => router.replace('/legal/commission-policy')}
              style={{ marginTop: Spacing.sm }}
            >
              <Text style={styles.linkText}>View Recruitment Commission Policy →</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.docCard, Shadows.soft]}>
          {doc.sections.map((sec) => (
            <View key={sec.heading} style={styles.sectionBlock}>
              <Text style={styles.sectionHeading}>{sec.heading}</Text>
              {sec.paragraphs.map((p, idx) => (
                <Text key={idx} style={styles.paragraph}>
                  {p}
                </Text>
              ))}
            </View>
          ))}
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
  tabsWrap: {
    marginBottom: Spacing.sm,
  },
  tabsScroll: {
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
  },
  tabPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  tabPillActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  tabText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: PadmaColors.white,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    maxWidth: 840,
    width: '100%',
    alignSelf: 'center',
  },
  draftBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  draftText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    flex: 1,
    lineHeight: 19,
  },
  highlightCard: {
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1.5,
    borderColor: PadmaColors.gold,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.base,
  },
  highlightTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    flex: 1,
  },
  highlightBody: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    lineHeight: 22,
  },
  linkText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  docCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  sectionBlock: {
    gap: 6,
  },
  sectionHeading: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
  },
  paragraph: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    lineHeight: 22,
  },
});
