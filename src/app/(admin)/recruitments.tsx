import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Phone, ShieldCheck, X } from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Recruitment } from '@/types';
import {
  APPLICATION_STATUS_TONE,
  formatINR,
  PAYMENT_STATUS_TONE,
  VACANCY_STATUS_TONE,
} from '@/utils/formatters';

export default function AdminRecruitmentsScreen() {
  const {
    recruitments,
    applications,
    vacancies,
    hospitals,
    adminVerifyRecruitment,
  } = usePadmaPath();

  const [tab, setTab] = useState<'recruitments' | 'applications' | 'vacancies'>('recruitments');
  const [verifyingRec, setVerifyingRec] = useState<Recruitment | null>(null);
  const [verifyNote, setVerifyNote] = useState(
    'Verified recruitment outcome directly via hospital registered business contact.'
  );

  const verifyingHospital = verifyingRec
    ? hospitals.find((h) => h.id === verifyingRec.hospitalId)
    : undefined;

  return (
    <ResponsiveShell role="admin">
      <ScreenHeader
        title="Recruitments & Pipeline"
        subtitle="Administrative verification via hospital business contact"
      />

      <View style={styles.segmentRow}>
        {[
          { key: 'recruitments' as const, label: `Recruitments (${recruitments.length})` },
          { key: 'applications' as const, label: `Apps (${applications.length})` },
          { key: 'vacancies' as const, label: `Vacancies (${vacancies.length})` },
        ].map((item) => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setTab(item.key)}
              style={[styles.segBtn, active && styles.segBtnActive]}
            >
              <Text style={[styles.segText, active && styles.segTextActive]}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {tab === 'recruitments'
          ? recruitments.map((rec) => {
              const payTone = PAYMENT_STATUS_TONE[rec.paymentStatus];
              return (
                <View key={rec.id} style={[styles.card, Shadows.card]}>
                  <View style={styles.topRow}>
                    <View style={{ flex: 1, marginRight: Spacing.sm }}>
                      <Text style={styles.title}>{rec.jobTitle}</Text>
                      <Text style={styles.sub}>
                        {rec.hospitalName} • Doctor: {rec.doctorNameForAdmin} (#{rec.doctorAnonymisedCode})
                      </Text>
                    </View>
                    <Badge
                      label={rec.recruitmentConfirmed ? 'Confirmed' : 'Needs Verification'}
                      textColor={rec.recruitmentConfirmed ? PadmaColors.success : PadmaColors.warning}
                      backgroundColor={
                        rec.recruitmentConfirmed ? PadmaColors.successBg : PadmaColors.warningBg
                      }
                      borderColor={
                        rec.recruitmentConfirmed ? PadmaColors.successBorder : PadmaColors.warningBorder
                      }
                    />
                  </View>

                  <View style={styles.salaryGrid}>
                    <View style={styles.salaryCell}>
                      <Text style={styles.salLabel}>Original Max Salary</Text>
                      <Text style={styles.salVal}>{formatINR(rec.originalMaximumSalary)}</Text>
                    </View>
                    <View style={styles.salaryCell}>
                      <Text style={styles.salLabel}>Final Agreed Salary</Text>
                      <Text style={styles.salVal}>{formatINR(rec.finalAgreedSalary)}</Text>
                    </View>
                    <View style={styles.salaryCell}>
                      <Text style={styles.salLabel}>1% Commission</Text>
                      <Text style={[styles.salVal, { color: PadmaColors.primaryTeal }]}>
                        {formatINR(rec.calculatedCommission)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.statusSeparateRow}>
                    <Text style={styles.separateLabel}>Payment Status (Separate):</Text>
                    <Badge
                      label={rec.paymentStatus}
                      textColor={payTone.text}
                      backgroundColor={payTone.bg}
                      borderColor={payTone.border}
                    />
                  </View>

                  <Text style={styles.noteText}>{rec.adminVerificationNote}</Text>

                  {!rec.recruitmentConfirmed ? (
                    <Button
                      title="Verify via Hospital Business Contact"
                      onPress={() => setVerifyingRec(rec)}
                      variant="gold"
                      size="sm"
                      icon={<Phone size={14} color={PadmaColors.deepTeal} />}
                      style={{ marginTop: Spacing.sm }}
                    />
                  ) : null}
                </View>
              );
            })
          : null}

        {tab === 'applications'
          ? applications.map((app) => {
              const vac = vacancies.find((v) => v.id === app.vacancyId);
              const tone = APPLICATION_STATUS_TONE[app.status];
              return (
                <View key={app.id} style={[styles.card, Shadows.soft]}>
                  <View style={styles.topRow}>
                    <View style={{ flex: 1, marginRight: Spacing.sm }}>
                      <Text style={styles.title}>{vac?.jobTitle ?? app.vacancyId}</Text>
                      <Text style={styles.sub}>
                        {vac?.hospitalName} • {app.anonymisedDoctorLabel} • Queue #{app.queuePosition}
                      </Text>
                    </View>
                    <Badge
                      label={app.status}
                      textColor={tone.text}
                      backgroundColor={tone.bg}
                      borderColor={tone.border}
                    />
                  </View>
                  <Text style={styles.noteText}>
                    Applied: {app.appliedAt} • Updated: {app.updatedAt}
                  </Text>
                </View>
              );
            })
          : null}

        {tab === 'vacancies'
          ? vacancies.map((vac) => {
              const tone = VACANCY_STATUS_TONE[vac.status];
              return (
                <View key={vac.id} style={[styles.card, Shadows.soft]}>
                  <View style={styles.topRow}>
                    <View style={{ flex: 1, marginRight: Spacing.sm }}>
                      <Text style={styles.title}>{vac.jobTitle}</Text>
                      <Text style={styles.sub}>
                        {vac.hospitalName} • {vac.specialization} • {vac.employmentType}
                      </Text>
                    </View>
                    <Badge
                      label={vac.status}
                      textColor={tone.text}
                      backgroundColor={tone.bg}
                      borderColor={tone.border}
                    />
                  </View>
                  <Text style={styles.noteText}>
                    Max Salary: {formatINR(vac.maximumSalary)} / mo • Deadline: {vac.applicationDeadline}
                  </Text>
                </View>
              );
            })
          : null}
      </ScrollView>

      {/* Admin Business-Contact Verification Modal */}
      <Modal
        visible={Boolean(verifyingRec)}
        transparent
        animationType="fade"
        onRequestClose={() => setVerifyingRec(null)}
      >
        <View style={styles.modalOverlay}>
          {verifyingRec ? (
            <View style={[styles.modalCard, Shadows.elevated]}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Administrative Verification</Text>
                <Pressable onPress={() => setVerifyingRec(null)} hitSlop={10}>
                  <X size={20} color={PadmaColors.textSecondary} />
                </Pressable>
              </View>

              <View style={styles.contactBox}>
                <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.contactHeading}>
                    Hospital Registered Business Contact
                  </Text>
                  <Text style={styles.contactVal}>
                    {verifyingHospital?.contactPerson} • {verifyingHospital?.officialPhone}
                  </Text>
                  <Text style={styles.contactVal}>{verifyingHospital?.officialEmail}</Text>
                </View>
              </View>

              <InputField
                label="Verification Note"
                value={verifyNote}
                onChangeText={setVerifyNote}
                multiline
              />

              <Button
                title="Confirm Recruitment Verified"
                onPress={() => {
                  adminVerifyRecruitment(verifyingRec.id, verifyNote);
                  setVerifyingRec(null);
                }}
                variant="success"
                icon={<CheckCircle2 size={16} color={PadmaColors.white} />}
                fullWidth
              />
            </View>
          ) : null}
        </View>
      </Modal>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: 4,
    marginBottom: Spacing.md,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: PadmaColors.primaryTeal,
  },
  segText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  segTextActive: {
    color: PadmaColors.white,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  sub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  salaryGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  salaryCell: {
    flex: 1,
  },
  salLabel: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  salVal: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },
  statusSeparateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  separateLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  noteText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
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
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  modalTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  contactBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  contactHeading: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  contactVal: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 2,
  },
});
