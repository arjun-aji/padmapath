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
  ArrowLeft,
  Award,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  IndianRupee,
  MapPin,
  Share2,
  ShieldCheck,
  Stethoscope,
  Users,
  X,
} from 'lucide-react-native';

import { ProfileCompletionGate } from '@/components/doctor/ProfileCompletionGate';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InputField } from '@/components/ui/InputField';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { APPLICATION_STATUS_TONE, formatINR, getDoctorProfileGate } from '@/utils/formatters';
import { getHospitalPresentation } from '@/utils/hospitalMasking';

type DetailTab = 'details' | 'requirements' | 'benefits';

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
    showToast,
  } = usePadmaPath();

  const [activeTab, setActiveTab] = useState<DetailTab>('details');
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [coverNote, setCoverNote] = useState('');

  const vacancy = vacancies.find((v) => v.id === id);
  const profileGate = getDoctorProfileGate(currentDoctor);

  if (currentRole === 'doctor' && !profileGate.isVacancyUnlocked) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={{ padding: Spacing.base, gap: Spacing.md }}>
          <Button title="Back" onPress={() => router.back()} variant="outline" size="sm" />
          <ProfileCompletionGate gate={profileGate} />
        </View>
      </SafeAreaView>
    );
  }

  if (!vacancy) {
    return (
      <SafeAreaView style={styles.safeArea}>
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
    <View style={styles.root}>
      {/* Dark-Teal Top Navigation Bar matching Reference Mockup */}
      <SafeAreaView edges={['top']} style={styles.darkTopSafe}>
        <View style={styles.topAppBar}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(doctor)'))}
            hitSlop={10}
            style={styles.topIconBtn}
          >
            <ArrowLeft size={20} color={PadmaColors.white} />
          </Pressable>

          <Text style={styles.topBarTitle}>Vacancy Details</Text>

          <View style={styles.topRightActions}>
            <Pressable
              onPress={() => showToast('Anonymised vacancy reference copied')}
              hitSlop={10}
              style={styles.topIconBtn}
            >
              <Share2 size={18} color={PadmaColors.white} />
            </Pressable>
            {currentRole !== 'hospital' ? (
              <Pressable
                onPress={() => toggleSaveVacancy(vacancy.id)}
                hitSlop={10}
                style={styles.topIconBtn}
              >
                <Bookmark
                  size={18}
                  color={saved ? PadmaColors.gold : PadmaColors.white}
                  fill={saved ? PadmaColors.gold : 'transparent'}
                />
              </Pressable>
            ) : null}
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 100 + insets.bottom },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Summary Card */}
        <View style={[styles.summaryCard, Shadows.card]}>
          <View style={styles.hospRow}>
            <View style={[styles.hospAvatar, hospPres.isMasked && styles.hospAvatarTeal]}>
              {hospPres.isMasked ? (
                <Building2 size={24} color={PadmaColors.gold} />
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
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Text numberOfLines={1} style={styles.hospName}>
                  {hospPres.displayName}
                </Text>
                {vacancy.hospitalVerified ? (
                  <CheckCircle2 size={14} color={PadmaColors.success} />
                ) : null}
              </View>
              <Text style={styles.jobTitle}>{vacancy.jobTitle}</Text>
              <View style={styles.pillsRow}>
                <Badge
                  label={vacancy.specialization}
                  textColor={PadmaColors.primaryTeal}
                  backgroundColor={PadmaColors.tealTint}
                  borderColor={PadmaColors.border}
                />
                <Badge
                  label={vacancy.employmentType}
                  textColor={vacancy.employmentType === 'Locum' ? '#9A6B12' : PadmaColors.success}
                  backgroundColor={
                    vacancy.employmentType === 'Locum' ? '#FBF1D4' : PadmaColors.successBg
                  }
                  borderColor={
                    vacancy.employmentType === 'Locum'
                      ? PadmaColors.goldBorder
                      : PadmaColors.successBorder
                  }
                />
              </View>
            </View>
          </View>

          <View style={styles.metaDivider} />

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <MapPin size={14} color={PadmaColors.textSecondary} />
              <Text style={styles.metaText}>{vacancy.location}</Text>
            </View>
            <View style={styles.metaItem}>
              <Users size={14} color={PadmaColors.textSecondary} />
              <Text style={styles.metaText}>
                {vacancy.numberOfOpenings}{' '}
                {vacancy.numberOfOpenings === 1 ? 'Opening' : 'Openings'}
              </Text>
            </View>
          </View>
          <View style={[styles.metaItem, { marginTop: 6 }]}>
            <Calendar size={14} color={PadmaColors.textSecondary} />
            <Text style={styles.metaText}>Apply by: {vacancy.applicationDeadline}</Text>
          </View>
        </View>

        {/* Salary Highlight Card */}
        <View style={[styles.salaryCard, Shadows.soft]}>
          <View style={styles.rupeeCircle}>
            <IndianRupee size={18} color="#9A6B12" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.salaryValue}>Up to {formatINR(vacancy.maximumSalary)} / month</Text>
            <Text style={styles.salaryNote}>
              Final salary based on experience and discussion
            </Text>
          </View>
        </View>

        {/* 3-Tab Underline Switcher */}
        <View style={styles.tabsBar}>
          {(
            [
              { key: 'details', label: 'Job Details' },
              { key: 'requirements', label: 'Requirements' },
              { key: 'benefits', label: 'Benefits' },
            ] as { key: DetailTab; label: string }[]
          ).map((t) => {
            const active = activeTab === t.key;
            return (
              <Pressable
                key={t.key}
                onPress={() => setActiveTab(t.key)}
                style={[styles.tabBtn, active && styles.tabBtnActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Tab Content */}
        {activeTab === 'details' ? (
          <View style={styles.tabPanel}>
            <Text style={styles.panelHeading}>About the Role</Text>
            <Text style={styles.bodyText}>{vacancy.jobDescription}</Text>

            <View style={[styles.infoRowCard, Shadows.soft]}>
              <View style={styles.infoIconBox}>
                <Briefcase size={18} color={PadmaColors.primaryTeal} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoRowLabel}>Employment Type</Text>
                <Text style={styles.infoRowValue}>{vacancy.employmentType}</Text>
              </View>
            </View>

            <View style={[styles.infoRowCard, Shadows.soft]}>
              <View style={styles.infoIconBox}>
                <Stethoscope size={18} color={PadmaColors.primaryTeal} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoRowLabel}>Department</Text>
                <Text style={styles.infoRowValue}>{vacancy.specialization}</Text>
              </View>
            </View>

            <View style={[styles.infoRowCard, Shadows.soft]}>
              <View style={styles.infoIconBox}>
                <Clock size={18} color={PadmaColors.primaryTeal} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoRowLabel}>Shift Schedule</Text>
                <Text style={styles.infoRowValue}>{vacancy.shiftInformation}</Text>
              </View>
            </View>
          </View>
        ) : null}

        {activeTab === 'requirements' ? (
          <View style={styles.tabPanel}>
            <View style={[styles.infoRowCard, Shadows.soft]}>
              <View style={styles.infoIconBox}>
                <Award size={18} color={PadmaColors.primaryTeal} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoRowLabel}>Required Qualification</Text>
                <Text style={styles.infoRowValue}>{vacancy.requiredQualification}</Text>
              </View>
            </View>

            <View style={[styles.infoRowCard, Shadows.soft]}>
              <View style={styles.infoIconBox}>
                <Briefcase size={18} color={PadmaColors.primaryTeal} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.infoRowLabel}>Experience Required</Text>
                <Text style={styles.infoRowValue}>{vacancy.experienceRequired}</Text>
              </View>
            </View>

            <View style={styles.privacyBanner}>
              <ShieldCheck size={17} color={PadmaColors.primaryTeal} />
              <Text style={styles.privacyText}>
                Privacy Protected: Your application is initially presented in anonymised format (#{currentDoctor.anonymisedCode}). Your phone number and email remain private.
              </Text>
            </View>
          </View>
        ) : null}

        {activeTab === 'benefits' ? (
          <View style={styles.tabPanel}>
            <Text style={styles.panelHeading}>Compensation & Benefits</Text>
            <View style={[styles.benefitsCard, Shadows.soft]}>
              {vacancy.benefits.map((b) => (
                <View key={b} style={styles.benefitRow}>
                  <CheckCircle2 size={16} color={PadmaColors.success} />
                  <Text style={styles.benefitText}>{b}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {currentRole !== 'hospital' ? (
        <View
          style={[
            styles.stickyFooter,
            { paddingBottom: Math.max(insets.bottom, Spacing.base) },
          ]}
        >
          {myApp ? (
            <Button
              title={`Application Status: ${myApp.status}`}
              onPress={() => router.push('/(doctor)/applications')}
              variant="secondary"
              size="lg"
              fullWidth
              style={{ borderColor: APPLICATION_STATUS_TONE[myApp.status].border }}
            />
          ) : (
            <Button
              title="Apply Now"
              onPress={() => setApplyModalOpen(true)}
              variant="primary"
              size="lg"
              fullWidth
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  safeArea: {
    flex: 1,
    backgroundColor: PadmaColors.background,
  },
  darkTopSafe: {
    backgroundColor: PadmaColors.deepTeal,
  },
  topAppBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  topIconBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    ...Typography.h3,
    color: PadmaColors.white,
    fontSize: 17,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scrollContent: {
    padding: Spacing.base,
    maxWidth: 840,
    width: '100%',
    alignSelf: 'center',
  },
  summaryCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  hospRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  hospAvatar: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  hospAvatarTeal: {
    backgroundColor: PadmaColors.deepTeal,
    borderWidth: 1,
    borderColor: PadmaColors.gold,
  },
  hospLetters: {
    ...Typography.bodySemiBold,
    color: PadmaColors.gold,
  },
  hospName: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    flexShrink: 1,
  },
  jobTitle: {
    ...Typography.h2,
    color: PadmaColors.textPrimary,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  metaDivider: {
    height: 1,
    backgroundColor: PadmaColors.background,
    marginVertical: Spacing.md,
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  salaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.base,
  },
  rupeeCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FBF1D4',
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  salaryValue: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  salaryNote: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  tabsBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: PadmaColors.border,
    marginBottom: Spacing.base,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderBottomWidth: 2.5,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: PadmaColors.primaryTeal,
  },
  tabText: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  tabPanel: {
    gap: Spacing.sm,
  },
  panelHeading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
    marginBottom: 4,
  },
  bodyText: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    lineHeight: 22,
    marginBottom: Spacing.sm,
  },
  infoRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.md,
  },
  infoIconBox: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoRowLabel: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  infoRowValue: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    fontSize: 14,
    marginTop: 2,
  },
  benefitsCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    gap: Spacing.sm,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  benefitText: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    fontSize: 14,
  },
  privacyBanner: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: '#FBF1D4',
    borderWidth: 1,
    borderColor: PadmaColors.goldBorder,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.xs,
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
    backgroundColor: PadmaColors.white,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.md,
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
