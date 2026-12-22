import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageSquare,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react-native';

import { BarChartCard } from '@/components/common/BarChartCard';
import { PadmaLogo } from '@/components/common/PadmaLogo';
import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { APPLICATION_STATUS_TONE, formatINR } from '@/utils/formatters';

export default function HospitalDashboardScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const {
    currentHospital,
    vacancies,
    applications,
    recruitments,
    payments,
    unreadNotificationCount,
  } = usePadmaPath();

  const myVacancies = useMemo(
    () => vacancies.filter((v) => v.hospitalId === currentHospital.id),
    [vacancies, currentHospital.id]
  );
  const myApps = useMemo(
    () => applications.filter((a) => a.hospitalId === currentHospital.id),
    [applications, currentHospital.id]
  );
  const myRecruitments = useMemo(
    () => recruitments.filter((r) => r.hospitalId === currentHospital.id),
    [recruitments, currentHospital.id]
  );
  const myPayments = useMemo(
    () => payments.filter((p) => p.hospitalId === currentHospital.id),
    [payments, currentHospital.id]
  );

  const metrics = useMemo(() => {
    const activeVacancies = myVacancies.filter((v) => v.status === 'Active').length;
    const totalApps = myApps.length;
    const shortlisted = myApps.filter((a) => a.status === 'Shortlisted').length;
    const discussions = myApps.filter(
      (a) => a.status === 'Discussion Requested' || a.status === 'Discussion in Progress'
    ).length;
    const selected = myApps.filter(
      (a) => a.status === 'Selected' || a.status === 'Offer Accepted' || a.status === 'Joined'
    ).length;
    const confirmations = myRecruitments.filter((r) => r.recruitmentConfirmed).length;
    const pendingPayments = myPayments.filter((p) => p.status === 'Pending').length;
    const historyCount = myRecruitments.length;

    return {
      activeVacancies,
      totalApps,
      shortlisted,
      discussions,
      selected,
      confirmations,
      pendingPayments,
      historyCount,
    };
  }, [myApps, myPayments, myRecruitments, myVacancies]);

  const chartData = [
    { label: 'Applied', value: myApps.filter((a) => a.status === 'Applied').length },
    { label: 'Shortlist', value: metrics.shortlisted, color: PadmaColors.success },
    { label: 'Discuss', value: metrics.discussions, color: PadmaColors.gold },
    { label: 'Selected', value: metrics.selected, color: PadmaColors.info },
    { label: 'Confirmed', value: metrics.confirmations, color: PadmaColors.primaryTeal },
  ];

  return (
    <ResponsiveShell role="hospital">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.topHeader}>
          <View style={styles.hospRow}>
            <View style={styles.hospBadge}>
              <Building2 size={22} color={PadmaColors.gold} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.portalLabel}>Hospital / Recruiter Portal</Text>
                <ShieldCheck size={14} color={PadmaColors.success} />
              </View>
              <Text numberOfLines={1} style={styles.hospName}>
                {currentHospital.name}
              </Text>
              <Text numberOfLines={1} style={styles.hospMeta}>
                {currentHospital.city}, {currentHospital.state} • {currentHospital.verificationStatus}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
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

        {/* 8 Summary Metrics */}
        <View style={styles.kpiGrid}>
          {[
            { label: 'Active Vacancies', val: metrics.activeVacancies, icon: Briefcase },
            { label: 'Total Applications', val: metrics.totalApps, icon: Users },
            { label: 'Shortlisted Doctors', val: metrics.shortlisted, icon: CheckCircle2 },
            { label: 'Ongoing Discussions', val: metrics.discussions, icon: MessageSquare },
            { label: 'Selected / Offers', val: metrics.selected, icon: ShieldCheck },
            { label: 'Confirmed Hires', val: metrics.confirmations, icon: CheckCircle2 },
            { label: 'Pending Payments', val: metrics.pendingPayments, icon: CreditCard },
            { label: 'Recruitment History', val: metrics.historyCount, icon: Clock },
          ].map((item) => {
            const IconComp = item.icon;
            return (
              <View
                key={item.label}
                style={[styles.kpiCard, Shadows.soft, isDesktop && styles.kpiDesktop]}
              >
                <View style={styles.kpiTop}>
                  <IconComp size={15} color={PadmaColors.primaryTeal} />
                  <Text style={styles.kpiVal}>{item.val}</Text>
                </View>
                <Text style={styles.kpiLabel}>{item.label}</Text>
              </View>
            );
          })}
        </View>

        {/* Primary CTA */}
        <View style={[styles.ctaBanner, Shadows.card]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.ctaTitle}>Sequential Anonymised Applicant Queue</Text>
            <Text style={styles.ctaSub}>
              Review the next eligible anonymised doctor profile, start in-app audio/chat discussions, or manage vacancies.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
            <Button
              title="Open Applicant Queue"
              onPress={() => router.push('/(hospital)/applicants')}
              variant="gold"
              size="md"
            />
            <Button
              title="Post Vacancy"
              onPress={() => router.push('/(hospital)/vacancies')}
              variant="outline"
              size="md"
              icon={<Plus size={16} color={PadmaColors.white} />}
              style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderColor: PadmaColors.goldBorder }}
              textStyle={{ color: PadmaColors.white }}
            />
          </View>
        </View>

        <View style={isDesktop ? styles.desktopCols : undefined}>
          <View style={isDesktop ? { flex: 1 } : undefined}>
            <BarChartCard
              title="Hospital Recruitment Funnel"
              subtitle="Live count across sequential review & placement stages"
              data={chartData}
            />
          </View>

          <View style={[styles.card, Shadows.soft, isDesktop ? { flex: 1 } : undefined]}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Recent Queue & Placements</Text>
              <Pressable onPress={() => router.push('/(hospital)/applicants')}>
                <Text style={styles.linkText}>Review Queue →</Text>
              </Pressable>
            </View>
            {myApps.slice(0, 4).map((app) => {
              const vac = vacancies.find((v) => v.id === app.vacancyId);
              const tone = APPLICATION_STATUS_TONE[app.status];
              return (
                <Pressable
                  key={app.id}
                  onPress={() => router.push('/(hospital)/applicants')}
                  style={styles.listRow}
                >
                  <View style={{ flex: 1, marginRight: Spacing.sm }}>
                    <Text numberOfLines={1} style={styles.rowTitle}>
                      {app.anonymisedDoctorLabel}
                    </Text>
                    <Text numberOfLines={1} style={styles.rowSub}>
                      {vac?.jobTitle} • Queue #{app.queuePosition} ({app.queueDecision})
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

            {myRecruitments[0] ? (
              <View style={styles.latestHire}>
                <Text style={styles.latestHireTitle}>Latest Recruitment Record</Text>
                <Text style={styles.latestHireSub}>
                  {myRecruitments[0].jobTitle} • Agreed:{' '}
                  {formatINR(myRecruitments[0].finalAgreedSalary)} • Commission:{' '}
                  {formatINR(myRecruitments[0].calculatedCommission)} ({myRecruitments[0].paymentStatus})
                </Text>
              </View>
            ) : null}
          </View>
        </View>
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
  hospRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  hospBadge: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.deepTeal,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  portalLabel: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  hospName: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  hospMeta: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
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
  kpiCard: {
    width: '48.6%',
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
  },
  kpiDesktop: {
    width: '24%',
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kpiVal: {
    ...Typography.h2,
    color: PadmaColors.primaryTeal,
  },
  kpiLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
  ctaBanner: {
    backgroundColor: PadmaColors.deepTeal,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    padding: Spacing.lg,
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  ctaTitle: {
    ...Typography.h2,
    color: PadmaColors.white,
  },
  ctaSub: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 4,
    lineHeight: 19,
  },
  desktopCols: {
    flexDirection: 'row',
    gap: Spacing.base,
    alignItems: 'flex-start',
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  linkText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  rowTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  rowSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  latestHire: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
  },
  latestHireTitle: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
  },
  latestHireSub: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 3,
  },
});
