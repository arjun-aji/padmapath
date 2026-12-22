import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FileCheck, HelpCircle, Lock, Mail, ShieldCheck, Smartphone } from 'lucide-react-native';

import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function HelpSupportScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title="Help, Support & Compliance"
        subtitle="Stage 1 Store Readiness & Grievance Contacts"
        showBack
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.headingRow}>
            <HelpCircle size={18} color={PadmaColors.primaryTeal} />
            <Text style={styles.heading}>Support & Grievance Contact</Text>
          </View>
          <Text style={styles.body}>
            For Stage 1 prototype feedback, compliance review, or grievance resolution inquiries:
          </Text>
          <View style={styles.kvRow}>
            <Mail size={15} color={PadmaColors.primaryTeal} />
            <Text style={styles.kvText}>Support URL (Planned): https://padmapath.in/support</Text>
          </View>
          <View style={styles.kvRow}>
            <Lock size={15} color={PadmaColors.primaryTeal} />
            <Text style={styles.kvText}>Privacy URL (Planned): https://padmapath.in/privacy</Text>
          </View>
          <View style={styles.kvRow}>
            <ShieldCheck size={15} color={PadmaColors.gold} />
            <Text style={styles.kvText}>Grievance Officer (Draft): grievance@padmapath.example</Text>
          </View>
        </View>

        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.headingRow}>
            <Smartphone size={18} color={PadmaColors.primaryTeal} />
            <Text style={styles.heading}>App Store & Google Play Readiness Notes</Text>
          </View>
          <Text style={styles.bullet}>
            • Stage 1 prototype status: Prepared for privacy & store architecture review (not yet store-approved or live).
          </Text>
          <Text style={styles.bullet}>
            • Permission hygiene: Camera, microphone, and document permissions are NOT requested prematurely in Stage 1; future Stage 2 prompts will explain purpose first.
          </Text>
          <Text style={styles.bullet}>
            • Zero patient medical records collected; doctors’ personal phone numbers remain private by default.
          </Text>
          <Text style={styles.bullet}>
            • Account deletion workflow available in Profile Settings (paired with statutory financial/audit retention disclosure).
          </Text>
          <Text style={styles.bullet}>
            • Payment classification & IAP/external billing rules must be verified against Apple App Store and Google Play policies prior to Stage 2 live billing.
          </Text>
        </View>

        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.headingRow}>
            <FileCheck size={18} color={PadmaColors.primaryTeal} />
            <Text style={styles.heading}>Legal & Policy Documents</Text>
          </View>
          {[
            { label: 'Terms & Conditions', route: '/legal/terms' },
            { label: 'Privacy Policy', route: '/legal/privacy' },
            { label: 'Doctor Data Sharing Disclosure', route: '/legal/doctor-disclosure' },
            { label: 'Hospital Terms & Non-Circumvention', route: '/legal/hospital-terms' },
            { label: 'Recruitment & Commission Policy', route: '/legal/commission-policy' },
            { label: 'Account Deletion & Retention Policy', route: '/legal/account-deletion' },
          ].map((item) => (
            <Pressable
              key={item.route}
              onPress={() => router.push(item.route as never)}
              style={styles.policyLinkRow}
            >
              <Text style={styles.policyLinkText}>{item.label}</Text>
              <Text style={styles.arrow}>→</Text>
            </Pressable>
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
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    maxWidth: 820,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  heading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  body: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.md,
  },
  kvRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 6,
  },
  kvText: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
  },
  bullet: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    lineHeight: 20,
    marginBottom: 6,
  },
  policyLinkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  policyLinkText: {
    ...Typography.bodyMedium,
    color: PadmaColors.primaryTeal,
    fontSize: 14,
  },
  arrow: {
    color: PadmaColors.gold,
    fontWeight: '700',
  },
});
