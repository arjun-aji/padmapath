import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { FileCheck2, Lock, Plus, Scale, Settings, ShieldCheck } from 'lucide-react-native';

import { BarChartCard } from '@/components/common/BarChartCard';
import { InvoiceModal } from '@/components/common/InvoiceModal';
import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { MONTHLY_REVENUE_SERIES } from '@/mock-data/finance';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Payment, PaymentStatus } from '@/types';
import { formatINR, PAYMENT_STATUS_TONE } from '@/utils/formatters';

export default function AdminFinanceAndSettingsScreen() {
  const router = useRouter();
  const {
    payments,
    commissions,
    recruitments,
    commissionConfig,
    updateCommissionConfig,
    adminUpdatePaymentStatus,
    specializations,
    locations,
    addSpecialization,
    addLocation,
    auditLogs,
    subAdmins,
  } = usePadmaPath();

  const [tab, setTab] = useState<'finance' | 'settings' | 'audit'>('finance');
  const [selectedInvoice, setSelectedInvoice] = useState<Payment | null>(null);
  const [newSpec, setNewSpec] = useState('');
  const [newLoc, setNewLoc] = useState('');
  const [payerInput, setPayerInput] = useState(commissionConfig.payerPolicyLabel);

  const summary = useMemo(() => {
    const sumBy = (st: PaymentStatus) =>
      payments.filter((p) => p.status === st).reduce((acc, p) => acc + p.amount, 0);
    return {
      pending: sumBy('Pending'),
      successful: sumBy('Successful'),
      failed: sumBy('Failed'),
      refunded: sumBy('Refunded'),
    };
  }, [payments]);

  return (
    <ResponsiveShell role="admin">
      <ScreenHeader
        title="Finance, Settings & Governance"
        rightAction={
          <Pressable onPress={() => router.push('/settings')} style={styles.iconBtn}>
            <Settings size={17} color={PadmaColors.primaryTeal} />
          </Pressable>
        }
      />

      <View style={styles.segmentRow}>
        {[
          { key: 'finance' as const, label: 'Finance & Mock Pay' },
          { key: 'settings' as const, label: 'Admin Settings' },
          { key: 'audit' as const, label: 'Audit & Legal' },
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
        {tab === 'finance' ? (
          <>
            <View style={[styles.formulaCard, Shadows.soft]}>
              <Text style={styles.formulaTitle}>Commission Formula (Planned 1%)</Text>
              <Text style={styles.formulaExpr}>{commissionConfig.formulaLabel}</Text>
              <Text style={styles.formulaExample}>
                Example: Original Max ₹1,00,000 • Final Agreed ₹1,20,000 → Commission ₹1,200
              </Text>
              <Text style={styles.formulaNote}>
                Payer Policy: {commissionConfig.payerPolicyLabel}
              </Text>
            </View>

            <View style={styles.summaryGrid}>
              {[
                { label: 'Pending', val: summary.pending, color: PadmaColors.warning },
                { label: 'Successful', val: summary.successful, color: PadmaColors.success },
                { label: 'Failed', val: summary.failed, color: PadmaColors.error },
                { label: 'Refunded', val: summary.refunded, color: PadmaColors.info },
              ].map((s) => (
                <View key={s.label} style={[styles.sumCard, Shadows.soft]}>
                  <Text style={styles.sumLabel}>{s.label} Payments</Text>
                  <Text style={[styles.sumVal, { color: s.color }]}>{formatINR(s.val)}</Text>
                </View>
              ))}
            </View>

            <BarChartCard
              title="Monthly Commission Trend (Mock)"
              data={MONTHLY_REVENUE_SERIES.map((d) => ({
                label: d.label,
                value: d.value,
                displayValue: `₹${d.value}`,
              }))}
            />

            <Text style={styles.sectionTitle}>Transactions & Mock State Simulator</Text>
            {payments.map((pay) => {
              const tone = PAYMENT_STATUS_TONE[pay.status];
              return (
                <View key={pay.id} style={[styles.card, Shadows.soft]}>
                  <View style={styles.rowTop}>
                    <View style={{ flex: 1, marginRight: Spacing.sm }}>
                      <Text style={styles.invNo}>
                        {pay.invoiceNumber} • {formatINR(pay.amount)}
                      </Text>
                      <Text style={styles.invSub}>{pay.hospitalName}</Text>
                    </View>
                    <Badge
                      label={pay.status}
                      textColor={tone.text}
                      backgroundColor={tone.bg}
                      borderColor={tone.border}
                    />
                  </View>

                  <View style={styles.simRow}>
                    <Pressable onPress={() => setSelectedInvoice(pay)}>
                      <Text style={styles.linkText}>Invoice Preview</Text>
                    </Pressable>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {(['Pending', 'Successful', 'Failed', 'Refunded'] as PaymentStatus[]).map((st) => (
                        <Pressable
                          key={st}
                          onPress={() => adminUpdatePaymentStatus(pay.id, st)}
                          style={[
                            styles.miniPill,
                            pay.status === st && styles.miniPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.miniPillText,
                              pay.status === st && { color: PadmaColors.white },
                            ]}
                          >
                            {st}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </View>
              );
            })}

            <Text style={styles.sectionTitle}>Commission Ledger ({commissions.length})</Text>
            {commissions.map((c) => (
              <View key={c.id} style={[styles.card, Shadows.soft]}>
                <Text style={styles.invNo}>
                  {c.hospitalName} • {c.jobTitle}
                </Text>
                <Text style={styles.invSub}>
                  Orig Max: {formatINR(c.originalMaximumSalary)} | Final Agreed:{' '}
                  {formatINR(c.finalAgreedSalary)} | 1% Fee: {formatINR(c.amount)} ({c.status})
                </Text>
              </View>
            ))}
          </>
        ) : null}

        {tab === 'settings' ? (
          <>
            <View style={[styles.card, Shadows.soft]}>
              <Text style={styles.sectionTitle}>Configurable Mock Commission Settings</Text>
              <InputField
                label="Commission Payer Policy (Pending Legal Sign-off)"
                value={payerInput}
                onChangeText={setPayerInput}
              />
              <Button
                title="Update Payer Policy Note"
                onPress={() => updateCommissionConfig({ payerPolicyLabel: payerInput })}
                size="sm"
              />
            </View>

            <View style={[styles.card, Shadows.soft]}>
              <Text style={styles.sectionTitle}>Specializations ({specializations.length})</Text>
              <View style={styles.pillsWrap}>
                {specializations.map((s) => (
                  <Badge key={s} label={s} />
                ))}
              </View>
              <View style={styles.addRow}>
                <View style={{ flex: 1 }}>
                  <InputField
                    value={newSpec}
                    onChangeText={setNewSpec}
                    placeholder="Add specialization..."
                    containerStyle={{ marginBottom: 0 }}
                  />
                </View>
                <Button
                  title="Add"
                  onPress={() => {
                    addSpecialization(newSpec);
                    setNewSpec('');
                  }}
                  icon={<Plus size={15} color={PadmaColors.white} />}
                />
              </View>
            </View>

            <View style={[styles.card, Shadows.soft]}>
              <Text style={styles.sectionTitle}>Locations ({locations.length})</Text>
              <View style={styles.pillsWrap}>
                {locations.map((l) => (
                  <Badge key={l} label={l} />
                ))}
              </View>
              <View style={styles.addRow}>
                <View style={{ flex: 1 }}>
                  <InputField
                    value={newLoc}
                    onChangeText={setNewLoc}
                    placeholder="Add city, state..."
                    containerStyle={{ marginBottom: 0 }}
                  />
                </View>
                <Button
                  title="Add"
                  onPress={() => {
                    addLocation(newLoc);
                    setNewLoc('');
                  }}
                  icon={<Plus size={15} color={PadmaColors.white} />}
                />
              </View>
            </View>

            {/* Future Sub-Admin / Recruitment Agent Architecture Card */}
            <View style={[styles.subAdminCard, Shadows.soft]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Lock size={16} color={PadmaColors.gold} />
                <Text style={styles.subAdminTitle}>
                  Future Sub-Admin / Agent Architecture (Stage 2)
                </Text>
              </View>
              <Text style={styles.subAdminText}>
                Extensible TypeScript & repository schema ready for Stage 2: Super Admin creates Sub-admins with unique referral codes, 60% Super Admin / 40% Sub-admin revenue split, monthly statements, and assignment audit logs. (No 4th demo login in Stage 1.)
              </Text>
              {subAdmins.map((sa) => (
                <View key={sa.id} style={styles.saBox}>
                  <Text style={styles.saName}>{sa.name}</Text>
                  <Text style={styles.saMeta}>
                    Referral Code: {sa.referralCode} • Split: {sa.superAdminSharePercent}% /{' '}
                    {sa.subAdminSharePercent}% • Assigned Hospitals: {sa.assignedHospitalIds.length}
                  </Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {tab === 'audit' ? (
          <>
            <View style={[styles.card, Shadows.soft]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.sm }}>
                <Scale size={17} color={PadmaColors.primaryTeal} />
                <Text style={styles.sectionTitle}>Legal Policy Management</Text>
              </View>
              {[
                { label: 'Terms & Conditions', route: '/legal/terms' },
                { label: 'Privacy Policy', route: '/legal/privacy' },
                { label: 'Doctor Data Sharing Disclosure', route: '/legal/doctor-disclosure' },
                { label: 'Hospital Terms & Non-Circumvention', route: '/legal/hospital-terms' },
                { label: 'Recruitment & Commission Policy', route: '/legal/commission-policy' },
                { label: 'Communication Policy', route: '/legal/communication-policy' },
                { label: 'Account Deletion & Retention Policy', route: '/legal/account-deletion' },
              ].map((p) => (
                <Pressable
                  key={p.route}
                  onPress={() => router.push(p.route as never)}
                  style={styles.policyRow}
                >
                  <Text style={styles.policyText}>{p.label}</Text>
                  <Text style={styles.linkText}>Open →</Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.card, Shadows.soft]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.sm }}>
                <FileCheck2 size={17} color={PadmaColors.primaryTeal} />
                <Text style={styles.sectionTitle}>Audit Logs ({auditLogs.length})</Text>
              </View>
              {auditLogs.map((log) => (
                <View key={log.id} style={styles.auditRow}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={styles.auditAction}>{log.action}</Text>
                    <Text style={styles.auditTime}>{log.timestamp}</Text>
                  </View>
                  <Text style={styles.auditSummary}>{log.summary}</Text>
                  <Text style={styles.auditActor}>
                    Actor: {log.actorEmail} ({log.entityType})
                  </Text>
                </View>
              ))}
            </View>

            <Button
              title="Open Help, Support & App Privacy Readiness"
              onPress={() => router.push('/help-support')}
              variant="outline"
              icon={<ShieldCheck size={16} color={PadmaColors.primaryTeal} />}
              fullWidth
            />
          </>
        ) : null}
      </ScrollView>

      <InvoiceModal
        visible={Boolean(selectedInvoice)}
        payment={selectedInvoice}
        recruitment={
          selectedInvoice
            ? recruitments.find((r) => r.id === selectedInvoice.recruitmentId) ?? null
            : null
        }
        onClose={() => setSelectedInvoice(null)}
      />
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  formulaCard: {
    backgroundColor: PadmaColors.deepTeal,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  formulaTitle: {
    ...Typography.small,
    color: PadmaColors.lightGold,
    fontWeight: '700',
  },
  formulaExpr: {
    ...Typography.h3,
    color: PadmaColors.white,
    marginTop: 4,
  },
  formulaExample: {
    ...Typography.small,
    color: PadmaColors.gold,
    marginTop: 6,
  },
  formulaNote: {
    ...Typography.micro,
    color: 'rgba(255,255,255,0.78)',
    marginTop: 6,
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  sumCard: {
    width: '48.6%',
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
  },
  sumLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  sumVal: {
    ...Typography.h2,
    marginTop: 3,
  },
  sectionTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  invNo: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  invSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  simRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  linkText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  miniPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  miniPillActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  miniPillText: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  subAdminCard: {
    backgroundColor: PadmaColors.deepTeal,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  subAdminTitle: {
    ...Typography.h3,
    color: PadmaColors.lightGold,
  },
  subAdminText: {
    ...Typography.small,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 19,
    marginBottom: Spacing.md,
  },
  saBox: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  saName: {
    ...Typography.caption,
    color: PadmaColors.white,
    fontWeight: '700',
  },
  saMeta: {
    ...Typography.micro,
    color: PadmaColors.lightGold,
    marginTop: 3,
  },
  policyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  policyText: {
    ...Typography.bodyMedium,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  auditRow: {
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  auditAction: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
  },
  auditTime: {
    ...Typography.micro,
    color: PadmaColors.textMuted,
  },
  auditSummary: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 2,
  },
  auditActor: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
});
