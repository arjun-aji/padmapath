import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AlertTriangle,
  Building2,
  Check,
  ExternalLink,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react-native';

import { PadmaLogo } from '@/components/common/PadmaLogo';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import {
  DOCTOR_MANDATORY_CHECKBOX_TEXT,
  HOSPITAL_MANDATORY_CHECKBOX_TEXT,
} from '@/mock-data/legal';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { MEDICAL_COUNCILS } from '@/utils/formatters';

export default function RegisterWithConsentScreen() {
  const router = useRouter();
  const { registerAccount } = usePadmaPath();

  const [role, setRole] = useState<'doctor' | 'hospital'>('doctor');
  const [step, setStep] = useState<'form' | 'consent-summary'>('form');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [medicalCouncil, setMedicalCouncil] = useState(MEDICAL_COUNCILS[0]);
  const [medicalRegistrationNumber, setMedicalRegistrationNumber] = useState('');
  const [orgName, setOrgName] = useState('');
  const [hospitalType, setHospitalType] = useState('Multispeciality Hospital');
  const [city, setCity] = useState('Bengaluru');
  const [stateVal, setStateVal] = useState('Karnataka');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // CRITICAL: All checkboxes MUST be unchecked by default
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [roleDisclosureAccepted, setRoleDisclosureAccepted] = useState(false);
  const [marketingAccepted, setMarketingAccepted] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateAndProceedToSummary = () => {
    const nextErrors: Record<string, string> = {};
    if (!fullName.trim()) nextErrors.fullName = 'Full name is required';
    if (role === 'doctor') {
      const digits = phone.replace(/\D/g, '');
      if (digits.length < 7) nextErrors.phone = 'Valid phone number is required';
      if (!medicalCouncil.trim()) nextErrors.medicalCouncil = 'Medical council is required';
      if (!medicalRegistrationNumber.trim()) {
        nextErrors.medicalRegistrationNumber = 'Registration number is required';
      }
    }
    if (role === 'hospital' && !orgName.trim()) {
      nextErrors.orgName = 'Hospital / organization name is required';
    }
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Valid email is required';
    }
    if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    if (!termsAccepted || !privacyAccepted || !roleDisclosureAccepted) {
      nextErrors.consent =
        'You must actively accept all mandatory Terms, Privacy, and role-specific disclosure checkboxes before continuing.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setStep('consent-summary');
  };

  const handleCompleteRegistration = async () => {
    setSubmitError('');
    setSubmitting(true);
    const res = await registerAccount({
      role,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      orgName: orgName.trim(),
      hospitalType,
      city: city.trim(),
      stateVal: stateVal.trim(),
      medicalCouncil: medicalCouncil.trim(),
      medicalRegistrationNumber: medicalRegistrationNumber.trim(),
      referralCode: referralCode.trim(),
      consents: {
        termsAccepted,
        privacyAccepted,
        roleDisclosureAccepted,
        marketingAccepted,
      },
    });
    setSubmitting(false);
    if (!res.ok) {
      setSubmitError(res.error ?? 'Registration failed. Please try again.');
      return;
    }
    if (role === 'doctor') {
      router.replace('/(doctor)/profile');
    } else {
      router.replace('/(hospital)');
    }
  };

  const renderCheckbox = (
    checked: boolean,
    onToggle: () => void,
    label: string,
    linkText?: string,
    onLink?: () => void
  ) => (
    <View style={styles.checkboxBlock}>
      <Pressable onPress={onToggle} style={styles.checkboxRow}>
        <View style={[styles.box, checked && styles.boxChecked]}>
          {checked ? <Check size={14} color={PadmaColors.white} /> : null}
        </View>
        <Text style={styles.checkboxLabel}>{label}</Text>
      </Pressable>
      {linkText && onLink ? (
        <Pressable onPress={onLink} style={styles.policyLinkRow}>
          <ExternalLink size={13} color={PadmaColors.primaryTeal} />
          <Text style={styles.policyLinkText}>{linkText}</Text>
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScreenHeader
        title={step === 'form' ? 'Create Account' : 'Consent Summary'}
        subtitle="Explicit role-based legal disclosures"
        showBack
        onBack={() => {
          if (step === 'consent-summary') setStep('form');
          else router.back();
        }}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {step === 'consent-summary' ? (
            <View style={[styles.card, Shadows.card]}>
              <View style={{ alignItems: 'center', marginBottom: Spacing.base }}>
                <PadmaLogo variant="emblem" width={54} height={46} />
                <Text style={styles.summaryTitle}>Confirm Your Consent Summary</Text>
                <Text style={styles.summarySub}>
                  Review your recorded Stage 1 consent acknowledgements before completing registration.
                </Text>
              </View>

              <View style={styles.summaryBox}>
                <Text style={styles.summaryKey}>Selected Role</Text>
                <Text style={styles.summaryVal}>
                  {role === 'doctor' ? 'Doctor' : 'Hospital / Recruiter'}
                </Text>
                <Text style={styles.summaryKey}>Account Email</Text>
                <Text style={styles.summaryVal}>{email}</Text>
              </View>

              {submitError ? (
                <Text style={styles.consentError}>{submitError}</Text>
              ) : null}

              <View style={styles.consentSummaryList}>
                <Text style={styles.consentItem}>
                  • Terms & Conditions (v1.0-draft-IN): Accepted
                </Text>
                <Text style={styles.consentItem}>
                  • Privacy Policy (v1.0-draft-IN): Accepted
                </Text>
                <Text style={styles.consentItem}>
                  •{' '}
                  {role === 'doctor'
                    ? 'Doctor Data Sharing Disclosure'
                    : 'Hospital Terms, Non-Circumvention & Commission Policy'}
                  : Accepted
                </Text>
                <Text style={styles.consentItem}>
                  • Optional Marketing Communications:{' '}
                  {marketingAccepted ? 'Opted In' : 'Declined (Default)'}
                </Text>
              </View>

              <View style={styles.buttonRow}>
                <Button
                  title="Edit Details"
                  onPress={() => {
                    setSubmitError('');
                    setStep('form');
                  }}
                  variant="outline"
                  disabled={submitting}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Confirm & Register"
                  onPress={handleCompleteRegistration}
                  loading={submitting}
                  variant="primary"
                  style={{ flex: 2 }}
                />
              </View>
            </View>
          ) : (
            <View style={[styles.card, Shadows.card]}>
              <View style={styles.roleSwitcher}>
                <Pressable
                  onPress={() => {
                    setRole('doctor');
                    setRoleDisclosureAccepted(false);
                  }}
                  style={[styles.roleBtn, role === 'doctor' && styles.roleBtnActive]}
                >
                  <Stethoscope
                    size={16}
                    color={role === 'doctor' ? PadmaColors.white : PadmaColors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.roleBtnText,
                      role === 'doctor' && styles.roleBtnTextActive,
                    ]}
                  >
                    Doctor
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setRole('hospital');
                    setRoleDisclosureAccepted(false);
                  }}
                  style={[styles.roleBtn, role === 'hospital' && styles.roleBtnActive]}
                >
                  <Building2
                    size={16}
                    color={role === 'hospital' ? PadmaColors.white : PadmaColors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.roleBtnText,
                      role === 'hospital' && styles.roleBtnTextActive,
                    ]}
                  >
                    Hospital / Recruiter
                  </Text>
                </Pressable>
              </View>

              <InputField
                label={role === 'doctor' ? 'Doctor Full Name' : 'Contact Person Name'}
                value={fullName}
                onChangeText={setFullName}
                placeholder={role === 'doctor' ? 'Dr. Siddharth Rao' : 'Dr. Rajeshwar Rao'}
                error={errors.fullName}
              />

              {role === 'hospital' ? (
                <>
                  <InputField
                    label="Hospital / Institution Name"
                    value={orgName}
                    onChangeText={setOrgName}
                    placeholder="Padma Care Multispeciality Hospital"
                    error={errors.orgName}
                  />
                  <Text style={styles.consentHeader}>Hospital Category (Shown to Doctors Instead of Name)</Text>
                  <View style={styles.typePills}>
                    {[
                      'Multispeciality Hospital',
                      'Super Speciality Hospital',
                      'Referral Hospital',
                      'General Hospital',
                      'Medical College Hospital',
                    ].map((typeOpt) => {
                      const selected = hospitalType === typeOpt;
                      return (
                        <Pressable
                          key={typeOpt}
                          onPress={() => setHospitalType(typeOpt)}
                          style={[styles.typePill, selected && styles.typePillActive]}
                        >
                          <Text style={[styles.typePillText, selected && styles.typePillTextActive]}>
                            {typeOpt}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <InputField
                    label="Agent / Sub-admin Referral Code (Optional • Future Module)"
                    value={referralCode}
                    onChangeText={setReferralCode}
                    placeholder="e.g. AGENT-KA-01"
                    helperText="Extensible Stage 2 architecture field"
                  />

                  <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                    <View style={{ flex: 1 }}>
                      <InputField
                        label="District / City"
                        value={city}
                        onChangeText={setCity}
                        placeholder="Bengaluru"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <InputField
                        label="State"
                        value={stateVal}
                        onChangeText={setStateVal}
                        placeholder="Karnataka"
                      />
                    </View>
                  </View>
                </>
              ) : (
                <>
                  <InputField
                    label="Phone Number"
                    value={phone}
                    onChangeText={setPhone}
                    keyboardType="phone-pad"
                    placeholder="e.g. 9845012345"
                    error={errors.phone}
                    helperText="Private by default — hidden from hospitals until you explicitly consent."
                  />

                  <Text style={styles.consentHeader}>Medical Council</Text>
                  <View style={styles.typePills}>
                    {MEDICAL_COUNCILS.slice(0, 5).map((councilOpt) => {
                      const selected = medicalCouncil === councilOpt;
                      const shortLabel = councilOpt.split('(')[0].trim();
                      return (
                        <Pressable
                          key={councilOpt}
                          onPress={() => setMedicalCouncil(councilOpt)}
                          style={[styles.typePill, selected && styles.typePillActive]}
                        >
                          <Text
                            numberOfLines={1}
                            style={[styles.typePillText, selected && styles.typePillTextActive]}
                          >
                            {shortLabel}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>

                  <InputField
                    label="Selected / Custom Medical Council"
                    value={medicalCouncil}
                    onChangeText={setMedicalCouncil}
                    placeholder="e.g. Kerala State Medical Council"
                    error={errors.medicalCouncil}
                  />

                  <InputField
                    label="Registration Number"
                    value={medicalRegistrationNumber}
                    onChangeText={setMedicalRegistrationNumber}
                    placeholder="e.g. 59761"
                    error={errors.medicalRegistrationNumber}
                    helperText="After signup, complete your Qualifications, Skills & Experience to unlock vacancies."
                  />
                </>
              )}

              <InputField
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="name@hospital.in"
                error={errors.email}
              />

              <InputField
                label="Password"
                value={password}
                onChangeText={setPassword}
                isPassword
                placeholder="Minimum 6 characters"
                error={errors.password}
              />

              {/* Role-specific highlighted legal callout */}
              {role === 'hospital' ? (
                <View style={styles.nonCircumventionCallout}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <AlertTriangle size={16} color={PadmaColors.warning} />
                    <Text style={styles.calloutTitle}>
                      Platform Introduction and Non-Circumvention
                    </Text>
                  </View>
                  <Text style={styles.calloutBody}>
                    Hospitals must report and process recruitments originating from PadmaPath introductions through the platform in accordance with agreed commission terms (1% × MAX of original max or final agreed salary), without deliberately circumventing platform fees.
                  </Text>
                  <Pressable onPress={() => router.push('/legal/hospital-terms')}>
                    <Text style={styles.calloutLink}>Read Full Clause & Commission Policy →</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={styles.doctorPrivacyCallout}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
                    <Text style={styles.calloutTitle}>
                      Doctor Privacy by Default
                    </Text>
                  </View>
                  <Text style={styles.calloutBody}>
                    Your profile appears to hospitals in anonymised form. Your personal phone number and email address remain private unless you separately authorise explicit disclosure.
                  </Text>
                </View>
              )}

              <Text style={styles.consentHeader}>Required Legal Acknowledgements (Unchecked by Default)</Text>

              {renderCheckbox(
                termsAccepted,
                () => setTermsAccepted((v) => !v),
                'I accept the PadmaPath Terms & Conditions (Draft for Indian legal review).',
                'Read Terms & Conditions',
                () => router.push('/legal/terms')
              )}

              {renderCheckbox(
                privacyAccepted,
                () => setPrivacyAccepted((v) => !v),
                'I acknowledge the PadmaPath Privacy Policy and Account Deletion & Retention Policy.',
                'Read Privacy Policy',
                () => router.push('/legal/privacy')
              )}

              {renderCheckbox(
                roleDisclosureAccepted,
                () => setRoleDisclosureAccepted((v) => !v),
                role === 'doctor'
                  ? DOCTOR_MANDATORY_CHECKBOX_TEXT
                  : HOSPITAL_MANDATORY_CHECKBOX_TEXT,
                role === 'doctor'
                  ? 'Read Doctor Data Sharing Disclosure'
                  : 'Read Hospital Terms & Recruitment Commission Policy',
                () =>
                  router.push(
                    role === 'doctor' ? '/legal/doctor-disclosure' : '/legal/hospital-terms'
                  )
              )}

              <View style={styles.optionalDivider} />
              <Text style={styles.optionalHeader}>Optional Consent (Separate & Unchecked by Default)</Text>

              {renderCheckbox(
                marketingAccepted,
                () => setMarketingAccepted((v) => !v),
                'Optional: I agree to receive PadmaPath career newsletters and platform updates.'
              )}

              {errors.consent ? (
                <Text style={styles.consentError}>{errors.consent}</Text>
              ) : null}

              <Button
                title="Review Consent Summary"
                onPress={validateAndProceedToSummary}
                variant="primary"
                size="lg"
                fullWidth
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    maxWidth: 680,
    width: '100%',
    alignSelf: 'center',
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
  },
  roleSwitcher: {
    flexDirection: 'row',
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: 4,
    marginBottom: Spacing.lg,
  },
  roleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: Radius.sm,
  },
  roleBtnActive: {
    backgroundColor: PadmaColors.primaryTeal,
  },
  roleBtnText: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  roleBtnTextActive: {
    color: PadmaColors.white,
  },
  typePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.base,
  },
  typePill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    backgroundColor: PadmaColors.background,
  },
  typePillActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  typePillText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  typePillTextActive: {
    color: PadmaColors.white,
  },
  nonCircumventionCallout: {
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1.2,
    borderColor: PadmaColors.gold,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  doctorPrivacyCallout: {
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  calloutTitle: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  calloutBody: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    lineHeight: 18,
  },
  calloutLink: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
    marginTop: 6,
  },
  consentHeader: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  checkboxBlock: {
    marginBottom: Spacing.md,
    backgroundColor: PadmaColors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  box: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: PadmaColors.borderStrong,
    backgroundColor: PadmaColors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  boxChecked: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  checkboxLabel: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    flex: 1,
    lineHeight: 19,
  },
  policyLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
    marginLeft: 28,
  },
  policyLinkText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  optionalDivider: {
    height: 1,
    backgroundColor: PadmaColors.border,
    marginVertical: Spacing.sm,
  },
  optionalHeader: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
    marginBottom: Spacing.sm,
  },
  consentError: {
    ...Typography.small,
    color: PadmaColors.error,
    marginBottom: Spacing.sm,
  },
  summaryTitle: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
  summarySub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },
  summaryBox: {
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.base,
  },
  summaryKey: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
  summaryVal: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
  },
  consentSummaryList: {
    gap: 8,
    marginBottom: Spacing.lg,
  },
  consentItem: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
});
