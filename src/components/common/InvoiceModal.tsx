import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FileText, ShieldCheck, X } from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Payment, Recruitment } from '@/types';
import { formatINR, PAYMENT_STATUS_TONE } from '@/utils/formatters';
import { PadmaLogo } from './PadmaLogo';

interface InvoiceModalProps {
  visible: boolean;
  payment: Payment | null;
  recruitment: Recruitment | null;
  onClose: () => void;
}

export function InvoiceModal({ visible, payment, recruitment, onClose }: InvoiceModalProps) {
  if (!payment) return null;
  const tone = PAYMENT_STATUS_TONE[payment.status];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.sheet, Shadows.elevated]}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <PadmaLogo variant="emblem" width={40} height={36} />
              <View>
                <Text style={styles.title}>Mock Commission Invoice</Text>
                <Text style={styles.sub}>{payment.invoiceNumber}</Text>
              </View>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={22} color={PadmaColors.textPrimary} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Payment Status (Stage 1 Mock)</Text>
              <Badge
                label={payment.status}
                textColor={tone.text}
                backgroundColor={tone.bg}
                borderColor={tone.border}
              />
            </View>

            <View style={styles.detailBox}>
              <Text style={styles.boxHeading}>Hospital & Placement</Text>
              <Text style={styles.kv}>Hospital: {payment.hospitalName}</Text>
              {recruitment ? (
                <>
                  <Text style={styles.kv}>Role: {recruitment.jobTitle}</Text>
                  <Text style={styles.kv}>
                    Recruitment Confirmed:{' '}
                    {recruitment.recruitmentConfirmed
                      ? 'Yes (Verified by Super Admin)'
                      : 'Pending Admin Verification'}
                  </Text>
                </>
              ) : null}
              <Text style={styles.kv}>Issued: {payment.createdAt}</Text>
            </View>

            {recruitment ? (
              <View style={styles.calcBox}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <FileText size={16} color={PadmaColors.primaryTeal} />
                  <Text style={styles.boxHeading}>Commission Calculation Breakdown</Text>
                </View>
                <Text style={styles.calcLine}>
                  Original Maximum Salary: {formatINR(recruitment.originalMaximumSalary)}
                </Text>
                <Text style={styles.calcLine}>
                  Final Agreed Salary: {formatINR(recruitment.finalAgreedSalary)}
                </Text>
                <Text style={styles.calcLine}>
                  Formula: 1% × MAX(Original Max, Final Agreed)
                </Text>
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Calculated Commission</Text>
                  <Text style={styles.totalValue}>{formatINR(payment.amount)}</Text>
                </View>
              </View>
            ) : null}

            <View style={styles.legalNotice}>
              <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
              <Text style={styles.legalText}>
                Recruitment-Service Fee Only: This invoice does NOT purchase or unlock any doctor’s personal phone number. Payer rules & store billing compliance are configurable and subject to final legal/commercial sign-off.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Button title="Close Invoice Preview" onPress={onClose} fullWidth />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(5, 47, 48, 0.5)',
    justifyContent: 'center',
    padding: Spacing.base,
  },
  sheet: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    maxHeight: '86%',
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: PadmaColors.border,
  },
  title: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  sub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  body: {
    padding: Spacing.base,
    gap: Spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: PadmaColors.background,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  statusLabel: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
  },
  detailBox: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
    gap: 5,
  },
  boxHeading: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
    marginBottom: 4,
  },
  kv: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
  },
  calcBox: {
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    padding: Spacing.md,
    gap: 4,
  },
  calcLine: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.borderStrong,
  },
  totalLabel: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
  },
  totalValue: {
    ...Typography.h2,
    color: PadmaColors.primaryTeal,
  },
  legalNotice: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  legalText: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    flex: 1,
    lineHeight: 18,
  },
  footer: {
    padding: Spacing.base,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
});
