import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FileText, ShieldCheck, X } from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Doctor, DoctorAccountStatus } from '@/types';
import { APPLICATION_STATUS_TONE, VERIFICATION_STATUS_TONE } from '@/utils/formatters';

export default function AdminDoctorsScreen() {
  const { doctors, applications, vacancies, setDoctorAccountStatus } = usePadmaPath();

  const [filter, setFilter] = useState<'All' | DoctorAccountStatus>('All');
  const [selectedDoc, setSelectedDoc] = useState<Doctor | null>(null);

  const visibleDoctors = useMemo(() => {
    if (filter === 'All') return doctors;
    return doctors.filter((d) => d.accountStatus === filter);
  }, [doctors, filter]);

  const docHistory = useMemo(() => {
    if (!selectedDoc) return [];
    return applications.filter((a) => a.doctorId === selectedDoc.id);
  }, [applications, selectedDoc]);

  return (
    <ResponsiveShell role="admin">
      <ScreenHeader
        title="Doctor Management"
        subtitle={`${doctors.length} registered physicians`}
      />

      <View style={styles.tabsWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {(['All', 'Approved', 'Pending', 'Suspended', 'Rejected'] as ('All' | DoctorAccountStatus)[]).map((st) => {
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
        {visibleDoctors.map((doc) => {
          const tone = VERIFICATION_STATUS_TONE[doc.accountStatus];
          return (
            <Pressable
              key={doc.id}
              onPress={() => setSelectedDoc(doc)}
              style={[styles.card, Shadows.card]}
            >
              <View style={styles.topRow}>
                <View style={{ flex: 1, marginRight: Spacing.sm }}>
                  <Text style={styles.name}>{doc.fullName}</Text>
                  <Text style={styles.meta}>
                    {doc.specialization} • {doc.yearsOfExperience} yrs • Reg: {doc.medicalRegistrationNumber}
                  </Text>
                  <Text style={styles.alias}>Anonymised Alias: #{doc.anonymisedCode}</Text>
                </View>
                <Badge
                  label={doc.accountStatus}
                  textColor={tone.text}
                  backgroundColor={tone.bg}
                  borderColor={tone.border}
                />
              </View>

              <View style={styles.actionsRow}>
                <Button
                  title="Review Profile & Docs"
                  onPress={() => setSelectedDoc(doc)}
                  variant="outline"
                  size="sm"
                  style={{ flex: 1 }}
                />
                {doc.accountStatus !== 'Approved' ? (
                  <Button
                    title={doc.accountStatus === 'Suspended' ? 'Reactivate' : 'Approve'}
                    onPress={() => setDoctorAccountStatus(doc.id, 'Approved')}
                    variant="success"
                    size="sm"
                  />
                ) : (
                  <Button
                    title="Suspend"
                    onPress={() => setDoctorAccountStatus(doc.id, 'Suspended')}
                    variant="danger"
                    size="sm"
                  />
                )}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Doctor Review & Document Preview Modal */}
      <Modal
        visible={Boolean(selectedDoc)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedDoc(null)}
      >
        <View style={styles.modalOverlay}>
          {selectedDoc ? (
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>{selectedDoc.fullName}</Text>
                  <Text style={styles.modalSub}>
                    #{selectedDoc.anonymisedCode} • {selectedDoc.medicalRegistrationNumber}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedDoc(null)} hitSlop={10}>
                  <X size={22} color={PadmaColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <View style={styles.infoBox}>
                  <Text style={styles.kv}>Specialization: {selectedDoc.specialization}</Text>
                  <Text style={styles.kv}>Qualifications: {selectedDoc.qualifications.join(', ')}</Text>
                  <Text style={styles.kv}>Location: {selectedDoc.currentLocation}</Text>
                  <Text style={styles.kv}>
                    Employment Preference: {selectedDoc.employmentPreference}
                  </Text>
                </View>

                <View style={styles.privacyNotice}>
                  <ShieldCheck size={15} color={PadmaColors.primaryTeal} />
                  <Text style={styles.privacyText}>
                    Admin governance note: Doctor personal phone numbers are never auto-disclosed to hospitals.
                  </Text>
                </View>

                <Text style={styles.sectionHeading}>Uploaded Document Previews</Text>
                {selectedDoc.cvDocument ? (
                  <View style={styles.docPreview}>
                    <FileText size={18} color={PadmaColors.primaryTeal} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docName}>{selectedDoc.cvDocument.name}</Text>
                      <Text style={styles.docMeta}>
                        CV Document • {selectedDoc.cvDocument.sizeLabel} • Mock PDF Preview Ready
                      </Text>
                    </View>
                  </View>
                ) : (
                  <Text style={styles.emptyMeta}>No CV uploaded yet.</Text>
                )}

                {selectedDoc.certificates.map((cert) => (
                  <View key={cert.id} style={styles.docPreview}>
                    <FileText size={18} color={PadmaColors.gold} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.docName}>{cert.name}</Text>
                      <Text style={styles.docMeta}>
                        {cert.type} • {cert.sizeLabel}
                      </Text>
                    </View>
                  </View>
                ))}

                <Text style={styles.sectionHeading}>Application History ({docHistory.length})</Text>
                {docHistory.map((app) => {
                  const vac = vacancies.find((v) => v.id === app.vacancyId);
                  const tone = APPLICATION_STATUS_TONE[app.status];
                  return (
                    <View key={app.id} style={styles.histRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.docName}>{vac?.jobTitle ?? app.vacancyId}</Text>
                        <Text style={styles.docMeta}>
                          {vac?.hospitalName} • Applied {app.appliedAt}
                        </Text>
                      </View>
                      <Badge
                        label={app.status}
                        textColor={tone.text}
                        backgroundColor={tone.bg}
                        borderColor={tone.border}
                      />
                    </View>
                  );
                })}
              </ScrollView>

              <View style={styles.modalFooter}>
                <Button
                  title="Approve"
                  onPress={() => {
                    setDoctorAccountStatus(selectedDoc.id, 'Approved');
                    setSelectedDoc(null);
                  }}
                  variant="success"
                  size="sm"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Reject"
                  onPress={() => {
                    setDoctorAccountStatus(selectedDoc.id, 'Rejected');
                    setSelectedDoc(null);
                  }}
                  variant="danger"
                  size="sm"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Suspend"
                  onPress={() => {
                    setDoctorAccountStatus(selectedDoc.id, 'Suspended');
                    setSelectedDoc(null);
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
  alias: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    marginTop: 3,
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
    gap: 4,
    marginBottom: Spacing.md,
  },
  kv: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
  },
  privacyNotice: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.md,
  },
  privacyText: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    flex: 1,
  },
  sectionHeading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  docPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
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
  emptyMeta: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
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
