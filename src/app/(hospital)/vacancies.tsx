import React, { useMemo, useState } from 'react';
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
import { useRouter } from 'expo-router';
import { Briefcase, Edit3, PauseCircle, PlayCircle, Plus, X, XCircle } from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Vacancy, VacancyStatus, VacancyType } from '@/types';
import { formatINR, VACANCY_STATUS_TONE } from '@/utils/formatters';

export default function HospitalVacanciesScreen() {
  const router = useRouter();
  const {
    currentHospital,
    vacancies,
    applications,
    createVacancy,
    updateVacancy,
    setVacancyStatus,
    specializations,
  } = usePadmaPath();

  const [tab, setTab] = useState<VacancyStatus>('Active');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form fields
  const [jobTitle, setJobTitle] = useState('');
  const [specialization, setSpecialization] = useState(specializations[0] ?? 'Cardiology');
  const [qualification, setQualification] = useState('MBBS, MD / DM');
  const [experience, setExperience] = useState('4+ years specialist experience');
  const [location, setLocation] = useState(`${currentHospital.city}, ${currentHospital.state}`);
  const [employmentType, setEmploymentType] = useState<VacancyType>('Permanent');
  const [maxSalary, setMaxSalary] = useState('150000');
  const [shiftInfo, setShiftInfo] = useState('Day OPD + Rotated On-Call');
  const [description, setDescription] = useState('');
  const [benefits, setBenefits] = useState('Medical indemnity cover, CME allowance, Paid leave');
  const [openings, setOpenings] = useState('1');
  const [deadline, setDeadline] = useState('2027-02-28');
  const [error, setError] = useState('');

  const myVacancies = useMemo(
    () => vacancies.filter((v) => v.hospitalId === currentHospital.id),
    [vacancies, currentHospital.id]
  );

  const visibleVacancies = useMemo(
    () => myVacancies.filter((v) => v.status === tab),
    [myVacancies, tab]
  );

  const openCreate = () => {
    setEditingId(null);
    setJobTitle('');
    setSpecialization(specializations[0] ?? 'Cardiology');
    setQualification('MBBS, MD / DM');
    setExperience('4+ years specialist experience');
    setLocation(`${currentHospital.city}, ${currentHospital.state}`);
    setEmploymentType('Permanent');
    setMaxSalary('150000');
    setShiftInfo('Day OPD + Rotated On-Call');
    setDescription('');
    setBenefits('Medical indemnity cover, CME allowance, Paid leave');
    setOpenings('1');
    setDeadline('2027-02-28');
    setError('');
    setFormOpen(true);
  };

  const openEdit = (v: Vacancy) => {
    setEditingId(v.id);
    setJobTitle(v.jobTitle);
    setSpecialization(v.specialization);
    setQualification(v.requiredQualification);
    setExperience(v.experienceRequired);
    setLocation(v.location);
    setEmploymentType(v.employmentType);
    setMaxSalary(String(v.maximumSalary));
    setShiftInfo(v.shiftInformation);
    setDescription(v.jobDescription);
    setBenefits(v.benefits.join(', '));
    setOpenings(String(v.numberOfOpenings));
    setDeadline(v.applicationDeadline);
    setError('');
    setFormOpen(true);
  };

  const handleSave = () => {
    if (!jobTitle.trim() || !description.trim() || !maxSalary.trim()) {
      setError('Job title, maximum salary, and description are required.');
      return;
    }
    const payload = {
      jobTitle: jobTitle.trim(),
      specialization,
      requiredQualification: qualification.trim(),
      experienceRequired: experience.trim(),
      location: location.trim(),
      city: location.split(',')[0]?.trim() || currentHospital.city,
      state: location.split(',')[1]?.trim() || currentHospital.state,
      employmentType,
      maximumSalary: Number(maxSalary) || 100000,
      shiftInformation: shiftInfo.trim(),
      jobDescription: description.trim(),
      benefits: benefits
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean),
      numberOfOpenings: Math.max(1, Number(openings) || 1),
      applicationDeadline: deadline.trim(),
      status: 'Active' as VacancyStatus,
    };

    if (editingId) {
      updateVacancy(editingId, payload);
    } else {
      createVacancy(payload);
    }
    setFormOpen(false);
  };

  return (
    <ResponsiveShell role="hospital">
      <ScreenHeader
        title="Vacancy Management"
        subtitle={`${myVacancies.length} hospital postings`}
        rightAction={
          <Pressable onPress={openCreate} style={styles.createBtn}>
            <Plus size={16} color={PadmaColors.deepTeal} />
            <Text style={styles.createBtnText}>Create</Text>
          </Pressable>
        }
      />

      <View style={styles.tabsRow}>
        {(['Active', 'Paused', 'Closed'] as VacancyStatus[]).map((st) => {
          const active = tab === st;
          const count = myVacancies.filter((v) => v.status === st).length;
          return (
            <Pressable
              key={st}
              onPress={() => setTab(st)}
              style={[styles.tabBtn, active && styles.tabBtnActive]}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {st} ({count})
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleVacancies.length === 0 ? (
          <EmptyState
            icon={<Briefcase size={28} color={PadmaColors.primaryTeal} />}
            title={`No ${tab.toLowerCase()} vacancies`}
            description="Create a new Permanent or Locum doctor vacancy for your hospital."
            actionLabel="Create Vacancy"
            onAction={openCreate}
          />
        ) : (
          visibleVacancies.map((vac) => {
            const tone = VACANCY_STATUS_TONE[vac.status];
            const appCount = applications.filter((a) => a.vacancyId === vac.id).length;
            return (
              <View key={vac.id} style={[styles.card, Shadows.card]}>
                <View style={styles.topRow}>
                  <View style={{ flex: 1, marginRight: Spacing.sm }}>
                    <Text style={styles.title}>{vac.jobTitle}</Text>
                    <Text style={styles.sub}>
                      {vac.specialization} • {vac.employmentType} • {vac.location}
                    </Text>
                  </View>
                  <Badge
                    label={vac.status}
                    textColor={tone.text}
                    backgroundColor={tone.bg}
                    borderColor={tone.border}
                  />
                </View>

                <View style={styles.infoStrip}>
                  <Text style={styles.salaryText}>
                    Max Salary: {formatINR(vac.maximumSalary)} / mo
                  </Text>
                  <Text style={styles.applicantsText}>{appCount} Applicants</Text>
                </View>

                <Text style={styles.shiftText}>
                  Shift: {vac.shiftInformation} • Openings: {vac.numberOfOpenings} • Due:{' '}
                  {vac.applicationDeadline}
                </Text>

                <View style={styles.actionsRow}>
                  <Button
                    title="Applicants"
                    onPress={() => router.push('/(hospital)/applicants')}
                    variant="primary"
                    size="sm"
                    style={{ flex: 1 }}
                  />
                  <Button
                    title="Edit"
                    onPress={() => openEdit(vac)}
                    variant="outline"
                    size="sm"
                    icon={<Edit3 size={14} color={PadmaColors.textPrimary} />}
                  />
                  {vac.status === 'Active' ? (
                    <Button
                      title="Pause"
                      onPress={() => setVacancyStatus(vac.id, 'Paused')}
                      variant="secondary"
                      size="sm"
                      icon={<PauseCircle size={14} color={PadmaColors.primaryTeal} />}
                    />
                  ) : (
                    <Button
                      title="Reopen"
                      onPress={() => setVacancyStatus(vac.id, 'Active')}
                      variant="secondary"
                      size="sm"
                      icon={<PlayCircle size={14} color={PadmaColors.primaryTeal} />}
                    />
                  )}
                  {vac.status !== 'Closed' ? (
                    <Button
                      title="Close"
                      onPress={() => setVacancyStatus(vac.id, 'Closed')}
                      variant="danger"
                      size="sm"
                      icon={<XCircle size={14} color={PadmaColors.error} />}
                    />
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Create / Edit Vacancy Modal */}
      <Modal
        visible={formOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFormOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Vacancy' : 'Create Vacancy'}
              </Text>
              <Pressable onPress={() => setFormOpen(false)} hitSlop={10}>
                <X size={22} color={PadmaColors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody} keyboardShouldPersistTaps="handled">
              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <InputField
                label="Job Title"
                value={jobTitle}
                onChangeText={setJobTitle}
                placeholder="e.g. Senior Consultant Cardiologist"
              />

              <Text style={styles.fieldLabel}>Employment Type</Text>
              <View style={styles.pillsRow}>
                {(['Permanent', 'Locum'] as VacancyType[]).map((type) => {
                  const active = employmentType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => setEmploymentType(type)}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {type}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.fieldLabel}>Specialization</Text>
              <View style={styles.pillsRow}>
                {specializations.map((spec) => {
                  const active = specialization === spec;
                  return (
                    <Pressable
                      key={spec}
                      onPress={() => setSpecialization(spec)}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {spec}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <InputField
                label="Required Qualification"
                value={qualification}
                onChangeText={setQualification}
              />
              <InputField
                label="Experience Required"
                value={experience}
                onChangeText={setExperience}
              />
              <InputField
                label="Location (City, State)"
                value={location}
                onChangeText={setLocation}
              />
              <InputField
                label="Maximum Salary (₹ per month)"
                value={maxSalary}
                onChangeText={setMaxSalary}
                keyboardType="numeric"
              />
              <InputField
                label="Shift Information"
                value={shiftInfo}
                onChangeText={setShiftInfo}
              />
              <InputField
                label="Number of Openings"
                value={openings}
                onChangeText={setOpenings}
                keyboardType="numeric"
              />
              <InputField
                label="Application Deadline (YYYY-MM-DD)"
                value={deadline}
                onChangeText={setDeadline}
              />
              <InputField
                label="Benefits (comma separated)"
                value={benefits}
                onChangeText={setBenefits}
              />
              <InputField
                label="Job Description"
                value={description}
                onChangeText={setDescription}
                multiline
                placeholder="Clinical duties, ICU/OPD coverage, departmental overview..."
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button
                title="Cancel"
                onPress={() => setFormOpen(false)}
                variant="outline"
                style={{ flex: 1 }}
              />
              <Button
                title={editingId ? 'Save Vacancy' : 'Publish Vacancy'}
                onPress={handleSave}
                variant="primary"
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: PadmaColors.gold,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
  },
  createBtnText: {
    ...Typography.caption,
    color: PadmaColors.deepTeal,
    fontWeight: '700',
  },
  tabsRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: 4,
    marginBottom: Spacing.md,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  tabBtnActive: {
    backgroundColor: PadmaColors.primaryTeal,
  },
  tabText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  tabTextActive: {
    color: PadmaColors.white,
  },
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
    marginBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  sub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  infoStrip: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  salaryText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  applicantsText: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '700',
  },
  shiftText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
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
    maxWidth: 680,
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
  errorText: {
    ...Typography.small,
    color: PadmaColors.error,
    marginBottom: Spacing.sm,
  },
  fieldLabel: {
    ...Typography.caption,
    color: PadmaColors.textPrimary,
    fontWeight: '600',
    marginBottom: 8,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.base,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    backgroundColor: PadmaColors.background,
  },
  pillActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  pillText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  pillTextActive: {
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
