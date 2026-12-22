import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Award,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react-native';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { APPLICATION_STATUS_TONE, formatINR } from '@/utils/formatters';
import { getHospitalPresentation } from '@/utils/hospitalMasking';

export default function VacancyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    currentRole,
    currentDoctor,
    hospitals,
    vacancies,
    applications,
    disclosureConsents,
    savedVacancyIds,
    toggleSaveVacancy,
    applyToVacancy,
  } = usePadmaPath();

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');

  const vacancy = vacancies.find((v) => v.id === id);

  if (!vacancy) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScreenHeader title="Vacancy Details" showBack />
        <View style={{ padding: Spacing.base }}>
          <EmptyState
            icon={<Briefcase size={28} color={PadmaColors.primaryTeal} />}
            title="Vacancy not found"
            description="This vacancy may have been removed."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const saved = savedVacancyIds.includes(vacancy.id);
  const myApp = applications.find(
    (a) => a.vacancyId === vacancy.id && a.doctorId === currentDoctor.id
  );
  const hospPres = getHospitalPresentation({
    hospitalId: vacancy.hospitalId,
    hospitals,
    viewerRole: currentRole ?? 'doctor',
    doctorId: currentDoctor.id,
    disclosureConsents,
    fallbackAnonymisedLabel: vacancy.hospitalAnonymisedLabel,
  });

  const handleConfirmApply = () => {
    applyToVacancy(vacancy.id, coverNote);
    setApplyModalOpen(false);
    setCoverNote('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScreenHeader
        title="Vacancy Details"
        showBack
        rightAction={
          currentRole !== 'hospital' ? (
            <Pressable
              onPress={() => toggleSaveVacancy(vacancy.id)}
              style={[styles.saveBtn, saved && styles.saveBtnActive]}
            >
              <Bookmark
                size={18}
                color={saved ? PadmaColors.primaryTeal : PadmaColors.textSecondary}
                fill={saved ? PadmaColors.primaryTeal : 'transparent'}
              />
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroCard, Shadows.card]}>
          <View style={styles.hospRow}>
            <View style={styles.hospAvatar}>
              {hospPres.isMasked ? (
                <Building2 size={22} color={PadmaColors.gold} />
              ) : (
                <Text style={styles.hospLetters}>
                  {hospPres.displayName
                    .split(' ')
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join('')}
                </Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.hospName}>{hospPres.displayName}</Text>
                {vacancy.hospitalVerified ? (
                  <ShieldCheck size={15} color={PadmaColors.success} />
                ) : null}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                <MapPin size={13} color={PadmaColors.textSecondary} />
                <Text style={styles.locationText}>{vacancy.location}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.jobTitle}>{vacancy.jobTitle}</Text>

          <View style={styles.salaryBanner}>
            <View>
              <Text style={styles.salaryLabel}>Maximum Salary</Text>
              <Text style={styles.salaryValue}>{formatINR(vacancy.maximumSalary)} / month</Text>
            </View>
            <Badge
              label={vacancy.employmentType}
              textColor={PadmaColors.primaryTeal}
              backgroundColor={PadmaColors.white}
              borderColor={PadmaColors.borderStrong}
            />
          </View>

          <View style={styles.pillsRow}>
            <Badge label={vacancy.specialization} />
            <Badge
              label={`${vacancy.numberOfOpenings} Openings`}
              textColor={PadmaColors.textPrimary}
              backgroundColor={PadmaColors.background}
              borderColor={PadmaColors.border}
              icon={<Users size={12} color={PadmaColors.primaryTeal} />}
            />
            <Badge
              label={`Deadline: ${vacancy.applicationDeadline}`}
              textColor="#9A6B12"
              backgroundColor={PadmaColors.goldTint}
              borderColor={PadmaColors.goldBorder}
              icon={<Calendar size={12} color="#9A6B12" />}
            />
          </View>
        </View>

        <View style={[styles.detailCard, Shadows.soft]}>
          <View style={styles.sectionHead}>
            <Clock size={16} color={PadmaColors.primaryTeal} />
            <Text style={styles.sectionTitle}>Shift & Experience</Text>
          </View>
          <Text style={styles.bodyText}>Shift Schedule: {vacancy.shiftInformation}</Text>
          <Text style={styles.bodyText}>Experience Required: {vacancy.experienceRequired}</Text>

          <View style={[styles.sectionHead, { marginTop: Spacing.lg }]}>
            <Award size={16} color={PadmaColors.primaryTeal} />
            <Text style={styles.sectionTitle}>Required Qualification</Text>
          </View>
          <Text style={styles.bodyText}>{vacancy.requiredQualification}</Text>

          <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>Role Description</Text>
          <Text style={styles.bodyText}>{vacancy.jobDescription}</Text>

          <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>Benefits</Text>
          {vacancy.benefits.map((b) => (
            <View key={b} style={styles.benefitRow}>
              <CheckCircle2 size={15} color={PadmaColors.success} />
              <Text style={styles.benefitText}>{b}</Text>
            </View>
          ))}
        </View>

        <View style={styles.privacyBanner}>
          <ShieldCheck size={17} color={PadmaColors.primaryTeal} />
          <Text style={styles.privacyText}>
            Privacy Protected: Your application is initially presented to the hospital in anonymised format (#{currentDoctor.anonymisedCode}). Your phone number and email remain private.
          </Text>
        </View>
      </ScrollView>

      {currentRole !== 'hospital' ? (
        <View
          style={[
            styles.stickyFooter,
            { paddingBottom: Math.max(insets.bottom, Spacing.base) },
          ]}
        >
          <Pressable
            onPress={() => toggleSaveVacancy(vacancy.id)}
            style={[styles.footerSaveBtn, saved && styles.saveBtnActive]}
          >
            <Bookmark
              size={18}
              color={saved ? PadmaColors.primaryTeal : PadmaColors.textPrimary}
              fill={saved ? PadmaColors.primaryTeal : 'transparent'}
            />
            <Text style={styles.footerSaveText}>{saved ? 'Saved' : 'Save'}</Text>
          </Pressable>

          {myApp ? (
            <Button
              title={`Status: ${myApp.status}`}
              onPress={() => router.push('/(doctor)/applications')}
              variant="secondary"
              size="lg"
              style={{
                flex: 1,
                borderColor: APPLICATION_STATUS_TONE[myApp.status].border,
              }}
            />
          ) : (
            <Button
              title="Apply Anonymously"
              onPress={() => setApplyModalOpen(true)}
              variant="primary"
              size="lg"
              style={{ flex: 1 }}
            />
          )}
        </View>
      ) : null}

      <Modal
        visible={applyModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setApplyModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Anonymised Application</Text>
              <Pressable onPress={() => setApplyModalOpen(false)} hitSlop={10}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <Text style={styles.modalDesc}>
              You will appear to {hospPres.displayName} as{' '}
              <Text style={{ fontWeight: '700', color: PadmaColors.primaryTeal }}>
                Candidate #{currentDoctor.anonymisedCode}
              </Text>
              . Your personal phone number and email are NOT shared.
            </Text>
            <InputField
              label="Optional Note for Hospital Review"
              value={coverNote}
              onChangeText={setCoverNote}
              multiline
              placeholder="Highlight relevant procedures, ICU shifts, or availability..."
            />
            <Button
              title="Confirm & Apply"
              onPress={handleConfirmApply}
              variant="primary"
              size="lg"
              fullWidth
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  saveBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnActive: {
    backgroundColor: PadmaColors.tealTint,
    borderColor: PadmaColors.borderStrong,
  },
  scrollContent: {
    padding: Spacing.base,
    maxWidth: 840,
    width: '100%',
    alignSelf: 'center',
  },
  heroCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  hospRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  hospAvatar: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  hospLetters: {
    ...Typography.bodySemiBold,
    color: PadmaColors.gold,
  },
  hospName: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
  },
  locationText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  jobTitle: {
    ...Typography.h1,
    color: PadmaColors.textPrimary,
    marginBottom: Spacing.md,
  },
  salaryBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  salaryLabel: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  salaryValue: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
    marginTop: 2,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  detailCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  sectionTitle: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
    marginBottom: 4,
  },
  bodyText: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    lineHeight: 22,
    marginTop: 2,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: 6,
  },
  benefitText: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  privacyBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.goldTint,
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  privacyText: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    flex: 1,
    lineHeight: 19,
  },
  stickyFooter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: PadmaColors.white,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
  },
  footerSaveBtn: {
    height: 52,
    paddingHorizontal: Spacing.base,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerSaveText: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5,47,48,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: PadmaColors.white,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    padding: Spacing.lg,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  modalTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  modalDesc: {
    ...Typography.body,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.base,
    fontSize: 14,
  },
});
