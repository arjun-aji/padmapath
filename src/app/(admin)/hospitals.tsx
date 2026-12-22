import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FileText, Mail, Phone, ShieldCheck, X } from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Hospital, VerificationStatus } from '@/types';
import { formatINR, VERIFICATION_STATUS_TONE } from '@/utils/formatters';

export default function AdminHospitalsScreen() {
  const {
    hospitals,
    vacancies,
    recruitments,
    setHospitalVerificationStatus,
  } = usePadmaPath();

  const [filter, setFilter] = useState<'All' | VerificationStatus>('All');
  const [selectedHosp, setSelectedHosp] = useState<Hospital | null>(null);

  const visibleHospitals = useMemo(() => {
    if (filter === 'All') return hospitals;
    return hospitals.filter((h) => h.verificationStatus === filter);
  }, [hospitals, filter]);

  const hospVacancies = useMemo(
    () => (selectedHosp ? vacancies.filter((v) => v.hospitalId === selectedHosp.id) : []),
    [vacancies, selectedHosp]
  );

  const hospRecruitments = useMemo(
    () => (selectedHosp ? recruitments.filter((r) => r.hospitalId === selectedHosp.id) : []),
    [recruitments, selectedHosp]
  );

  return (
    <ResponsiveShell role="admin">
      <ScreenHeader
        title="Hospital Verification & Directory"
        subtitle={`${hospitals.length} healthcare organizations`}
      />

      <View style={styles.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {(['All', 'Pending', 'Verified', 'Suspended', 'Rejected'] as ('All' | VerificationStatus)[]).map((st) => {
            const active = filter === st;
            return (
              <Pressable
                key={st}
                onPress={() => setFilter(st)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{st}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {visibleHospitals.map((hosp) => {
          const tone = VERIFICATION_STATUS_TONE[hosp.verificationStatus];
          return (
            <Pressable
              key={hosp.id}
              onPress={() => setSelectedHosp(hosp)}
              style={[styles.card, Shadows.card]}
            >
              <View style={styles.topRow}>
                <View style={{ flex: 1, marginRight: Spacing.sm }}>
                  <Text style={styles.name}>{hosp.name}</Text>
                  <Text style={styles.meta}>
                    {hosp.city}, {hosp.state} • {hosp.hospitalType}
                  </Text>
                  <Text style={styles.contact}>
                    Contact: {hosp.contactPerson} • {hosp.officialPhone}
                  </Text>
                </View>
                <Badge
                  label={hosp.verificationStatus}
                  textColor={tone.text}
                  backgroundColor={tone.bg}
                  borderColor={tone.border}
                />
              </View>

              <View style={styles.actionsRow}>
                <Button
                  title="Review Details"
                  onPress={() => setSelectedHosp(hosp)}
                  variant="outline"
                  size="sm"
                  style={{ flex: 1 }}
                />
                {hosp.verificationStatus !== 'Verified' ? (
                  <Button
                    title={hosp.verificationStatus === 'Suspended' ? 'Reactivate' : 'Verify & Approve'}
                    onPress={() => setHospitalVerificationStatus(hosp.id, 'Verified')}
                    variant="success"
                    size="sm"
                  />
                ) : (
                  <Button
                    title="Suspend"
                    onPress={() => setHospitalVerificationStatus(hosp.id, 'Suspended')}
                    variant="danger"
                    size="sm"
                  />
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <Modal
        visible={Boolean(selectedHosp)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedHosp(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedHosp ? (
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1, marginRight: Spacing.sm }}>
                  <Text style={styles.modalTitle}>{selectedHosp.name}</Text>
                  <Text style={styles.modalSub}>
                    {selectedHosp.city}, {selectedHosp.state}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedHosp(null)} hitSlop={10}>
                  <X size={22} color={PadmaColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <View style={styles.infoBox}>
                  <Text style={styles.kv}>Address: {selectedHosp.address}</Text>
                  <Text style={styles.kv}>Contact Person: {selectedHosp.contactPerson}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Mail size={14} color={PadmaColors.primaryTeal} />
                    <Text style={styles.kv}>{selectedHosp.officialEmail}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Phone size={14} color={PadmaColors.primaryTeal} />
                    <Text style={styles.kv}>{selectedHosp.officialPhone}</Text>
                  </View>
                  {selectedHosp.referralCodeUsed ? (
                    <Text style={styles.kv}>
                      Sub-admin Referral Code: {selectedHosp.referralCodeUsed}
                    </Text>
                  ) : null}
                </View>

                <Text style={styles.sectionHeading}>Registration Documents</Text>
                {selectedHosp.registrationDocuments.map((doc) => (
                  <View key={doc.id} style={styles.docRow}>
                    <FileText size={18} color={PadmaColors.primaryTeal} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docName}>{doc.name}</Text>
                      <Text style={styles.docMeta}>
                        {doc.sizeLabel} • Uploaded {doc.uploadedAt}
                      </Text>
                    </View>
                    <ShieldCheck size={16} color={PadmaColors.success} />
                  </View>
                ))}

                <Text style={styles.sectionHeading}>Vacancies ({hospVacancies.length})</Text>
                {hospVacancies.map((v) => (
                  <View key={v.id} style={styles.subRow}>
                    <Text style={styles.docName}>{v.jobTitle}</Text>
                    <Text style={styles.docMeta}>
                      {v.employmentType} • {formatINR(v.maximumSalary)} • {v.status}
                    </Text>
                  </View>
                ))}

                <Text style={styles.sectionHeading}>
                  Recruitment History ({hospRecruitments.length})
                </Text>
                {hospRecruitments.map((r) => (
                  <View key={r.id} style={styles.subRow}>
                    <Text style={styles.docName}>{r.jobTitle}</Text>
                    <Text style={styles.docMeta}>
                      Commission: {formatINR(r.calculatedCommission)} • Payment: {r.paymentStatus}
                    </Text>
                  </View>
                ))}
              </ScrollView>

              <View style={styles.modalFooter}>
                <Button
                  title="Verify"
                  onPress={() => {
                    setHospitalVerificationStatus(selectedHosp.id, 'Verified');
                    setSelectedHosp(null);
                  }}
                  variant="success"
                  size="sm"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Reject"
                  onPress={() => {
                    setHospitalVerificationStatus(selectedHosp.id, 'Rejected');
                    setSelectedHosp(null);
                  }}
                  variant="danger"
                  size="sm"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Suspend"
                  onPress={() => {
                    setHospitalVerificationStatus(selectedHosp.id, 'Suspended');
                    setSelectedHosp(null);
                  }}
                  variant="outline"
                  size="sm"
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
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
    marginBottom: Spacing.md,
  },
  name: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  meta: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  contact: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5,47,48,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: PadmaColors.white,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    maxHeight: '88%',
    paddingTop: Spacing.lg,
    maxWidth: 660,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: PadmaColors.border,
  },
  modalTitle: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
  },
  modalSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  modalBody: {
    padding: Spacing.lg,
  },
  infoBox: {
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: 6,
    marginBottom: Spacing.md,
  },
  kv: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
  },
  sectionHeading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  docName: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  docMeta: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  subRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
});
