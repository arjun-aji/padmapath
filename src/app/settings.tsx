import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AlertTriangle, FileCheck2, HelpCircle, LogOut, ShieldCheck, Trash2, X } from 'lucide-react-native';

import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function SettingsScreen() {
  const router = useRouter();
  const { currentUser, consentRecords, requestAccountDeletion, logout } = usePadmaPath();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const userConsents = consentRecords.filter(
    (c) => !currentUser || c.userId === currentUser.id
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader title="Profile Settings & Privacy" showBack />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, Shadows.soft]}>
          <Text style={styles.cardTitle}>Account & Session</Text>
          <Text style={styles.meta}>
            Signed in as: {currentUser?.email ?? 'Demo Session'} ({currentUser?.role ?? 'doctor'})
          </Text>
          <Button
            title="Sign Out"
            onPress={() => {
              logout();
              router.replace('/login');
            }}
            variant="outline"
            icon={<LogOut size={16} color={PadmaColors.textPrimary} />}
            fullWidth
            style={{ marginTop: Spacing.md }}
          />
        </View>

        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.rowHead}>
            <FileCheck2 size={18} color={PadmaColors.primaryTeal} />
            <Text style={styles.cardTitle}>Recorded Consent History (Stage 1 Mock)</Text>
          </View>
          {userConsents.map((rec) => (
            <View key={rec.id} style={styles.consentRow}>
              <Text style={styles.consentName}>{rec.policyName}</Text>
              <Text style={styles.consentMeta}>
                {rec.accepted ? 'Accepted' : 'Declined'} • {rec.policyVersion} •{' '}
                {rec.timestamp.slice(0, 10)}
              </Text>
            </View>
          ))}
        </View>

        <View style={[styles.card, Shadows.soft]}>
          <Pressable
            onPress={() => router.push('/help-support')}
            style={styles.navRow}
          >
            <HelpCircle size={18} color={PadmaColors.primaryTeal} />
            <Text style={styles.navText}>Help, Support & App Privacy Disclosures</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push('/legal/account-deletion')}
            style={styles.navRow}
          >
            <ShieldCheck size={18} color={PadmaColors.primaryTeal} />
            <Text style={styles.navText}>Account Deletion & Retention Policy</Text>
          </Pressable>
        </View>

        <View style={[styles.dangerCard, Shadows.soft]}>
          <View style={styles.rowHead}>
            <Trash2 size={18} color={PadmaColors.error} />
            <Text style={[styles.cardTitle, { color: PadmaColors.error }]}>
              Delete Account
            </Text>
          </View>
          <Text style={styles.dangerBody}>
            Initiate self-service account deletion (required for App Store & Google Play readiness). Completed commission invoices & statutory audit logs are retained per legal policy.
          </Text>
          <Button
            title="Request Account Deletion"
            onPress={() => setDeleteOpen(true)}
            variant="danger"
            fullWidth
            style={{ marginTop: Spacing.md }}
          />
        </View>
      </ScrollView>

      <Modal visible={deleteOpen} transparent animationType="fade" onRequestClose={() => setDeleteOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={20} color={PadmaColors.error} />
                <Text style={styles.modalTitle}>Confirm Account Deletion</Text>
              </View>
              <Pressable onPress={() => setDeleteOpen(false)} hitSlop={10}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <Text style={styles.modalDesc}>
              In Stage 1 prototype mode, this simulates submitting your account deletion request, records an audit log entry, and signs you out.
            </Text>
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <Button
                title="Cancel"
                onPress={() => setDeleteOpen(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title="Confirm Deletion"
                onPress={() => {
                  setDeleteOpen(false);
                  requestAccountDeletion();
                  router.replace('/login');
                }}
                variant="danger"
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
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
    maxWidth: 760,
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
  rowHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  meta: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
  consentRow: {
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  consentName: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  consentMeta: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 10,
  },
  navText: {
    ...Typography.bodyMedium,
    color: PadmaColors.primaryTeal,
    fontSize: 14,
  },
  dangerCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.errorBorder,
    padding: Spacing.lg,
  },
  dangerBody: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    lineHeight: 19,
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
    marginBottom: Spacing.lg,
  },
});
