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
  Building2,
  CreditCard,
  Edit3,
  FileText,
  Lock,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react-native';

import { InvoiceModal } from '@/components/common/InvoiceModal';
import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Payment } from '@/types';
import { formatINR, PAYMENT_STATUS_TONE, VERIFICATION_STATUS_TONE } from '@/utils/formatters';

export default function HospitalFinanceAndProfileScreen() {
  const router = useRouter();
  const {
    currentHospital,
    updateHospitalProfile,
    recruitments,
    payments,
  } = usePadmaPath();

  const [tab, setTab] = useState<'finance' | 'profile'>('finance');
  const [selectedInvoice, setSelectedInvoice] = useState<Payment | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const [name, setName] = useState(currentHospital.name);
  const [address, setAddress] = useState(currentHospital.address);
  const [city, setCity] = useState(currentHospital.city);
  const [stateVal, setStateVal] = useState(currentHospital.state);
  const [contactPerson, setContactPerson] = useState(currentHospital.contactPerson);
  const [phone, setPhone] = useState(currentHospital.officialPhone);

  const myRecruitments = useMemo(
    () => recruitments.filter((r) => r.hospitalId === currentHospital.id),
    [recruitments, currentHospital.id]
  );
  const myPayments = useMemo(
    () => payments.filter((p) => p.hospitalId === currentHospital.id),
    [payments, currentHospital.id]
  );

  const verTone = VERIFICATION_STATUS_TONE[currentHospital.verificationStatus];

  const handleSaveHospital = () => {
    updateHospitalProfile(currentHospital.id, {
      name: name.trim() || currentHospital.name,
      address: address.trim(),
      city: city.trim(),
      state: stateVal.trim(),
      contactPerson: contactPerson.trim(),
      officialPhone: phone.trim(),
    });
    setEditOpen(false);
  };

  return (
    <ResponsiveShell role="hospital">
      <ScreenHeader
        title="Finance & Hospital Profile"
        rightAction={
          <Pressable onPress={() => router.push('/settings')} style={styles.iconBtn}>
            <Settings size={17} color={PadmaColors.primaryTeal} />
          </Pressable>
        }
      />

      <View style={styles.segmentRow}>
        <Pressable
          onPress={() => setTab('finance')}
          style={[styles.segBtn, tab === 'finance' && styles.segBtnActive]}
        >
          <CreditCard
            size={15}
            color={tab === 'finance' ? PadmaColors.white : PadmaColors.textSecondary}
          />
          <Text style={[styles.segText, tab === 'finance' && styles.segTextActive]}>
            Recruitment & Payments
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('profile')}
          style={[styles.segBtn, tab === 'profile' && styles.segBtnActive]}
        >
          <Building2
            size={15}
            color={tab === 'profile' ? PadmaColors.white : PadmaColors.textSecondary}
          />
          <Text style={[styles.segText, tab === 'profile' && styles.segTextActive]}>
            Hospital Profile
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {tab === 'finance' ? (
          <>
            <View style={styles.infoBanner}>
              <Lock size={16} color={PadmaColors.primaryTeal} />
              <Text style={styles.infoBannerText}>
                Stage 1 Mock Billing: Payment states are read-only for hospitals. Hospitals cannot self-mark a payment as Successful, and paying a fee never reveals a doctor’s personal phone number.
              </Text>
            </View>

            <Text style={styles.sectionTitle}>Payment History & Invoices</Text>
            {myPayments.map((pay) => {
              const tone = PAYMENT_STATUS_TONE[pay.status];
              return (
                <Pressable
                  key={pay.id}
                  onPress={() => setSelectedInvoice(pay)}
                  style={[styles.card, Shadows.soft]}
                >
                  <View style={styles.rowTop}>
                    <View>
                      <Text style={styles.invNo}>{pay.invoiceNumber}</Text>
                      <Text style={styles.invDate}>Issued {pay.createdAt}</Text>
                    </View>
                    <Badge
                      label={pay.status}
                      textColor={tone.text}
                      backgroundColor={tone.bg}
                      borderColor={tone.border}
                    />
                  </View>
                  <View style={styles.rowBottom}>
                    <Text style={styles.amount}>{formatINR(pay.amount)}</Text>
                    <Text style={styles.previewLink}>Preview Mock Invoice →</Text>
                  </View>
                </Pressable>
              );
            })}

            <Text style={styles.sectionTitle}>Recruitment History</Text>
            {myRecruitments.map((rec) => (
              <View key={rec.id} style={[styles.card, Shadows.soft]}>
                <View style={styles.rowTop}>
                  <View style={{ flex: 1, marginRight: Spacing.sm }}>
                    <Text style={styles.invNo}>{rec.jobTitle}</Text>
                    <Text style={styles.invDate}>
                      Doctor Alias: #{rec.doctorAnonymisedCode} • {rec.employmentType}
                    </Text>
                  </View>
                  <Badge
                    label={rec.recruitmentConfirmed ? 'Confirmed' : 'Pending Admin Check'}
                    textColor={rec.recruitmentConfirmed ? PadmaColors.success : PadmaColors.warning}
                    backgroundColor={
                      rec.recruitmentConfirmed ? PadmaColors.successBg : PadmaColors.warningBg
                    }
                    borderColor={
                      rec.recruitmentConfirmed ? PadmaColors.successBorder : PadmaColors.warningBorder
                    }
                  />
                </View>
                <Text style={styles.calcNote}>
                  Orig Max: {formatINR(rec.originalMaximumSalary)} • Final Agreed:{' '}
                  {formatINR(rec.finalAgreedSalary)} • Commission (1%):{' '}
                  {formatINR(rec.calculatedCommission)}
                </Text>
              </View>
            ))}
          </>
        ) : (
          <>
            <View style={[styles.heroCard, Shadows.card]}>
              <View style={styles.hospLogo}>
                <Text style={styles.hospLogoText}>{currentHospital.shortCode}</Text>
              </View>
              <Text style={styles.hospName}>{currentHospital.name}</Text>
              <Text style={styles.hospType}>{currentHospital.hospitalType}</Text>
              <View style={{ marginTop: Spacing.sm }}>
                <Badge
                  label={`Verification: ${currentHospital.verificationStatus}`}
                  textColor={verTone.text}
                  backgroundColor={verTone.bg}
                  borderColor={verTone.border}
                  icon={<ShieldCheck size={12} color={verTone.text} />}
                />
              </View>
              <Button
                title="Edit Hospital Details"
                onPress={() => setEditOpen(true)}
                variant="outline"
                size="sm"
                icon={<Edit3 size={14} color={PadmaColors.textPrimary} />}
                style={{ marginTop: Spacing.md }}
              />
            </View>

            <View style={[styles.card, Shadows.soft]}>
              <Text style={styles.sectionTitle}>Institution & Contact Information</Text>
              <Text style={styles.kv}>Address: {currentHospital.address}</Text>
              <Text style={styles.kv}>
                City & State: {currentHospital.city}, {currentHospital.state}
              </Text>
              <Text style={styles.kv}>Contact Person: {currentHospital.contactPerson}</Text>
              <Text style={styles.kv}>Official Email: {currentHospital.officialEmail}</Text>
              <Text style={styles.kv}>Official Phone: {currentHospital.officialPhone}</Text>
            </View>

            <View style={[styles.card, Shadows.soft]}>
              <Text style={styles.sectionTitle}>Registration & Accreditation Documents</Text>
              {currentHospital.registrationDocuments.map((doc) => (
                <View key={doc.id} style={styles.docRow}>
                  <FileText size={18} color={PadmaColors.primaryTeal} />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.docName}>
                      {doc.name}
                    </Text>
                    <Text style={styles.docMeta}>
                      {doc.sizeLabel} • Uploaded {doc.uploadedAt}
                    </Text>
                  </View>
                  <Badge label={doc.verified ? 'Verified' : 'Pending'} />
                </View>
              ))}
            </View>

            <Button
              title="Hospital Terms, Non-Circumvention & Settings"
              onPress={() => router.push('/legal/hospital-terms')}
              variant="secondary"
              fullWidth
            />
          </>
        )}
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

      <Modal visible={editOpen} transparent animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Hospital Profile</Text>
              <Pressable onPress={() => setEditOpen(false)} hitSlop={10}>
                <X size={22} color={PadmaColors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.modalBody}>
              <InputField label="Hospital Name" value={name} onChangeText={setName} />
              <InputField label="Address" value={address} onChangeText={setAddress} />
              <InputField label="City" value={city} onChangeText={setCity} />
              <InputField label="State" value={stateVal} onChangeText={setStateVal} />
              <InputField label="Contact Person" value={contactPerson} onChangeText={setContactPerson} />
              <InputField label="Official Phone" value={phone} onChangeText={setPhone} />
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button title="Cancel" onPress={() => setEditOpen(false)} variant="outline" style={{ flex: 1 }} />
              <Button title="Save Changes" onPress={handleSaveHospital} variant="primary" style={{ flex: 2 }} />
            </View>
          </View>
        </View>
      </Modal>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: Radius.sm,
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
  infoBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  infoBannerText: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    flex: 1,
    lineHeight: 18,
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
  invDate: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  rowBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  amount: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
  },
  previewLink: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  calcNote: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 4,
  },
  heroCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  hospLogo: {
    width: 68,
    height: 68,
    borderRadius: Radius.lg,
    backgroundColor: PadmaColors.deepTeal,
    borderWidth: 1.5,
    borderColor: PadmaColors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  hospLogoText: {
    ...Typography.h1,
    color: PadmaColors.gold,
  },
  hospName: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
    textAlign: 'center',
  },
  hospType: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 3,
  },
  kv: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    fontSize: 14,
    paddingVertical: 4,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  docName: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
  },
  docMeta: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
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
    maxHeight: '86%',
    paddingTop: Spacing.lg,
    maxWidth: 600,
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
  modalBody: {
    padding: Spacing.lg,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
});
