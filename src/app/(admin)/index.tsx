import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react-native';

import { BarChartCard } from '@/components/common/BarChartCard';
import { PadmaLogo } from '@/components/common/PadmaLogo';
import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { MONTHLY_REVENUE_SERIES } from '@/mock-data/finance';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { formatINR } from '@/utils/formatters';

export default function SuperAdminOverviewScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const {
    doctors,
    hospitals,
    vacancies,
    applications,
    recruitments,
    commissions,
    payments,
    unreadNotificationCount,
  } = usePadmaPath();

  const stats = useMemo(() => {
    const totalDoctors = doctors.length;
    const totalHospitals = hospitals.length;
    const verifiedHospitals = hospitals.filter((h) => h.verificationStatus === 'Verified').length;
    const pendingHospitals = hospitals.filter((h) => h.verificationStatus === 'Pending').length;
    const totalVacancies = vacancies.length;
    const permanentVacancies = vacancies.filter((v) => v.employmentType === 'Permanent').length;
    const locumVacancies = vacancies.filter((v) => v.employmentType === 'Locum').length;
    const totalApplications = applications.length;
    const activeDiscussions = applications.filter(
      (a) => a.status === 'Discussion Requested' || a.status === 'Discussion in Progress'
    ).length;
    const successfulRecruitments = recruitments.filter((r) => r.recruitmentConfirmed).length;
    const totalCommission = commissions
      .filter((c) => c.status !== 'Refunded')
      .reduce((acc, c) => acc + c.amount, 0);
    const pendingPayments = payments.filter((p) => p.status === 'Pending').length;

    return {
      totalDoctors,
      totalHospitals,
      verifiedHospitals,
      pendingHospitals,
      totalVacancies,
      permanentVacancies,
      locumVacancies,
      totalApplications,
      activeDiscussions,
      successfulRecruitments,
      totalCommission,
      pendingPayments,
    };
  }, [applications, commissions, doctors, hospitals, payments, recruitments, vacancies]);

  const kpiCards = [
    { label: 'Total Doctors', val: stats.totalDoctors, route: '/(admin)/doctors', icon: Users },
    { label: 'Total Hospitals', val: stats.totalHospitals, route: '/(admin)/hospitals', icon: Building2 },
    { label: 'Verified Hospitals', val: stats.verifiedHospitals, route: '/(admin)/hospitals', icon: ShieldCheck },
    { label: 'Pending Approvals', val: stats.pendingHospitals, route: '/(admin)/hospitals', icon: Building2 },
    { label: 'Total Vacancies', val: stats.totalVacancies, route: '/(admin)/recruitments', icon: Briefcase },
    { label: 'Permanent Roles', val: stats.permanentVacancies, route: '/(admin)/recruitments', icon: Briefcase },
    { label: 'Locum Roles', val: stats.locumVacancies, route: '/(admin)/recruitments', icon: Briefcase },
    { label: 'Total Applications', val: stats.totalApplications, route: '/(admin)/recruitments', icon: Users },
    { label: 'Active Discussions', val: stats.activeDiscussions, route: '/(admin)/recruitments', icon: MessageSquare },
    { label: 'Confirmed Hires', val: stats.successfulRecruitments, route: '/(admin)/recruitments', icon: CheckCircle2 },
    { label: 'Total Commission', val: formatINR(stats.totalCommission), route: '/(admin)/finance', icon: CreditCard },
    { label: 'Pending Payments', val: stats.pendingPayments, route: '/(admin)/finance', icon: CreditCard },
  ];

  const revenueChart = MONTHLY_REVENUE_SERIES.map((d) => ({
    label: d.label,
    value: d.value,
    displayValue: `₹${Math.round(d.value / 100) / 10}k`,
    color: PadmaColors.primaryTeal,
  }));

  const vacancySplitChart = [
    { label: 'Perm', value: stats.permanentVacancies, color: PadmaColors.primaryTeal },
    { label: 'Locum', value: stats.locumVacancies, color: PadmaColors.gold },
    { label: 'Discuss', value: stats.activeDiscussions, color: PadmaColors.info },
    { label: 'Confirmed', value: stats.successfulRecruitments, color: PadmaColors.success },
  ];

  return (
    <ResponsiveShell role="admin">
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topHeader}>
          <View style={styles.brandLeft}>
            {!isDesktop ? <PadmaLogo variant="emblem" width={42} height={38} /> : null}
            <View>
              <Text style={styles.portalTag}>Super Admin Command Center</Text>
              <Text style={styles.title}>PadmaPath Governance</Text>
            </View>
          </View>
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

        {/* 12 KPI Metrics Grid */}
        <View style={styles.kpiGrid}>
          {kpiCards.map((item) => {
            const IconComp = item.icon;
            return (
              <Pressable
                key={item.label}
                onPress={() => router.push(item.route as never)}
                style={[styles.kpiCard, Shadows.soft, isDesktop && styles.kpiDesktop]}
              >
                <View style={styles.kpiTop}>
                  <IconComp size={15} color={PadmaColors.primaryTeal} />
                  <Text numberOfLines={1} style={styles.kpiVal}>
                    {item.val}
                  </Text>
                </View>
                <Text numberOfLines={1} style={styles.kpiLabel}>
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Charts */}
        <View style={isDesktop ? styles.chartsRow : undefined}>
          <View style={isDesktop ? { flex: 1.2 } : undefined}>
            <BarChartCard
              title="Monthly Commission Revenue (Mock ₹)"
              subtitle="1% × MAX(Original Max Salary, Final Agreed Salary)"
              data={revenueChart}
            />
          </View>
          <View style={isDesktop ? { flex: 1 } : undefined}>
            <BarChartCard
              title="Platform Activity Snapshot"
              subtitle="Vacancy mix, discussions & confirmed placements"
              data={vacancySplitChart}
            />
          </View>
        </View>

        {/* Governance Rule Banner */}
        <View style={[styles.ruleBanner, Shadows.soft]}>
          <ShieldCheck size={18} color={PadmaColors.gold} />
          <View style={{ flex: 1 }}>
            <Text style={styles.ruleTitle}>Privacy & Verification Separation Active</Text>
            <Text style={styles.ruleSub}>
              Super Admin verifies placements via hospital official business contacts. Recruitment Confirmed and Payment Completed are tracked separately, and doctors’ personal numbers are never auto-disclosed.
            </Text>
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
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  portalTag: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  title: {
    ...Typography.h1,
    color: PadmaColors.textPrimary,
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
    width: '24.2%',
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kpiVal: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  kpiLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 5,
  },
  chartsRow: {
    flexDirection: 'row',
    gap: Spacing.base,
  },
  ruleBanner: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: PadmaColors.deepTeal,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    borderRadius: Radius.xl,
    padding: Spacing.base,
  },
  ruleTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.lightGold,
  },
  ruleSub: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 3,
    lineHeight: 18,
  },
});
