import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Bookmark, Search, SlidersHorizontal, X } from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { ProfileCompletionGate } from '@/components/doctor/ProfileCompletionGate';
import { VacancyCard } from '@/components/VacancyCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { useResponsive } from '@/hooks/useResponsive';
import { MockVacancyRepository } from '@/services/repository';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { VacancyType } from '@/types';
import { getDoctorProfileGate } from '@/utils/formatters';
import { getHospitalPresentation } from '@/utils/hospitalMasking';

const SALARY_THRESHOLDS = [
  { label: 'Any Salary', value: 0 },
  { label: '₹1,00,000+', value: 100000 },
  { label: '₹1,50,000+', value: 150000 },
  { label: '₹1,80,000+', value: 180000 },
];

export default function DoctorVacanciesScreen() {
  const router = useRouter();
  const { isDesktop } = useResponsive();
  const {
    currentRole,
    hospitals,
    vacancies,
    filters,
    setFilters,
    resetFilters,
    savedVacancyIds,
    toggleSaveVacancy,
    applications,
    disclosureConsents,
    currentDoctor,
    specializations,
    locations,
  } = usePadmaPath();

  const [tab, setTab] = useState<'all' | 'saved'>('all');
  const [filterOpen, setFilterOpen] = useState(false);

  const profileGate = useMemo(
    () => getDoctorProfileGate(currentDoctor),
    [currentDoctor]
  );

  const filtered = useMemo(() => {
    const base = MockVacancyRepository.filterVacancies(
      vacancies,
      filters,
      currentRole ?? 'doctor'
    );
    return tab === 'saved'
      ? base.filter((v) => savedVacancyIds.includes(v.id))
      : base;
  }, [vacancies, filters, tab, savedVacancyIds, currentRole]);

  const activeFilterCount =
    (filters.specialization !== 'All' ? 1 : 0) +
    (filters.location !== 'All' ? 1 : 0) +
    (filters.employmentType !== 'All' ? 1 : 0) +
    (filters.minSalary > 0 ? 1 : 0);

  return (
    <ResponsiveShell role="doctor">
      <ScreenHeader
        title="Vacancies"
        subtitle={
          profileGate.isVacancyUnlocked
            ? `${filtered.length} verified ${filtered.length === 1 ? 'role' : 'roles'}`
            : 'Complete your full profile to unlock vacancies'
        }
        rightAction={
          profileGate.isVacancyUnlocked ? (
            <Pressable
              onPress={() => setFilterOpen(true)}
              style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
            >
              <SlidersHorizontal
                size={17}
                color={activeFilterCount > 0 ? PadmaColors.white : PadmaColors.primaryTeal}
              />
              {activeFilterCount > 0 ? (
                <Text style={styles.filterCount}>{activeFilterCount}</Text>
              ) : null}
            </Pressable>
          ) : undefined
        }
      />

      {!profileGate.isVacancyUnlocked ? (
        <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
          <ProfileCompletionGate gate={profileGate} />
        </ScrollView>
      ) : (
        <>
          {/* Tabs: All vs Saved */}
      <View style={styles.segmentRow}>
        <Pressable
          onPress={() => setTab('all')}
          style={[styles.segBtn, tab === 'all' && styles.segBtnActive]}
        >
          <Text style={[styles.segText, tab === 'all' && styles.segTextActive]}>
            All Vacancies
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setTab('saved')}
          style={[styles.segBtn, tab === 'saved' && styles.segBtnActive]}
        >
          <Bookmark
            size={14}
            color={tab === 'saved' ? PadmaColors.white : PadmaColors.textSecondary}
          />
          <Text style={[styles.segText, tab === 'saved' && styles.segTextActive]}>
            Saved ({savedVacancyIds.length})
          </Text>
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <View style={[styles.searchBox, Shadows.soft]}>
          <Search size={17} color={PadmaColors.textSecondary} />
          <TextInput
            value={filters.query}
            onChangeText={(q) => setFilters((p) => ({ ...p, query: q }))}
            placeholder="Search hospitals, positions, or cities..."
            placeholderTextColor={PadmaColors.textMuted}
            style={styles.searchInput}
          />
          {filters.query ? (
            <Pressable onPress={() => setFilters((p) => ({ ...p, query: '' }))}>
              <X size={16} color={PadmaColors.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Search size={28} color={PadmaColors.primaryTeal} />}
            title={tab === 'saved' ? 'No saved vacancies' : 'No matching vacancies'}
            description={
              tab === 'saved'
                ? 'Bookmark vacancies to compare permanent and locum offers here.'
                : 'Adjust your specialization, location, or salary filters.'
            }
            actionLabel={tab === 'saved' ? 'Browse All' : 'Reset Filters'}
            onAction={() => {
              if (tab === 'saved') setTab('all');
              else resetFilters();
            }}
          />
        ) : (
          <View style={isDesktop ? styles.desktopGrid : undefined}>
            {filtered.map((vac) => {
              const myApp = applications.find(
                (a) => a.vacancyId === vac.id && a.doctorId === currentDoctor.id
              );
              const hospPres = getHospitalPresentation({
                hospitalId: vac.hospitalId,
                hospitals,
                viewerRole: currentRole ?? 'doctor',
                doctorId: currentDoctor.id,
                disclosureConsents,
                fallbackAnonymisedLabel: vac.hospitalAnonymisedLabel,
              });
              return (
                <View key={vac.id} style={isDesktop ? styles.desktopCard : undefined}>
                  <VacancyCard
                    vacancy={vac}
                    hospitalDisplayName={hospPres.displayName}
                    masked={hospPres.isMasked}
                    saved={savedVacancyIds.includes(vac.id)}
                    appliedStatus={myApp?.status}
                    onPress={() => router.push(`/vacancy/${vac.id}`)}
                    onToggleSave={() => toggleSaveVacancy(vac.id)}
                    onApply={() => router.push(`/vacancy/${vac.id}`)}
                  />
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
        </>
      )}

      <Modal
        visible={filterOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Vacancies</Text>
              <Pressable onPress={() => setFilterOpen(false)} hitSlop={10}>
                <X size={22} color={PadmaColors.textPrimary} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              <Text style={styles.groupLabel}>Employment Type</Text>
              <View style={styles.pillsWrap}>
                {(['All', 'Permanent', 'Locum'] as ('All' | VacancyType)[]).map((type) => {
                  const active = filters.employmentType === type;
                  return (
                    <Pressable
                      key={type}
                      onPress={() => setFilters((p) => ({ ...p, employmentType: type }))}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {type}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.groupLabel}>Specialization</Text>
              <View style={styles.pillsWrap}>
                {['All', ...specializations].map((spec) => {
                  const active = filters.specialization === spec;
                  return (
                    <Pressable
                      key={spec}
                      onPress={() => setFilters((p) => ({ ...p, specialization: spec }))}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {spec}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.groupLabel}>Location</Text>
              <View style={styles.pillsWrap}>
                {['All', ...locations].map((loc) => {
                  const active = filters.location === loc;
                  return (
                    <Pressable
                      key={loc}
                      onPress={() => setFilters((p) => ({ ...p, location: loc }))}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {loc}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.groupLabel}>Minimum Salary</Text>
              <View style={styles.pillsWrap}>
                {SALARY_THRESHOLDS.map((sal) => {
                  const active = filters.minSalary === sal.value;
                  return (
                    <Pressable
                      key={sal.value}
                      onPress={() => setFilters((p) => ({ ...p, minSalary: sal.value }))}
                      style={[styles.pill, active && styles.pillActive]}
                    >
                      <Text style={[styles.pillText, active && styles.pillTextActive]}>
                        {sal.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <Button title="Reset" onPress={resetFilters} variant="outline" style={{ flex: 1 }} />
              <Button
                title={`Apply (${filtered.length})`}
                onPress={() => setFilterOpen(false)}
                variant="primary"
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 38,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.white,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  filterBtnActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  filterCount: {
    ...Typography.small,
    color: PadmaColors.white,
    fontWeight: '700',
  },
  segmentRow: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: 4,
    marginBottom: Spacing.sm,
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
  searchWrap: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    paddingHorizontal: Spacing.md,
    height: 46,
  },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: PadmaColors.textPrimary,
  },
  listContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
  },
  desktopGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  desktopCard: {
    width: '48.8%',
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
    maxHeight: '85%',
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
  groupLabel: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: PadmaColors.background,
    borderWidth: 1,
    borderColor: PadmaColors.border,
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
