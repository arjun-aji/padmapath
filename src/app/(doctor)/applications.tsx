import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, FileCheck2, MessageSquare, X } from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { ApplicationStatus } from '@/types';
import { APPLICATION_STATUS_TONE, formatINR } from '@/utils/formatters';
import {
  getDisclosedHospitalIdsForDoctor,
  getHospitalPresentation,
  sanitizeDoctorFacingText,
} from '@/utils/hospitalMasking';

const ALL_STATUSES: (ApplicationStatus | 'All')[] = [
  'All',
  'Applied',
  'Shortlisted',
  'Discussion Requested',
  'Discussion in Progress',
  'Selected',
  'Offer Accepted',
  'Joined',
  'Recruitment Confirmed',
  'Payment Pending',
  'Payment Completed',
  'Closed',
];

export default function DoctorApplicationsScreen() {
  const router = useRouter();
  const {
    currentRole,
    currentDoctor,
    hospitals,
    applications,
    vacancies,
    disclosureConsents,
    doctorRespondToOffer,
  } = usePadmaPath();

  const disclosedIds = useMemo(
    () => getDisclosedHospitalIdsForDoctor(currentDoctor.id, disclosureConsents),
    [currentDoctor.id, disclosureConsents]
  );

  const [filter, setFilter] = useState<ApplicationStatus | 'All'>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const myApps = useMemo(
    () => applications.filter((a) => a.doctorId === currentDoctor.id),
    [applications, currentDoctor.id]
  );

  const filtered = useMemo(() => {
    if (filter === 'All') return myApps;
    return myApps.filter((a) => a.status === filter);
  }, [myApps, filter]);

  const activeApp = useMemo(
    () => myApps.find((a) => a.id === selectedId),
    [myApps, selectedId]
  );
  const activeVac = useMemo(
    () => (activeApp ? vacancies.find((v) => v.id === activeApp.vacancyId) : undefined),
    [activeApp, vacancies]
  );

  return (
    <ResponsiveShell role="doctor">
      <ScreenHeader
        title="My Applications"
        subtitle={`${myApps.length} total • Anonymised ID #${currentDoctor.anonymisedCode}`}
      />

      <View style={styles.tabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {ALL_STATUSES.map((st) => {
            const active = filter === st;
            const count =
              st === 'All'
                ? myApps.length
                : myApps.filter((a) => a.status === st).length;
            return (
              <Pressable
                key={st}
                onPress={() => setFilter(st)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {st} ({count})
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 size={28} color={PadmaColors.primaryTeal} />}
            title="No applications in this status"
            description="Browse verified Permanent and Locum vacancies and apply anonymously."
            actionLabel="Browse Vacancies"
            onAction={() => router.push('/(doctor)/vacancies')}
          />
        ) : (
          filtered.map((app) => {
            const vac = vacancies.find((v) => v.id === app.vacancyId);
            const tone = APPLICATION_STATUS_TONE[app.status];
            const hospPres = getHospitalPresentation({
              hospitalId: app.hospitalId,
              hospitals,
              viewerRole: currentRole ?? 'doctor',
              doctorId: currentDoctor.id,
              disclosureConsents,
              fallbackAnonymisedLabel: vac?.hospitalAnonymisedLabel,
            });
            return (
              <Pressable
                key={app.id}
                onPress={() => setSelectedId(app.id)}
                style={[styles.card, Shadows.card]}
              >
                <View style={styles.cardTop}>
                  <View style={{ flex: 1, marginRight: Spacing.sm }}>
                    <Text numberOfLines={1} style={styles.jobTitle}>
                      {vac?.jobTitle ?? 'Medical Vacancy'}
                    </Text>
                    <Text numberOfLines={1} style={styles.hospName}>
                      {hospPres.displayName} • {vac?.location}
                    </Text>
                  </View>
                  <Badge
                    label={app.status}
                    textColor={tone.text}
                    backgroundColor={tone.bg}
                    borderColor={tone.border}
                  />
                </View>

                <View style={styles.metaStrip}>
                  <Text style={styles.metaText}>
                    Applied {app.appliedAt} • Queue #{app.queuePosition} ({app.queueDecision})
                  </Text>
                  <View style={styles.trackLink}>
                    <Text style={styles.trackText}>Timeline</Text>
                    <ChevronRight size={14} color={PadmaColors.primaryTeal} />
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>

      {/* Application Detail & Timeline Modal */}
      <Modal
        visible={Boolean(activeApp && activeVac)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedId(null)}
      >
        <View style={styles.modalOverlay}>
          {activeApp && activeVac ? (
            <View style={styles.modalSheet}>
              <View style={styles.modalHeader}>
                <View style={{ flex: 1, marginRight: Spacing.md }}>
                  <Text numberOfLines={1} style={styles.modalTitle}>
                    {activeVac.jobTitle}
                  </Text>
                  <Text numberOfLines={1} style={styles.modalSub}>
                    {
                      getHospitalPresentation({
                        hospitalId: activeApp.hospitalId,
                        hospitals,
                        viewerRole: currentRole ?? 'doctor',
                        doctorId: currentDoctor.id,
                        disclosureConsents,
                        fallbackAnonymisedLabel: activeVac.hospitalAnonymisedLabel,
                      }).displayName
                    }{' '}
                    • {activeVac.employmentType}
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedId(null)} hitSlop={10}>
                  <X size={22} color={PadmaColors.textPrimary} />
                </Pressable>
              </View>

              <ScrollView contentContainerStyle={styles.modalBody}>
                <View style={styles.statusBox}>
                  <Text style={styles.statusLabel}>Current Lifecycle Status</Text>
                  <Badge
                    label={activeApp.status}
                    textColor={APPLICATION_STATUS_TONE[activeApp.status].text}
                    backgroundColor={APPLICATION_STATUS_TONE[activeApp.status].bg}
                    borderColor={APPLICATION_STATUS_TONE[activeApp.status].border}
                  />
                </View>

                {activeApp.offerDetails ? (
                  <View style={styles.offerCard}>
                    <Text style={styles.offerTitle}>Recorded Offer Details</Text>
                    <Text style={styles.offerLine}>
                      Salary: {formatINR(activeApp.offerDetails.offeredSalary)} / month
                    </Text>
                    <Text style={styles.offerLine}>
                      Joining Date: {activeApp.offerDetails.joiningDate}
                    </Text>
                    <Text style={styles.offerLine}>{activeApp.offerDetails.notes}</Text>
                    {activeApp.status === 'Selected' ? (
                      <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md }}>
                        <Button
                          title="Accept Offer"
                          onPress={() => doctorRespondToOffer(activeApp.id, true)}
                          variant="success"
                          size="sm"
                          style={{ flex: 1 }}
                        />
                        <Button
                          title="Decline Offer"
                          onPress={() => doctorRespondToOffer(activeApp.id, false)}
                          variant="danger"
                          size="sm"
                          style={{ flex: 1 }}
                        />
                      </View>
                    ) : null}
                  </View>
                ) : null}

                <Text style={styles.timelineHeading}>Application Timeline</Text>
                {activeApp.timeline.map((ev, idx) => {
                  const isLast = idx === activeApp.timeline.length - 1;
                  return (
                    <View key={`${ev.status}-${idx}`} style={styles.tlRow}>
                      <View style={styles.tlRail}>
                        <View style={[styles.tlDot, isLast && styles.tlDotActive]} />
                        {!isLast ? <View style={styles.tlLine} /> : null}
                      </View>
                      <View style={styles.tlContent}>
                        <View style={styles.tlTop}>
                          <Text style={styles.tlStatus}>{ev.status}</Text>
                          <Text style={styles.tlDate}>{ev.timestamp}</Text>
                        </View>
                        <Text style={styles.tlActor}>
                          {sanitizeDoctorFacingText(ev.actor, hospitals, disclosedIds)}
                        </Text>
                        <Text style={styles.tlNote}>
                          {sanitizeDoctorFacingText(ev.note, hospitals, disclosedIds)}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>

              <View style={styles.modalFooter}>
                {(activeApp.status === 'Discussion Requested' ||
                  activeApp.status === 'Discussion in Progress') ? (
                  <Button
                    title="Open In-App Chat"
                    onPress={() => {
                      setSelectedId(null);
                      router.push('/(doctor)/messages');
                    }}
                    variant="gold"
                    icon={<MessageSquare size={16} color={PadmaColors.deepTeal} />}
                    style={{ flex: 1 }}
                  />
                ) : null}
                <Button
                  title="View Vacancy"
                  onPress={() => {
                    const vId = activeVac.id;
                    setSelectedId(null);
                    router.push(`/vacancy/${vId}`);
                  }}
                  variant="outline"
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
  listContent: {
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  jobTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  hospName: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  metaStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  metaText: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  trackLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  trackText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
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
    maxWidth: 680,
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
    marginTop: 2,
  },
  modalBody: {
    padding: Spacing.lg,
  },
  statusBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  statusLabel: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
  },
  offerCard: {
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    marginBottom: Spacing.lg,
  },
  offerTitle: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
    marginBottom: 4,
  },
  offerLine: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 2,
  },
  timelineHeading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginBottom: Spacing.md,
  },
  tlRow: {
    flexDirection: 'row',
    minHeight: 60,
  },
  tlRail: {
    width: 24,
    alignItems: 'center',
  },
  tlDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: PadmaColors.borderStrong,
    marginTop: 4,
  },
  tlDotActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderWidth: 2,
    borderColor: PadmaColors.gold,
  },
  tlLine: {
    flex: 1,
    width: 2,
    backgroundColor: PadmaColors.border,
    marginVertical: 4,
  },
  tlContent: {
    flex: 1,
    paddingBottom: Spacing.md,
    paddingLeft: Spacing.sm,
  },
  tlTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tlStatus: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  tlDate: {
    ...Typography.micro,
    color: PadmaColors.textMuted,
  },
  tlActor: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    marginTop: 2,
  },
  tlNote: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
});
