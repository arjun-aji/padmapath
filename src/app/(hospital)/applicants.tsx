import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  Clock,
  Lock,
  MessageSquare,
  PauseCircle,
  ShieldCheck,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { calculateCommissionAmount } from '@/mock-data/finance';
import { MockApplicationRepository } from '@/services/repository';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Application } from '@/types';
import {
  APPLICATION_STATUS_TONE,
  formatINR,
  QUEUE_DECISION_TONE,
} from '@/utils/formatters';

export default function HospitalApplicantQueueScreen() {
  const router = useRouter();
  const {
    currentHospital,
    vacancies,
    applications,
    doctors,
    rejectQueuedApplicant,
    holdQueuedApplicant,
    approveApplicant,
    startDiscussionForApplicant,
    recordOfferAndSelect,
    markCandidateJoined,
    submitRecruitmentConfirmation,
    requestDisclosureConsent,
  } = usePadmaPath();

  const myVacancies = useMemo(
    () => vacancies.filter((v) => v.hospitalId === currentHospital.id),
    [vacancies, currentHospital.id]
  );

  const [tab, setTab] = useState<'queue' | 'workflow'>('queue');
  const [selectedVacId, setSelectedVacId] = useState<string>(myVacancies[0]?.id ?? 'vac-1');

  // Action Modals
  const [reasonModal, setReasonModal] = useState<{
    mode: 'reject' | 'hold';
    app: Application;
  } | null>(null);
  const [reasonText, setReasonText] = useState('');

  const [offerModalApp, setOfferModalApp] = useState<Application | null>(null);
  const [offeredSalary, setOfferedSalary] = useState('185000');
  const [joiningDate, setJoiningDate] = useState('2027-02-01');
  const [offerNotes, setOfferNotes] = useState('Consultant package approved by Medical Board.');

  const [confirmRecApp, setConfirmRecApp] = useState<Application | null>(null);
  const [finalAgreedSalary, setFinalAgreedSalary] = useState('185000');

  const queueForVacancy = useMemo(
    () => MockApplicationRepository.getQueueForVacancy(applications, selectedVacId),
    [applications, selectedVacId]
  );

  const currentCandidate = useMemo(
    () => MockApplicationRepository.getCurrentReviewCandidate(applications, selectedVacId),
    [applications, selectedVacId]
  );

  const workflowApps = useMemo(
    () =>
      applications.filter(
        (a) =>
          a.hospitalId === currentHospital.id &&
          a.status !== 'Applied' &&
          a.status !== 'Closed'
      ),
    [applications, currentHospital.id]
  );

  const currentDocProfile = currentCandidate
    ? doctors.find((d) => d.id === currentCandidate.doctorId)
    : undefined;

  const currentVacancy = myVacancies.find((v) => v.id === selectedVacId);

  const handleConfirmReason = () => {
    if (!reasonModal) return;
    if (reasonModal.mode === 'reject') {
      rejectQueuedApplicant(reasonModal.app.id, reasonText);
    } else {
      holdQueuedApplicant(reasonModal.app.id, reasonText);
    }
    setReasonModal(null);
    setReasonText('');
  };

  return (
    <ResponsiveShell role="hospital">
      <ScreenHeader
        title="Applicants & Workflow"
        subtitle="Sequential anonymised queue • Private contact details protected"
      />

      {/* Mode Switch */}
      <View style={styles.segmentRow}>
        <Pressable
          onPress={() => setTab('queue')}
          style={[styles.segBtn, tab === 'queue' && styles.segBtnActive]}
        >
          <Text style={[styles.segText, tab === 'queue' && styles.segTextActive]}>
            Sequential Queue
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('workflow')}
          style={[styles.segBtn, tab === 'workflow' && styles.segBtnActive]}
        >
          <Text style={[styles.segText, tab === 'workflow' && styles.segTextActive]}>
            Recruitment Workflow ({workflowApps.length})
          </Text>
        </Pressable>
      </View>

      {tab === 'queue' ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Vacancy Selector */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.vacSelector}
          >
            {myVacancies.map((v) => {
              const active = v.id === selectedVacId;
              const qCount = applications.filter((a) => a.vacancyId === v.id).length;
              return (
                <Pressable
                  key={v.id}
                  onPress={() => setSelectedVacId(v.id)}
                  style={[styles.vacPill, active && styles.vacPillActive]}
                >
                  <Text numberOfLines={1} style={[styles.vacPillText, active && { color: PadmaColors.white }]}>
                    {v.jobTitle} ({qCount})
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.ruleBanner}>
            <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
            <Text style={styles.ruleText}>
              Sequential Review Rule: Only the first eligible anonymised applicant is unlocked. Rejecting releases the next candidate; Hold keeps the applicant in queue.
            </Text>
          </View>

          {!currentCandidate || !currentDocProfile ? (
            <EmptyState
              icon={<Users size={28} color={PadmaColors.primaryTeal} />}
              title="No pending candidates in queue"
              description="All applicants for this vacancy have been reviewed or advanced to the recruitment workflow."
            />
          ) : (
            <View style={[styles.activeCard, Shadows.card]}>
              <View style={styles.activeHeader}>
                <View>
                  <Text style={styles.queueBadgeText}>
                    ACTIVE QUEUE POSITION #{currentCandidate.queuePosition}
                  </Text>
                  <Text style={styles.anonTitle}>{currentCandidate.anonymisedDoctorLabel}</Text>
                </View>
                <Badge
                  label={currentCandidate.queueDecision}
                  textColor={QUEUE_DECISION_TONE[currentCandidate.queueDecision].text}
                  backgroundColor={QUEUE_DECISION_TONE[currentCandidate.queueDecision].bg}
                  borderColor={QUEUE_DECISION_TONE[currentCandidate.queueDecision].border}
                />
              </View>

              <View style={styles.anonymisedBox}>
                <Text style={styles.specLine}>
                  Specialization: {currentDocProfile.specialization} •{' '}
                  {currentDocProfile.yearsOfExperience} Years Experience
                </Text>
                <Text style={styles.qualLine}>
                  Qualifications: {currentDocProfile.qualifications.join(', ')}
                </Text>
                <Text style={styles.qualLine}>
                  Preferred Locations: {currentDocProfile.preferredLocations.join(', ')}
                </Text>
                <Text style={styles.qualLine}>
                  Preference: {currentDocProfile.employmentPreference} • Expected:{' '}
                  {formatINR(currentDocProfile.expectedSalary)}/mo
                </Text>
                <View style={styles.privateNotice}>
                  <Lock size={13} color={PadmaColors.primaryTeal} />
                  <Text style={styles.privateNoticeText}>
                    Personal Name, Phone & Email hidden by PadmaPath Privacy Default
                  </Text>
                </View>
              </View>

              <Text style={styles.coverLabel}>Candidate Application Note</Text>
              <Text style={styles.coverText}>{currentCandidate.coverNote}</Text>

              {currentCandidate.holdReason ? (
                <Text style={styles.holdNote}>On Hold: {currentCandidate.holdReason}</Text>
              ) : null}

              <View style={styles.actionGrid}>
                <Button
                  title="Start Discussion"
                  onPress={() => {
                    startDiscussionForApplicant(currentCandidate.id);
                    router.push('/(hospital)/messages');
                  }}
                  variant="gold"
                  size="sm"
                  icon={<MessageSquare size={14} color={PadmaColors.deepTeal} />}
                  style={{ flex: 1, minWidth: 140 }}
                />
                <Button
                  title="Approve & Shortlist"
                  onPress={() => approveApplicant(currentCandidate.id)}
                  variant="primary"
                  size="sm"
                  icon={<CheckCircle2 size={14} color={PadmaColors.white} />}
                  style={{ flex: 1, minWidth: 140 }}
                />
                <Button
                  title="Hold"
                  onPress={() => {
                    setReasonText('');
                    setReasonModal({ mode: 'hold', app: currentCandidate });
                  }}
                  variant="outline"
                  size="sm"
                  icon={<PauseCircle size={14} color={PadmaColors.textPrimary} />}
                  style={{ flex: 1, minWidth: 100 }}
                />
                <Button
                  title="Reject"
                  onPress={() => {
                    setReasonText('');
                    setReasonModal({ mode: 'reject', app: currentCandidate });
                  }}
                  variant="danger"
                  size="sm"
                  icon={<XCircle size={14} color={PadmaColors.error} />}
                  style={{ flex: 1, minWidth: 100 }}
                />
              </View>
            </View>
          )}

          {/* Locked Remaining Queue */}
          <Text style={styles.sectionHeading}>
            Full Vacancy Queue ({queueForVacancy.length})
          </Text>
          {queueForVacancy.map((item) => {
            const isLocked = item.queueDecision === 'Queued';
            const tone = QUEUE_DECISION_TONE[item.queueDecision];
            return (
              <View key={item.id} style={[styles.queueItem, isLocked && styles.queueItemLocked]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 }}>
                  {isLocked ? (
                    <Lock size={15} color={PadmaColors.textSecondary} />
                  ) : (
                    <Clock size={15} color={PadmaColors.primaryTeal} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.qTitle}>
                      Queue #{item.queuePosition} •{' '}
                      {isLocked ? 'Anonymised Profile Locked' : item.anonymisedDoctorLabel}
                    </Text>
                    <Text style={styles.qSub}>
                      {isLocked
                        ? 'Automatically unlocks if earlier candidate is rejected or approved'
                        : `Status: ${item.status}`}
                    </Text>
                  </View>
                </View>
                <Badge
                  label={item.queueDecision}
                  textColor={tone.text}
                  backgroundColor={tone.bg}
                  borderColor={tone.border}
                />
              </View>
            );
          })}
        </ScrollView>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {workflowApps.length === 0 ? (
            <EmptyState
              icon={<UserCheck size={28} color={PadmaColors.primaryTeal} />}
              title="No active candidates in workflow"
              description="Approve or start a discussion with an applicant from the Sequential Queue."
            />
          ) : (
            workflowApps.map((app) => {
              const vac = vacancies.find((v) => v.id === app.vacancyId);
              const tone = APPLICATION_STATUS_TONE[app.status];
              return (
                <View key={app.id} style={[styles.wfCard, Shadows.card]}>
                  <View style={styles.wfTop}>
                    <View style={{ flex: 1, marginRight: Spacing.sm }}>
                      <Text style={styles.wfDoctor}>{app.anonymisedDoctorLabel}</Text>
                      <Text style={styles.wfVac}>{vac?.jobTitle}</Text>
                    </View>
                    <Badge
                      label={app.status}
                      textColor={tone.text}
                      backgroundColor={tone.bg}
                      borderColor={tone.border}
                    />
                  </View>

                  {app.offerDetails ? (
                    <View style={styles.offerSummary}>
                      <Text style={styles.offerText}>
                        Recorded Offer: {formatINR(app.offerDetails.offeredSalary)}/mo • Joining:{' '}
                        {app.offerDetails.joiningDate}
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.wfButtons}>
                    <Button
                      title="Open Chat / Audio"
                      onPress={() => {
                        startDiscussionForApplicant(app.id);
                        router.push('/(hospital)/messages');
                      }}
                      variant="secondary"
                      size="sm"
                    />

                    {(app.status === 'Shortlisted' ||
                      app.status === 'Discussion Requested' ||
                      app.status === 'Discussion in Progress') ? (
                      <Button
                        title="Select & Record Offer"
                        onPress={() => {
                          setOfferedSalary(String(vac?.maximumSalary ?? 150000));
                          setOfferModalApp(app);
                        }}
                        variant="gold"
                        size="sm"
                      />
                    ) : null}

                    {app.status === 'Offer Accepted' ? (
                      <Button
                        title="Confirm Joined"
                        onPress={() => markCandidateJoined(app.id)}
                        variant="primary"
                        size="sm"
                      />
                    ) : null}

                    {app.status === 'Joined' ? (
                      <Button
                        title="Submit Recruitment Confirmation"
                        onPress={() => {
                          setFinalAgreedSalary(
                            String(app.offerDetails?.offeredSalary ?? vac?.maximumSalary ?? 150000)
                          );
                          setConfirmRecApp(app);
                        }}
                        variant="success"
                        size="sm"
                      />
                    ) : null}

                    {(app.status === 'Selected' || app.status === 'Offer Accepted') ? (
                      <Button
                        title="Request Contact Consent"
                        onPress={() =>
                          requestDisclosureConsent(
                            app.doctorId,
                            `Onboarding coordination for ${vac?.jobTitle ?? 'role'}`,
                            ['email', 'phone']
                          )
                        }
                        variant="outline"
                        size="sm"
                      />
                    ) : null}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}

      {/* Hold / Reject Reason Modal */}
      <Modal
        visible={Boolean(reasonModal)}
        transparent
        animationType="fade"
        onRequestClose={() => setReasonModal(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {reasonModal?.mode === 'reject' ? 'Reject Applicant' : 'Place Applicant on Hold'}
              </Text>
              <Pressable onPress={() => setReasonModal(null)} hitSlop={10}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <Text style={styles.modalDesc}>
              {reasonModal?.mode === 'reject'
                ? 'Rejecting will close this application and automatically release the next eligible doctor in the queue.'
                : 'Placing on Hold keeps this candidate in your active review queue.'}
            </Text>
            <InputField
              label="Reason / Internal Note"
              value={reasonText}
              onChangeText={setReasonText}
              placeholder="e.g. Reviewing shift availability with HOD..."
            />
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <Button
                title="Cancel"
                onPress={() => setReasonModal(null)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title={reasonModal?.mode === 'reject' ? 'Confirm Reject' : 'Confirm Hold'}
                onPress={handleConfirmReason}
                variant={reasonModal?.mode === 'reject' ? 'danger' : 'primary'}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Record Offer & Select Modal */}
      <Modal
        visible={Boolean(offerModalApp)}
        transparent
        animationType="fade"
        onRequestClose={() => setOfferModalApp(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Mark Selected & Record Offer</Text>
              <Pressable onPress={() => setOfferModalApp(null)} hitSlop={10}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <InputField
              label="Offered Monthly Salary (₹)"
              value={offeredSalary}
              onChangeText={setOfferedSalary}
              keyboardType="numeric"
            />
            <InputField
              label="Expected Joining Date"
              value={joiningDate}
              onChangeText={setJoiningDate}
            />
            <InputField
              label="Offer Notes"
              value={offerNotes}
              onChangeText={setOfferNotes}
              multiline
            />
            <Button
              title="Record Offer & Mark Selected"
              onPress={() => {
                if (!offerModalApp) return;
                recordOfferAndSelect(
                  offerModalApp.id,
                  Number(offeredSalary) || 150000,
                  joiningDate,
                  offerNotes
                );
                setOfferModalApp(null);
              }}
              variant="gold"
              fullWidth
            />
          </View>
        </View>
      </Modal>

      {/* Submit Recruitment Confirmation Modal */}
      <Modal
        visible={Boolean(confirmRecApp)}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmRecApp(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Recruitment Confirmation</Text>
              <Pressable onPress={() => setConfirmRecApp(null)} hitSlop={10}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            {confirmRecApp ? (() => {
              const vac = vacancies.find((v) => v.id === confirmRecApp.vacancyId);
              const orig = vac?.maximumSalary ?? 100000;
              const agreed = Number(finalAgreedSalary) || orig;
              const comm = calculateCommissionAmount(orig, agreed, 1);
              return (
                <>
                  <Text style={styles.modalDesc}>
                    Honest outcome reporting per Hospital Terms. Original Max Salary:{' '}
                    {formatINR(orig)}.
                  </Text>
                  <InputField
                    label="Final Agreed Monthly Salary (₹)"
                    value={finalAgreedSalary}
                    onChangeText={setFinalAgreedSalary}
                    keyboardType="numeric"
                  />
                  <View style={styles.commPreview}>
                    <Text style={styles.commLabel}>
                      Planned Commission (1% × MAX(Orig, Final)): {formatINR(comm)}
                    </Text>
                    <Text style={styles.commSub}>
                      Super Admin verifies recruitment via hospital official contact. Payment status remains separate.
                    </Text>
                  </View>
                  <Button
                    title="Submit for Admin Verification"
                    onPress={() => {
                      submitRecruitmentConfirmation(confirmRecApp.id, agreed);
                      setConfirmRecApp(null);
                    }}
                    variant="primary"
                    fullWidth
                  />
                </>
              );
            })() : null}
          </View>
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
    marginBottom: Spacing.sm,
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
  vacSelector: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  vacPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    maxWidth: 260,
  },
  vacPillActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  vacPillText: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
  },
  ruleBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  ruleText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    flex: 1,
    lineHeight: 18,
  },
  activeCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    borderColor: PadmaColors.gold,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  activeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  queueBadgeText: {
    ...Typography.micro,
    color: PadmaColors.gold,
    backgroundColor: PadmaColors.deepTeal,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    marginBottom: 4,
  },
  anonTitle: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
  },
  anonymisedBox: {
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
    gap: 4,
    marginBottom: Spacing.md,
  },
  specLine: {
    ...Typography.bodySemiBold,
    color: PadmaColors.primaryTeal,
    fontSize: 14,
  },
  qualLine: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
  },
  privateNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
  privateNoticeText: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
  },
  coverLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  coverText: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    fontSize: 14,
    marginTop: 3,
    marginBottom: Spacing.md,
  },
  holdNote: {
    ...Typography.small,
    color: PadmaColors.warning,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sectionHeading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  queueItemLocked: {
    backgroundColor: PadmaColors.surfaceAlt,
  },
  qTitle: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  qSub: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  wfCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  wfTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  wfDoctor: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  wfVac: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  offerSummary: {
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  offerText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '600',
  },
  wfButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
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
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  modalDesc: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 19,
  },
  commPreview: {
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  commLabel: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  commSub: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
});
