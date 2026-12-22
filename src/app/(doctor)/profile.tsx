import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Award,
  CheckCircle2,
  Edit3,
  FileText,
  Lock,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { EmploymentPreference } from '@/types';
import { computeDoctorCompleteness, formatINR } from '@/utils/formatters';
import { getHospitalPresentation } from '@/utils/hospitalMasking';

export default function DoctorProfileScreen() {
  const router = useRouter();
  const {
    currentRole,
    currentDoctor,
    hospitals,
    updateDoctorProfile,
    addDoctorDocument,
    removeDoctorCertificate,
    disclosureConsents,
    respondToDisclosureConsent,
  } = usePadmaPath();

  const completeness = computeDoctorCompleteness(currentDoctor);
  const myDisclosures = disclosureConsents.filter((d) => d.doctorId === currentDoctor.id);

  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(currentDoctor.fullName);
  const [phone, setPhone] = useState(currentDoctor.phone);
  const [regNo, setRegNo] = useState(currentDoctor.medicalRegistrationNumber);
  const [spec, setSpec] = useState(currentDoctor.specialization);
  const [quals, setQuals] = useState(currentDoctor.qualifications.join(', '));
  const [exp, setExp] = useState(String(currentDoctor.yearsOfExperience));
  const [curLoc, setCurLoc] = useState(currentDoctor.currentLocation);
  const [prefLocs, setPrefLocs] = useState(currentDoctor.preferredLocations.join(', '));
  const [salary, setSalary] = useState(String(currentDoctor.expectedSalary));
  const [prefType, setPrefType] = useState<EmploymentPreference>(
    currentDoctor.employmentPreference
  );
  const [bio, setBio] = useState(currentDoctor.biography);

  const openEdit = () => {
    setFullName(currentDoctor.fullName);
    setPhone(currentDoctor.phone);
    setRegNo(currentDoctor.medicalRegistrationNumber);
    setSpec(currentDoctor.specialization);
    setQuals(currentDoctor.qualifications.join(', '));
    setExp(String(currentDoctor.yearsOfExperience));
    setCurLoc(currentDoctor.currentLocation);
    setPrefLocs(currentDoctor.preferredLocations.join(', '));
    setSalary(String(currentDoctor.expectedSalary));
    setPrefType(currentDoctor.employmentPreference);
    setBio(currentDoctor.biography);
    setEditOpen(true);
  };

  const handleSave = () => {
    updateDoctorProfile(currentDoctor.id, {
      fullName: fullName.trim() || currentDoctor.fullName,
      phone: phone.trim() || currentDoctor.phone,
      medicalRegistrationNumber: regNo.trim(),
      specialization: spec.trim(),
      qualifications: quals
        .split(',')
        .map((q) => q.trim())
        .filter(Boolean),
      yearsOfExperience: Number(exp) || currentDoctor.yearsOfExperience,
      currentLocation: curLoc.trim(),
      preferredLocations: prefLocs
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
      expectedSalary: Number(salary) || currentDoctor.expectedSalary,
      employmentPreference: prefType,
      biography: bio.trim(),
    });
    setEditOpen(false);
  };

  return (
    <ResponsiveShell role="doctor">
      <ScreenHeader
        title="Doctor Profile & Documents"
        rightAction={
          <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
            <Pressable onPress={openEdit} style={styles.iconActionBtn}>
              <Edit3 size={17} color={PadmaColors.primaryTeal} />
            </Pressable>
            <Pressable
              onPress={() => router.push('/settings')}
              style={styles.iconActionBtn}
            >
              <Settings size={17} color={PadmaColors.primaryTeal} />
            </Pressable>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity Card */}
        <View style={[styles.heroCard, Shadows.card]}>
          <Image
            source={require('@/assets/images/healthcare/doctor-avatar.jpg')}
            style={styles.avatar}
            contentFit="cover"
          />
          <Text style={styles.name}>{currentDoctor.fullName}</Text>
          <Text style={styles.spec}>
            {currentDoctor.specialization} • {currentDoctor.yearsOfExperience} Years Experience
          </Text>

          <View style={styles.badgesRow}>
            <Badge
              label={`Alias: #${currentDoctor.anonymisedCode}`}
              textColor="#9A6B12"
              backgroundColor={PadmaColors.goldTint}
              borderColor={PadmaColors.goldBorder}
            />
            <Badge
              label={`Preference: ${currentDoctor.employmentPreference}`}
              textColor={PadmaColors.primaryTeal}
              backgroundColor={PadmaColors.tealTint}
              borderColor={PadmaColors.borderStrong}
            />
          </View>

          <View style={styles.completenessWrap}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={styles.compLabel}>Profile Completion</Text>
              <Text style={styles.compVal}>{completeness}%</Text>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${completeness}%` }]} />
            </View>
          </View>
        </View>

        {/* Explicit Doctor-Controlled Disclosure Requests */}
        {myDisclosures.length > 0 ? (
          <View style={[styles.card, Shadows.soft]}>
            <View style={styles.rowTitle}>
              <Lock size={17} color={PadmaColors.primaryTeal} />
              <Text style={styles.cardTitle}>Contact Disclosure Requests (Doctor-Controlled)</Text>
            </View>
            <Text style={styles.privacyHint}>
              Your phone & email are NEVER auto-shared upon payment. Review any explicit hospital request below:
            </Text>

            {myDisclosures.map((req) => {
              const hospPres = getHospitalPresentation({
                hospitalId: req.hospitalId,
                hospitals,
                viewerRole: currentRole ?? 'doctor',
                doctorId: currentDoctor.id,
                disclosureConsents,
              });
              return (
              <View key={req.id} style={styles.disclosureBox}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={styles.discHosp}>{hospPres.displayName}</Text>
                  <Badge label={req.status} />
                </View>
                <Text style={styles.discPurpose}>Purpose: {req.purpose}</Text>
                <Text style={styles.discFields}>
                  Requested fields: {req.sharedFields.join(', ')}
                </Text>
                {req.status === 'Pending' ? (
                  <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
                    <Button
                      title="Approve Explicit Share"
                      onPress={() => respondToDisclosureConsent(req.id, true)}
                      variant="primary"
                      size="sm"
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Decline"
                      onPress={() => respondToDisclosureConsent(req.id, false)}
                      variant="danger"
                      size="sm"
                      style={{ flex: 1 }}
                    />
                  </View>
                ) : null}
              </View>
              );
            })}
          </View>
        ) : null}

        {/* Private & Professional Details */}
        <View style={[styles.card, Shadows.soft]}>
          <Text style={styles.cardTitle}>Personal & Professional Details</Text>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Private Email (Hidden from Hospitals)</Text>
            <Text style={styles.kvVal}>{currentDoctor.email}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Private Phone (Hidden from Hospitals)</Text>
            <Text style={styles.kvVal}>{currentDoctor.phone}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Medical Registration Number</Text>
            <Text style={styles.kvVal}>{currentDoctor.medicalRegistrationNumber}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Qualifications</Text>
            <Text style={styles.kvVal}>{currentDoctor.qualifications.join(', ')}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Current Location</Text>
            <Text style={styles.kvVal}>{currentDoctor.currentLocation}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Preferred Locations</Text>
            <Text style={styles.kvVal}>{currentDoctor.preferredLocations.join(', ')}</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Expected Salary</Text>
            <Text style={styles.kvVal}>{formatINR(currentDoctor.expectedSalary)} / month</Text>
          </View>
          <View style={styles.kvRow}>
            <Text style={styles.kvKey}>Biography</Text>
            <Text style={styles.kvVal}>{currentDoctor.biography}</Text>
          </View>
        </View>

        {/* CV & Certificates Upload UI */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={styles.rowTitle}>
              <FileText size={17} color={PadmaColors.primaryTeal} />
              <Text style={styles.cardTitle}>CV & Certificates (Mock Upload)</Text>
            </View>
            <Pressable
              onPress={() =>
                addDoctorDocument(currentDoctor.id, {
                  id: `cv-${Date.now()}`,
                  name: `${currentDoctor.fullName.replace(/\s+/g, '_')}_CV_Updated.pdf`,
                  type: 'CV',
                  sizeLabel: '1.5 MB',
                  uploadedAt: new Date().toISOString().slice(0, 10),
                  verified: true,
                })
              }
              style={styles.uploadBtn}
            >
              <Upload size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.uploadText}>Update CV</Text>
            </Pressable>
          </View>

          {currentDoctor.cvDocument ? (
            <View style={styles.docRow}>
              <FileText size={18} color={PadmaColors.primaryTeal} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.docName}>
                  {currentDoctor.cvDocument.name}
                </Text>
                <Text style={styles.docMeta}>
                  CV • {currentDoctor.cvDocument.sizeLabel} • {currentDoctor.cvDocument.uploadedAt}
                </Text>
              </View>
              <CheckCircle2 size={17} color={PadmaColors.success} />
            </View>
          ) : null}

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.md }}>
            <Text style={styles.subHeading}>Certificates & Registration</Text>
            <Pressable
              onPress={() =>
                addDoctorDocument(currentDoctor.id, {
                  id: `cert-${Date.now()}`,
                  name: `Medical_Board_Certificate_${currentDoctor.certificates.length + 1}.pdf`,
                  type: 'Certificate',
                  sizeLabel: '820 KB',
                  uploadedAt: new Date().toISOString().slice(0, 10),
                  verified: false,
                })
              }
              style={styles.addCertBtn}
            >
              <Plus size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.uploadText}>Upload Certificate</Text>
            </Pressable>
          </View>

          {currentDoctor.certificates.map((cert) => (
            <View key={cert.id} style={styles.docRow}>
              <Award size={18} color={PadmaColors.gold} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.docName}>
                  {cert.name}
                </Text>
                <Text style={styles.docMeta}>
                  {cert.sizeLabel} • {cert.verified ? 'Verified' : 'Pending verification'}
                </Text>
              </View>
              <Pressable onPress={() => removeDoctorCertificate(currentDoctor.id, cert.id)}>
                <Trash2 size={16} color={PadmaColors.textMuted} />
              </Pressable>
            </View>
          ))}
        </View>

        <View style={[styles.card, Shadows.soft]}>
          <Button
            title="Profile Settings, Consents & Account Deletion"
            onPress={() => router.push('/settings')}
            variant="outline"
            icon={<ShieldCheck size={16} color={PadmaColors.primaryTeal} />}
            fullWidth
          />
        </View>
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editOpen} transparent animationType="slide" onRequestClose={() => setEditOpen(false)}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Doctor Profile</Text>
              <Pressable onPress={() => setEditOpen(false)} hitSlop={10}>
                <X size={22} color={PadmaColors.textPrimary} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
              <InputField label="Full Name" value={fullName} onChangeText={setFullName} />
              <InputField label="Private Phone Number" value={phone} onChangeText={setPhone} />
              <InputField label="Medical Registration Number" value={regNo} onChangeText={setRegNo} />
              <InputField label="Specialization" value={spec} onChangeText={setSpec} />
              <InputField label="Qualifications (comma separated)" value={quals} onChangeText={setQuals} />
              <InputField label="Years of Experience" value={exp} onChangeText={setExp} keyboardType="numeric" />
              <InputField label="Current Location" value={curLoc} onChangeText={setCurLoc} />
              <InputField label="Preferred Locations (comma separated)" value={prefLocs} onChangeText={setPrefLocs} />
              <InputField label="Expected Monthly Salary (₹)" value={salary} onChangeText={setSalary} keyboardType="numeric" />

              <Text style={styles.fieldLabel}>Employment Preference</Text>
              <View style={styles.prefRow}>
                {(['Permanent', 'Locum', 'Both'] as EmploymentPreference[]).map((p) => {
                  const active = prefType === p;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPrefType(p)}
                      style={[styles.prefBtn, active && styles.prefBtnActive]}
                    >
                      <Text style={[styles.prefText, active && styles.prefTextActive]}>{p}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <InputField label="Professional Biography" value={bio} onChangeText={setBio} multiline />
            </ScrollView>
            <View style={styles.modalFooter}>
              <Button title="Cancel" onPress={() => setEditOpen(false)} variant="outline" style={{ flex: 1 }} />
              <Button title="Save Profile" onPress={handleSave} variant="primary" style={{ flex: 2 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  iconActionBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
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
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2.5,
    borderColor: PadmaColors.gold,
    marginBottom: Spacing.md,
  },
  name: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
  },
  spec: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    marginTop: 3,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  completenessWrap: {
    alignSelf: 'stretch',
    marginTop: Spacing.base,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  compLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  compVal: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  track: {
    height: 7,
    borderRadius: 4,
    backgroundColor: PadmaColors.tealSurface,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: PadmaColors.gold,
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  rowTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 4,
  },
  cardTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  privacyHint: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.md,
  },
  disclosureBox: {
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
  },
  discHosp: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  discPurpose: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 4,
  },
  discFields: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    marginTop: 4,
  },
  kvRow: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.background,
  },
  kvKey: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  kvVal: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    fontSize: 14,
    marginTop: 2,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: PadmaColors.tealTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  uploadText: {
    ...Typography.small,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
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
    marginTop: 2,
  },
  subHeading: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  addCertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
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
    maxHeight: '90%',
    paddingTop: Spacing.lg,
    maxWidth: 640,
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
  fieldLabel: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
    marginBottom: 8,
  },
  prefRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  prefBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    backgroundColor: PadmaColors.background,
    alignItems: 'center',
  },
  prefBtnActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  prefText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  prefTextActive: {
    color: PadmaColors.white,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
});
