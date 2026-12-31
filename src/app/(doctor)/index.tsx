import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  FileText,
  MessageSquare,
} from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { ProfileCompletionGate } from '@/components/doctor/ProfileCompletionGate';
import { VacancyCard } from '@/components/VacancyCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import {
  APPLICATION_STATUS_TONE,
  formatINR,
  getDoctorProfileGate,
} from '@/utils/formatters';
import { getHospitalPresentation } from '@/utils/hospitalMasking';

export default function DoctorDashboardScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const {
    currentRole,
    currentDoctor,
    hospitals,
    vacancies,
    applications,
    disclosureConsents,
    savedVacancyIds,
    toggleSaveVacancy,
    unreadNotificationCount,
    doctorRespondToOffer,
  } = usePadmaPath();

  const profileGate = useMemo(() => getDoctorProfileGate(currentDoctor), [currentDoctor]);
  const completeness = profileGate.percent;

  const myApps = useMemo(
    () => applications.filter((a) => a.doctorId === currentDoctor.id),
    [applications, currentDoctor.id]
  );

  const discussionRequests = useMemo(
    () =>
      myApps.filter(
        (a) => a.status === 'Discussion Requested' || a.status === 'Discussion in Progress'
      ),
    [myApps]
  );

  const shortlistedCount = useMemo(
    () => myApps.filter((a) => a.status === 'Shortlisted').length,
    [myApps]
  );

  const pendingOffers = useMemo(
    () => myApps.filter((a) => a.status === 'Selected'),
    [myApps]
  );

  const recommendedVacancies = useMemo(
    () =>
      vacancies
        .filter((v) => v.status === 'Active')
        .sort((a, b) =>
          a.specialization === currentDoctor.specialization ? -1 : b.maximumSalary - a.maximumSalary
        )
        .slice(0, 3),
    [vacancies, currentDoctor.specialization]
  );

  const primaryDiscussion = discussionRequests[0];
  const primaryDiscussionHosp = primaryDiscussion
    ? getHospitalPresentation({
        hospitalId: primaryDiscussion.hospitalId,
        hospitals,
        viewerRole: currentRole ?? 'doctor',
        doctorId: currentDoctor.id,
        disclosureConsents,
      })
    : null;

  return (
    <ResponsiveShell role="doctor" darkTopBleed>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Curved Dark-Teal Header matching PadmaPath Dashboard Mockup */}
        <View style={styles.darkHeader}>
          <View style={styles.bellRow}>
            <Pressable
              onPress={() => router.push('/notifications')}
              style={styles.bellBtn}
              hitSlop={10}
            >
              <Bell size={20} color={PadmaColors.white} />
              {unreadNotificationCount > 0 ? <View style={styles.bellDot} /> : null}
            </Pressable>
          </View>

          <View style={styles.profileGreetRow}>
            <Image
              source={require('@/assets/images/healthcare/doctor-avatar.jpg')}
              style={styles.avatar}
              contentFit="cover"
            />
            <View style={{ flex: 1, marginRight: Spacing.sm }}>
              <Text style={styles.welcomeLabel}>Welcome back,</Text>
              <Text numberOfLines={1} style={styles.doctorName}>
                {currentDoctor.fullName} 👋
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/(doctor)/profile')}
              style={styles.profilePctPill}
            >
              <Text style={styles.profilePctText}>Profile {completeness}%</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.bodyPad}>
          {/* Overlapping Warm Cream/Gold Discussion Request Card */}
          {primaryDiscussion && primaryDiscussionHosp ? (
            <Pressable
              onPress={() => router.push('/(doctor)/messages')}
              style={[styles.discussionBanner, Shadows.card]}
            >
              <View style={styles.discussionIconBox}>
                <MessageSquare size={20} color={PadmaColors.primaryTeal} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.discussionTitle}>New Discussion Request</Text>
                <Text numberOfLines={2} style={styles.discussionSub}>
                  {primaryDiscussionHosp.displayName} wants to discuss your application.
                </Text>
              </View>
              <ChevronRight size={19} color={PadmaColors.primaryTeal} />
            </Pressable>
          ) : null}

          {/* Pending Formal Offer Banner */}
          {pendingOffers.map((offerApp) => {
            const vac = vacancies.find((v) => v.id === offerApp.vacancyId);
            const hospPres = getHospitalPresentation({
              hospitalId: offerApp.hospitalId,
              hospitals,
              viewerRole: currentRole ?? 'doctor',
              doctorId: currentDoctor.id,
              disclosureConsents,
            });
            return (
              <View key={offerApp.id} style={[styles.offerBanner, Shadows.card]}>
                <View style={{ flex: 1 }}>
                  <Badge
                    label="Offer Recorded • Action Needed"
                    textColor={PadmaColors.success}
                    backgroundColor={PadmaColors.successBg}
                    borderColor={PadmaColors.successBorder}
                  />
                  <Text style={styles.offerTitle}>
                    Selected by {hospPres.displayName} for {vac?.jobTitle ?? 'Position'}
                  </Text>
                  {offerApp.offerDetails ? (
                    <Text style={styles.offerSub}>
                      Package: {formatINR(offerApp.offerDetails.offeredSalary)} / mo • Joining:{' '}
                      {offerApp.offerDetails.joiningDate}
                    </Text>
                  ) : null}
                </View>
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  <Button
                    title="Accept Offer"
                    onPress={() => doctorRespondToOffer(offerApp.id, true)}
                    variant="success"
                    size="sm"
                  />
                  <Button
                    title="Decline"
                    onPress={() => doctorRespondToOffer(offerApp.id, false)}
                    variant="danger"
                    size="sm"
                  />
                </View>
              </View>
            );
          })}

          {/* 3 Clean Metric Cards matching Reference Mockup */}
          <View style={styles.metricsRow}>
            <Pressable
              onPress={() => router.push('/(doctor)/applications')}
              style={[styles.metricCard, Shadows.soft]}
            >
              <FileText size={18} color={PadmaColors.primaryTeal} />
              <Text style={styles.metricVal}>{myApps.length}</Text>
              <Text style={styles.metricLabel}>Applications</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(doctor)/messages')}
              style={[styles.metricCard, Shadows.soft]}
            >
              <Calendar size={18} color={PadmaColors.primaryTeal} />
              <Text style={styles.metricVal}>{discussionRequests.length}</Text>
              <Text style={styles.metricLabel}>Discussions</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(doctor)/applications')}
              style={[styles.metricCard, Shadows.soft]}
            >
              <CheckCircle2 size={18} color={PadmaColors.success} />
              <Text style={styles.metricVal}>{shortlistedCount}</Text>
              <Text style={styles.metricLabel}>Shortlisted</Text>
            </Pressable>
          </View>

          {/* Recommended Vacancies */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recommended Vacancies</Text>
            {profileGate.isVacancyUnlocked ? (
              <Pressable
                onPress={() => router.push('/(doctor)/vacancies')}
                style={styles.seeAllBtn}
              >
                <Text style={styles.seeAllText}>View All</Text>
                <ChevronRight size={15} color={PadmaColors.primaryTeal} />
              </Pressable>
            ) : null}
          </View>

          {!profileGate.isVacancyUnlocked ? (
            <ProfileCompletionGate gate={profileGate} compact />
          ) : (
            <View style={isDesktop ? styles.desktopCardsGrid : undefined}>
              {recommendedVacancies.map((vac) => {
                const app = myApps.find((a) => a.vacancyId === vac.id);
                const hospPres = getHospitalPresentation({
                  hospitalId: vac.hospitalId,
                  hospitals,
                  viewerRole: currentRole ?? 'doctor',
                  doctorId: currentDoctor.id,
                  disclosureConsents,
                  fallbackAnonymisedLabel: vac.hospitalAnonymisedLabel,
                });
                return (
                  <View key={vac.id} style={isDesktop ? styles.desktopCardItem : undefined}>
                    <VacancyCard
                      vacancy={vac}
                      hospitalDisplayName={hospPres.displayName}
                      masked={hospPres.isMasked}
                      saved={savedVacancyIds.includes(vac.id)}
                      appliedStatus={app?.status}
                      onPress={() => router.push(`/vacancy/${vac.id}`)}
                      onToggleSave={() => toggleSaveVacancy(vac.id)}
                      onApply={() => router.push(`/vacancy/${vac.id}`)}
                    />
                  </View>
                );
              })}
            </View>
          )}

          {/* Recent Recruitment Status */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Recruitment Status</Text>
            <Pressable
              onPress={() => router.push('/(doctor)/applications')}
              style={styles.seeAllBtn}
            >
              <Text style={styles.seeAllText}>All ({myApps.length})</Text>
              <ChevronRight size={15} color={PadmaColors.primaryTeal} />
            </Pressable>
          </View>

          {myApps.slice(0, 3).map((app) => {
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
                onPress={() => router.push('/(doctor)/applications')}
                style={[styles.appRow, Shadows.soft]}
              >
                <View style={{ flex: 1, marginRight: Spacing.sm }}>
                  <Text numberOfLines={1} style={styles.appTitle}>
                    {vac?.jobTitle ?? 'Medical Vacancy'}
                  </Text>
                  <Text numberOfLines={1} style={styles.appHosp}>
                    {hospPres.displayName} • Updated {app.updatedAt}
                  </Text>
                </View>
                <Badge
                  label={app.status}
                  textColor={tone.text}
                  backgroundColor={tone.bg}
                  borderColor={tone.border}
                />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  darkHeader: {
    backgroundColor: PadmaColors.deepTeal,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: 46,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  bellRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: Spacing.xs,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PadmaColors.error,
  },
  profileGreetRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: PadmaColors.gold,
    marginRight: Spacing.md,
  },
  welcomeLabel: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.78)',
  },
  doctorName: {
    ...Typography.h2,
    color: PadmaColors.white,
    marginTop: 1,
  },
  profilePctPill: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  profilePctText: {
    ...Typography.small,
    color: PadmaColors.lightGold,
    fontWeight: '700',
  },
  bodyPad: {
    paddingHorizontal: Spacing.base,
  },
  discussionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: '#FBF1D4',
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    marginTop: -28,
    marginBottom: Spacing.base,
  },
  discussionIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(212,177,95,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discussionTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  discussionSub: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 2,
  },
  offerBanner: {
    backgroundColor: PadmaColors.primaryTeal,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    padding: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  offerTitle: {
    ...Typography.h3,
    color: PadmaColors.white,
    marginTop: 8,
  },
  offerSub: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 3,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  metricCard: {
    flex: 1,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
  },
  metricVal: {
    ...Typography.h1,
    color: PadmaColors.textPrimary,
    marginTop: 6,
  },
  metricLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAllText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  desktopCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  desktopCardItem: {
    width: '48.8%',
  },
  appRow: {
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
  appTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  appHosp: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
});
