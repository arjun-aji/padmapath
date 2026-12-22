import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react-native';

import { PadmaLogo } from '@/components/common/PadmaLogo';
import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { VacancyCard } from '@/components/VacancyCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import {
  APPLICATION_STATUS_TONE,
  computeDoctorCompleteness,
  formatINR,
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

  const completeness = computeDoctorCompleteness(currentDoctor);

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

  return (
    <ResponsiveShell role="doctor">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Bar */}
        <View style={styles.topHeader}>
          <View style={styles.profileRow}>
            <Image
              source={require('@/assets/images/healthcare/doctor-avatar.jpg')}
              style={styles.avatar}
              contentFit="cover"
            />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.greetSub}>Welcome back,</Text>
                <Badge
                  label={`#${currentDoctor.anonymisedCode}`}
                  textColor={PadmaColors.primaryTeal}
                  backgroundColor={PadmaColors.goldTint}
                  borderColor={PadmaColors.goldBorder}
                />
              </View>
              <Text numberOfLines={1} style={styles.doctorName}>
                {currentDoctor.fullName}
              </Text>
              <Text numberOfLines={1} style={styles.doctorMeta}>
                {currentDoctor.specialization} • {currentDoctor.employmentPreference} Roles
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            {!isDesktop ? <PadmaLogo variant="emblem" width={40} height={36} /> : null}
            <Pressable
              onPress={() => router.push('/notifications')}
              style={[styles.bellBtn, Shadows.soft]}
            >
              <Bell size={19} color={PadmaColors.primaryTeal} />
              {unreadNotificationCount > 0 ? (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeText}>{unreadNotificationCount}</Text>
                </View>
              ) : null}
            </Pressable>
          </View>
        </View>

        {/* Summary KPI Strip */}
        <View style={[styles.kpiGrid, isDesktop && styles.kpiGridDesktop]}>
          <Pressable
            onPress={() => router.push('/(doctor)/profile')}
            style={[styles.kpiCard, Shadows.soft]}
          >
            <Text style={styles.kpiVal}>{completeness}%</Text>
            <Text style={styles.kpiLabel}>Profile Completion</Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${completeness}%` }]} />
            </View>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(doctor)/applications')}
            style={[styles.kpiCard, Shadows.soft]}
          >
            <View style={styles.kpiIconRow}>
              <FileCheck2 size={16} color={PadmaColors.primaryTeal} />
              <Text style={styles.kpiVal}>{myApps.length}</Text>
            </View>
            <Text style={styles.kpiLabel}>Active Applications</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(doctor)/messages')}
            style={[styles.kpiCard, Shadows.soft]}
          >
            <View style={styles.kpiIconRow}>
              <MessageSquare size={16} color={PadmaColors.gold} />
              <Text style={styles.kpiVal}>{discussionRequests.length}</Text>
            </View>
            <Text style={styles.kpiLabel}>Discussion Requests</Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(doctor)/vacancies')}
            style={[styles.kpiCard, Shadows.soft]}
          >
            <View style={styles.kpiIconRow}>
              <Bookmark size={16} color={PadmaColors.success} />
              <Text style={styles.kpiVal}>{savedVacancyIds.length}</Text>
            </View>
            <Text style={styles.kpiLabel}>Saved Vacancies</Text>
          </Pressable>
        </View>

        {/* Pending Discussion & Offer Requests */}
        {discussionRequests.map((req) => {
          const vac = vacancies.find((v) => v.id === req.vacancyId);
          const hospPres = getHospitalPresentation({
            hospitalId: req.hospitalId,
            hospitals,
            viewerRole: currentRole ?? 'doctor',
            doctorId: currentDoctor.id,
            disclosureConsents,
          });
          return (
            <View key={req.id} style={[styles.actionBanner, Shadows.card]}>
              <View style={{ flex: 1 }}>
                <Badge
                  label={req.status}
                  textColor="#9A6B12"
                  backgroundColor={PadmaColors.goldTint}
                  borderColor={PadmaColors.goldBorder}
                />
                <Text style={styles.bannerTitle}>
                  {hospPres.displayName} has requested an in-app discussion
                </Text>
                <Text style={styles.bannerSub}>
                  For {vac?.jobTitle ?? 'Specialist Role'} • Your personal phone remains private
                </Text>
              </View>
              <Button
                title="Open Chat & Audio"
                onPress={() => router.push('/(doctor)/messages')}
                variant="gold"
                size="sm"
              />
            </View>
          );
        })}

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
                <Text style={styles.bannerTitle}>
                  Selected by {hospPres.displayName} for {vac?.jobTitle ?? 'Position'}
                </Text>
                {offerApp.offerDetails ? (
                  <Text style={styles.bannerSub}>
                    Offered Package: {formatINR(offerApp.offerDetails.offeredSalary)} / mo • Joining:{' '}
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
                  icon={<CheckCircle2 size={14} color={PadmaColors.white} />}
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

        {/* Privacy Assurance */}
        <View style={styles.privacyStrip}>
          <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
          <Text style={styles.privacyStripText}>
            Privacy Guarantee: Hospitals view only your anonymised profile (#{currentDoctor.anonymisedCode}) until you explicitly authorise contact sharing.
          </Text>
        </View>

        {/* Recommended Vacancies */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recommended Vacancies</Text>
          <Pressable
            onPress={() => router.push('/(doctor)/vacancies')}
            style={styles.seeAllBtn}
          >
            <Text style={styles.seeAllText}>Browse All</Text>
            <ChevronRight size={15} color={PadmaColors.primaryTeal} />
          </Pressable>
        </View>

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

        {/* Recent Applications */}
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
      </ScrollView>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.base,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: PadmaColors.gold,
    marginRight: Spacing.md,
  },
  greetSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  doctorName: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
  },
  doctorMeta: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: PadmaColors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: PadmaColors.deepTeal,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  kpiGridDesktop: {
    flexWrap: 'nowrap',
  },
  kpiCard: {
    width: '48.7%',
    flexGrow: 1,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
  },
  kpiIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  kpiVal: {
    ...Typography.h1,
    color: PadmaColors.primaryTeal,
  },
  kpiLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: PadmaColors.tealSurface,
    marginTop: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: PadmaColors.gold,
  },
  actionBanner: {
    backgroundColor: PadmaColors.deepTeal,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    padding: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  offerBanner: {
    backgroundColor: PadmaColors.primaryTeal,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    padding: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  bannerTitle: {
    ...Typography.h3,
    color: PadmaColors.white,
    marginTop: 8,
  },
  bannerSub: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 3,
  },
  privacyStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  privacyStripText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    flex: 1,
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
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
