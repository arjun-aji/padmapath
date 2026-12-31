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
import {
  AlertCircle,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Download,
  Edit3,
  FileText,
  GraduationCap,
  Lock,
  MapPin,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react-native';

import { ResponsiveShell } from '@/components/common/ResponsiveShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { InputField } from '@/components/ui/InputField';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { usePadmaPath } from '@/context/PadmaPathContext';
import { PadmaColors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import {
  AcademicEntry,
  EmploymentEntry,
  EmploymentPreference,
  QualificationEntry,
} from '@/types';
import {
  formatINR,
  getDoctorProfileGate,
  MEDICAL_COUNCILS,
} from '@/utils/formatters';
import { getHospitalPresentation } from '@/utils/hospitalMasking';

type AcademicSectionKey =
  | 'researchItems'
  | 'publications'
  | 'presentations'
  | 'achievements'
  | 'managementExperience'
  | 'teachingExperience';

const ACADEMIC_SECTIONS: {
  key: AcademicSectionKey;
  title: string;
  emptyLabel: string;
  subtitlePlaceholder: string;
  periodPlaceholder: string;
}[] = [
  {
    key: 'researchItems',
    title: 'Research / Thesis',
    emptyLabel: 'No research added',
    subtitlePlaceholder: 'Department / Institution / Guide',
    periodPlaceholder: 'e.g. 2024',
  },
  {
    key: 'publications',
    title: 'Publications',
    emptyLabel: 'No publications added',
    subtitlePlaceholder: 'Journal / Citation / DOI',
    periodPlaceholder: 'e.g. 2025',
  },
  {
    key: 'presentations',
    title: 'Presentations',
    emptyLabel: 'No presentations added',
    subtitlePlaceholder: 'Conference / Medical Forum',
    periodPlaceholder: 'e.g. Nov 2024',
  },
  {
    key: 'achievements',
    title: 'Achievements',
    emptyLabel: 'No achievements added',
    subtitlePlaceholder: 'Awarding Body / Honor',
    periodPlaceholder: 'e.g. 2023',
  },
  {
    key: 'managementExperience',
    title: 'Management & Leadership',
    emptyLabel: 'No management added',
    subtitlePlaceholder: 'Hospital / Committee / Unit',
    periodPlaceholder: 'e.g. 2023 - Present',
  },
  {
    key: 'teachingExperience',
    title: 'Teaching Experience',
    emptyLabel: 'No teaching experience added',
    subtitlePlaceholder: 'Medical College / Program',
    periodPlaceholder: 'e.g. 2022 - 2025',
  },
];

const SUGGESTED_SKILLS = [
  'Central line',
  'Arterial line',
  'HD catheter insertion',
  'Endotracheal intubation',
  'Hemodynamic monitoring',
  'Flexible bronchoscopy',
  'Percutaneous tracheostomy',
  'Echocardiography',
  'ACLS / BLS',
  'Critical Care USG',
];

const CAREER_STATUS_OPTIONS = [
  'Exploring PadmaPath',
  'Actively Looking',
  'Open to Permanent',
  'Open to Locum',
];

export default function DoctorProfileScreen() {
  const router = useRouter();
  const {
    currentRole,
    currentDoctor,
    hospitals,
    specializations,
    updateDoctorProfile,
    addDoctorDocument,
    removeDoctorCertificate,
    disclosureConsents,
    respondToDisclosureConsent,
    showToast,
  } = usePadmaPath();

  const gate = useMemo(() => getDoctorProfileGate(currentDoctor), [currentDoctor]);
  const myDisclosures = disclosureConsents.filter((d) => d.doctorId === currentDoctor.id);

  const initials = useMemo(() => {
    const clean = currentDoctor.fullName.replace(/^Dr\.?\s+/i, '').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'DR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }, [currentDoctor.fullName]);

  const qualificationList: QualificationEntry[] = useMemo(() => {
    if (currentDoctor.qualificationEntries && currentDoctor.qualificationEntries.length > 0) {
      return currentDoctor.qualificationEntries;
    }
    return (currentDoctor.qualifications || []).map((q, idx) => ({
      id: `legacy-q-${idx}`,
      degree: q,
      institution: 'Medical Institution',
      location: '',
      year: '',
      isHighest: idx === (currentDoctor.qualifications?.length ?? 1) - 1,
    }));
  }, [currentDoctor.qualificationEntries, currentDoctor.qualifications]);

  const employmentList: EmploymentEntry[] = currentDoctor.employmentHistory || [];
  const primaryEmployment =
    employmentList.find((e) => e.isCurrent) || employmentList[0] || null;
  const skillList = currentDoctor.skills || [];
  const displayPermanentLoc =
    currentDoctor.permanentLocation?.trim() || currentDoctor.currentLocation?.trim() || '';

  // Modal states
  const [basicOpen, setBasicOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [regOpen, setRegOpen] = useState(false);
  const [qualOpen, setQualOpen] = useState(false);
  const [empOpen, setEmpOpen] = useState(false);
  const [skillsOpen, setSkillsOpen] = useState(false);
  const [academicModal, setAcademicModal] = useState<{
    open: boolean;
    section: AcademicSectionKey;
  }>({ open: false, section: 'researchItems' });
  const [cvPreviewOpen, setCvPreviewOpen] = useState(false);

  // Form states — Basic / Personal / Career
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | ''>('');
  const [dob, setDob] = useState('');
  const [permanentLocation, setPermanentLocation] = useState('');
  const [spec, setSpec] = useState('');
  const [careerStatus, setCareerStatus] = useState('');
  const [bio, setBio] = useState('');

  // Form states — Contact
  const [phone, setPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [address, setAddress] = useState('');
  const [prefLocs, setPrefLocs] = useState('');
  const [salary, setSalary] = useState('');
  const [prefType, setPrefType] = useState<EmploymentPreference>('Both');

  // Form states — Registration
  const [council, setCouncil] = useState('');
  const [regNo, setRegNo] = useState('');

  // Form states — Qualification
  const [qDegree, setQDegree] = useState('');
  const [qInstitution, setQInstitution] = useState('');
  const [qLocation, setQLocation] = useState('');
  const [qYear, setQYear] = useState('');
  const [qHighest, setQHighest] = useState(false);

  // Form states — Employment / Experience
  const [eRole, setERole] = useState('');
  const [eOrg, setEOrg] = useState('');
  const [eLocation, setELocation] = useState('');
  const [eStart, setEStart] = useState('');
  const [eEnd, setEEnd] = useState('');
  const [eCurrent, setECurrent] = useState(true);
  const [yearsExp, setYearsExp] = useState('');

  // Form states — Skills
  const [draftSkills, setDraftSkills] = useState<string[]>([]);
  const [newSkillText, setNewSkillText] = useState('');

  // Form states — Academic Entry
  const [acadTitle, setAcadTitle] = useState('');
  const [acadSub, setAcadSub] = useState('');
  const [acadYear, setAcadYear] = useState('');
  const [acadDesc, setAcadDesc] = useState('');

  const openBasicModal = () => {
    setFullName(currentDoctor.fullName);
    setGender(currentDoctor.gender || '');
    setDob(currentDoctor.dateOfBirth || '');
    setPermanentLocation(displayPermanentLoc);
    setSpec(currentDoctor.specialization || '');
    setCareerStatus(currentDoctor.careerStatus || 'Exploring PadmaPath');
    setBio(currentDoctor.biography || '');
    setBasicOpen(true);
  };

  const saveBasicModal = async () => {
    const loc = permanentLocation.trim();
    await updateDoctorProfile(currentDoctor.id, {
      fullName: fullName.trim() || currentDoctor.fullName,
      gender,
      dateOfBirth: dob.trim(),
      permanentLocation: loc,
      currentLocation: loc,
      preferredLocations:
        currentDoctor.preferredLocations.length > 0
          ? currentDoctor.preferredLocations
          : loc
          ? [loc.split(',')[0].trim()]
          : [],
      specialization: spec.trim(),
      careerStatus: careerStatus.trim() || 'Exploring PadmaPath',
      biography: bio.trim(),
    });
    setBasicOpen(false);
  };

  const openContactModal = () => {
    setPhone(currentDoctor.phone || '');
    setWhatsappNumber(currentDoctor.whatsappNumber || currentDoctor.phone || '');
    setAddress(currentDoctor.address || '');
    setPermanentLocation(displayPermanentLoc);
    setPrefLocs((currentDoctor.preferredLocations || []).join(', '));
    setSalary(currentDoctor.expectedSalary ? String(currentDoctor.expectedSalary) : '');
    setPrefType(currentDoctor.employmentPreference || 'Both');
    setContactOpen(true);
  };

  const saveContactModal = async () => {
    const loc = permanentLocation.trim();
    await updateDoctorProfile(currentDoctor.id, {
      phone: phone.trim() || currentDoctor.phone,
      whatsappNumber: whatsappNumber.trim(),
      address: address.trim(),
      permanentLocation: loc,
      currentLocation: loc,
      preferredLocations: prefLocs
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
      expectedSalary: Number(salary) || 0,
      employmentPreference: prefType,
    });
    setContactOpen(false);
  };

  const openRegModal = () => {
    setCouncil(currentDoctor.medicalCouncil || MEDICAL_COUNCILS[0]);
    setRegNo(
      currentDoctor.medicalRegistrationNumber === 'PENDING-REG'
        ? ''
        : currentDoctor.medicalRegistrationNumber || ''
    );
    setRegOpen(true);
  };

  const saveRegModal = async () => {
    if (!council.trim() || !regNo.trim()) {
      showToast('Both Medical Council and Registration Number are required');
      return;
    }
    await updateDoctorProfile(currentDoctor.id, {
      medicalCouncil: council.trim(),
      medicalRegistrationNumber: regNo.trim(),
    });
    setRegOpen(false);
  };

  const openQualModal = () => {
    setQDegree('');
    setQInstitution('');
    setQLocation('');
    setQYear('');
    setQHighest(qualificationList.length === 0);
    setQualOpen(true);
  };

  const saveQualification = async () => {
    if (!qDegree.trim() || !qInstitution.trim()) {
      showToast('Degree and Institution are required');
      return;
    }
    const base = currentDoctor.qualificationEntries || qualificationList;
    const cleanedBase = qHighest
      ? base.map((item) => ({ ...item, isHighest: false }))
      : base;
    const nextEntries: QualificationEntry[] = [
      ...cleanedBase,
      {
        id: `qual-${Date.now()}`,
        degree: qDegree.trim(),
        institution: qInstitution.trim(),
        location: qLocation.trim(),
        year: qYear.trim(),
        isHighest: qHighest,
      },
    ];
    await updateDoctorProfile(currentDoctor.id, {
      qualificationEntries: nextEntries,
      qualifications: nextEntries.map((q) => q.degree),
    });
    setQualOpen(false);
  };

  const removeQualification = async (id: string) => {
    const nextEntries = qualificationList.filter((q) => q.id !== id);
    await updateDoctorProfile(currentDoctor.id, {
      qualificationEntries: nextEntries,
      qualifications: nextEntries.map((q) => q.degree),
    });
  };

  const openEmpModal = () => {
    setERole('');
    setEOrg('');
    setELocation('');
    setEStart('');
    setEEnd('');
    setECurrent(true);
    setYearsExp(currentDoctor.yearsOfExperience ? String(currentDoctor.yearsOfExperience) : '');
    setSpec(currentDoctor.specialization || '');
    setEmpOpen(true);
  };

  const saveEmployment = async () => {
    const hasNewEntry = Boolean(eRole.trim() && eOrg.trim());
    const parsedYears = Number(yearsExp);
    if (!hasNewEntry && !(parsedYears > 0)) {
      showToast('Add role & hospital or enter total years of experience');
      return;
    }
    const nextHistory = hasNewEntry
      ? [
          {
            id: `emp-${Date.now()}`,
            roleTitle: eRole.trim(),
            organization: eOrg.trim(),
            location: eLocation.trim(),
            startDate: eStart.trim() || 'Present',
            endDate: eCurrent ? 'Present' : eEnd.trim() || 'Present',
            isCurrent: eCurrent,
          },
          ...employmentList,
        ]
      : employmentList;

    const computedYears =
      parsedYears > 0
        ? parsedYears
        : Math.max(currentDoctor.yearsOfExperience || 0, nextHistory.length > 0 ? 1 : 0);

    await updateDoctorProfile(currentDoctor.id, {
      employmentHistory: nextHistory,
      yearsOfExperience: computedYears,
      specialization: spec.trim() || currentDoctor.specialization,
    });
    setEmpOpen(false);
  };

  const removeEmployment = async (id: string) => {
    const nextHistory = employmentList.filter((e) => e.id !== id);
    await updateDoctorProfile(currentDoctor.id, {
      employmentHistory: nextHistory,
    });
  };

  const openSkillsModal = () => {
    setDraftSkills([...skillList]);
    setNewSkillText('');
    setSkillsOpen(true);
  };

  const toggleDraftSkill = (sk: string) => {
    setDraftSkills((prev) =>
      prev.includes(sk) ? prev.filter((item) => item !== sk) : [...prev, sk]
    );
  };

  const addCustomSkill = () => {
    const clean = newSkillText.trim();
    if (!clean) return;
    if (!draftSkills.includes(clean)) {
      setDraftSkills((prev) => [...prev, clean]);
    }
    setNewSkillText('');
  };

  const saveSkills = async () => {
    await updateDoctorProfile(currentDoctor.id, { skills: draftSkills });
    setSkillsOpen(false);
  };

  const openAcademicModal = (section: AcademicSectionKey) => {
    setAcadTitle('');
    setAcadSub('');
    setAcadYear('');
    setAcadDesc('');
    setAcademicModal({ open: true, section });
  };

  const saveAcademicEntry = async () => {
    if (!acadTitle.trim()) {
      showToast('Title is required');
      return;
    }
    const sec = academicModal.section;
    const existing = (currentDoctor[sec] || []) as AcademicEntry[];
    const nextList: AcademicEntry[] = [
      ...existing,
      {
        id: `acad-${Date.now()}`,
        title: acadTitle.trim(),
        subtitle: acadSub.trim(),
        yearOrPeriod: acadYear.trim(),
        description: acadDesc.trim(),
      },
    ];
    await updateDoctorProfile(currentDoctor.id, { [sec]: nextList });
    setAcademicModal((p) => ({ ...p, open: false }));
  };

  const removeAcademicEntry = async (section: AcademicSectionKey, id: string) => {
    const existing = (currentDoctor[section] || []) as AcademicEntry[];
    await updateDoctorProfile(currentDoctor.id, {
      [section]: existing.filter((item) => item.id !== id),
    });
  };

  const handleRequirementTap = (key: string) => {
    if (key === 'phone') openContactModal();
    else if (key === 'registration') openRegModal();
    else if (key === 'permanentLocation' || key === 'specialization') openBasicModal();
    else if (key === 'qualifications') openQualModal();
    else if (key === 'skills') openSkillsModal();
    else if (key === 'experience') openEmpModal();
    else openBasicModal();
  };

  const academicIcon = (section: AcademicSectionKey) => {
    if (section === 'researchItems') return <Sparkles size={17} color={PadmaColors.primaryTeal} />;
    if (section === 'publications') return <BookOpen size={17} color={PadmaColors.primaryTeal} />;
    if (section === 'presentations') return <FileText size={17} color={PadmaColors.primaryTeal} />;
    if (section === 'achievements') return <Trophy size={17} color={PadmaColors.primaryTeal} />;
    if (section === 'managementExperience') return <Users size={17} color={PadmaColors.primaryTeal} />;
    return <GraduationCap size={17} color={PadmaColors.primaryTeal} />;
  };

  const activeAcademicMeta = ACADEMIC_SECTIONS.find((s) => s.key === academicModal.section);

  return (
    <ResponsiveShell role="doctor">
      <ScreenHeader
        title="Doctor Profile"
        subtitle="Complete your clinical profile to unlock vacancies"
        rightAction={
          <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
            <Pressable onPress={openBasicModal} style={styles.iconActionBtn}>
              <Edit3 size={17} color={PadmaColors.primaryTeal} />
            </Pressable>
            <Pressable onPress={() => router.push('/settings')} style={styles.iconActionBtn}>
              <Settings size={17} color={PadmaColors.primaryTeal} />
            </Pressable>
          </View>
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Deep-Teal Summary Card (Reference Layout in PadmaPath Colors) */}
        <View style={[styles.heroBannerCard, Shadows.card]}>
          <View style={styles.heroTopRow}>
            <Pressable onPress={openBasicModal} style={styles.initialsCircle}>
              <Text style={styles.initialsText}>{initials}</Text>
              <View style={styles.editCircleBadge}>
                <Edit3 size={12} color={PadmaColors.primaryTeal} />
              </View>
            </Pressable>

            <View style={{ flex: 1, gap: 6 }}>
              <Pressable onPress={openBasicModal} style={styles.nameRow}>
                <ShieldCheck size={18} color={PadmaColors.lightGold} />
                <Text numberOfLines={1} style={styles.heroName}>
                  {currentDoctor.fullName}
                </Text>
                <Edit3 size={14} color={PadmaColors.lightGold} />
              </Pressable>

              <View style={styles.heroPillsWrap}>
                <Pressable onPress={openBasicModal} style={styles.heroPill}>
                  <Text style={styles.heroPillText}>
                    {currentDoctor.gender ? `${currentDoctor.gender} ›` : 'Gender ›'}
                  </Text>
                </Pressable>
                <Pressable onPress={openBasicModal} style={styles.heroPill}>
                  <Text style={styles.heroPillText}>
                    {currentDoctor.dateOfBirth ? `${currentDoctor.dateOfBirth} ›` : 'Add DOB ›'}
                  </Text>
                </Pressable>
                <Pressable onPress={openBasicModal} style={styles.heroPill}>
                  <MapPin size={12} color={PadmaColors.lightGold} />
                  <Text numberOfLines={1} style={styles.heroPillText}>
                    {displayPermanentLoc ? `${displayPermanentLoc} ›` : 'Add permanent loc... ›'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Embedded Current Role & Workplace Card */}
          <Pressable onPress={openEmpModal} style={styles.heroInnerCard}>
            <View style={styles.heroInnerMain}>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroRoleTitle}>
                  {primaryEmployment?.roleTitle ||
                    currentDoctor.specialization ||
                    'Add Specialization & Current Role'}
                </Text>
                <Text style={styles.heroOrgText}>
                  {primaryEmployment
                    ? primaryEmployment.organization
                    : currentDoctor.specialization
                    ? `${currentDoctor.yearsOfExperience || 0} yrs experience`
                    : 'Tap to add your current hospital / experience'}
                </Text>
                {primaryEmployment?.location ? (
                  <View style={styles.heroLocRow}>
                    <MapPin size={13} color={PadmaColors.textSecondary} />
                    <Text style={styles.heroLocText}>{primaryEmployment.location}</Text>
                  </View>
                ) : null}
              </View>
              <ChevronRight size={19} color={PadmaColors.textSecondary} />
            </View>

            <Pressable onPress={openBasicModal} style={styles.heroInnerFooter}>
              <View style={styles.statusDot} />
              <Text style={styles.heroStatusText}>
                {currentDoctor.careerStatus || 'Exploring PadmaPath'}
              </Text>
              <ChevronRight size={16} color={PadmaColors.textSecondary} />
            </Pressable>
          </Pressable>
        </View>

        {/* Profile Completion Card */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.compHeaderRow}>
            <Text style={styles.compTitle}>Profile Completion</Text>
            <Text style={styles.compPct}>{gate.percent}%</Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${gate.percent}%` }]} />
          </View>
        </View>

        {/* Essential Requirements Card / Unlocked Banner */}
        {!gate.isVacancyUnlocked ? (
          <View style={[styles.essentialCard, Shadows.soft]}>
            <View style={styles.essentialHeader}>
              <AlertCircle size={18} color="#C93B36" />
              <Text style={styles.essentialTitle}>Essential Requirements</Text>
            </View>
            <Text style={styles.essentialSub}>
              Tap a field to add it and unlock PadmaPath vacancies
            </Text>
            <View style={{ gap: Spacing.sm, marginTop: Spacing.xs }}>
              {gate.missingEssentials.map((item) => (
                <Pressable
                  key={item.key}
                  onPress={() => handleRequirementTap(item.key)}
                  style={styles.essentialRow}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.essentialLink}>{item.label}</Text>
                    <Text style={styles.essentialHint}>{item.hint}</Text>
                  </View>
                  <ChevronRight size={17} color="#C93B36" />
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <View style={[styles.unlockedCard, Shadows.soft]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 }}>
              <CheckCircle2 size={20} color={PadmaColors.success} />
              <View style={{ flex: 1 }}>
                <Text style={styles.unlockedTitle}>Profile Complete • Vacancies Unlocked</Text>
                <Text style={styles.unlockedSub}>
                  Verified hospitals see only alias #{currentDoctor.anonymisedCode}.
                </Text>
              </View>
            </View>
            <Button
              title="Browse"
              onPress={() => router.push('/(doctor)/vacancies')}
              variant="primary"
              size="sm"
            />
          </View>
        )}

        {/* 1. Contact Information */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={styles.sectionIconBadge}>
                <FileText size={16} color={PadmaColors.primaryTeal} />
              </View>
              <Text style={styles.sectionHeading}>Contact Information</Text>
            </View>
            <Pressable onPress={openContactModal} style={styles.editLinkRow}>
              <Edit3 size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.editLinkText}>Edit</Text>
            </Pressable>
          </View>

          <View style={[styles.card, Shadows.soft, { paddingVertical: Spacing.sm }]}>
            <View style={styles.kvLine}>
              <Text style={styles.kvLabel}>Email</Text>
              <Text numberOfLines={1} style={styles.kvValue}>
                {currentDoctor.email}
              </Text>
              <Lock size={14} color={PadmaColors.textMuted} />
            </View>
            <View style={styles.kvLine}>
              <Text style={styles.kvLabel}>Mobile</Text>
              <Text style={styles.kvValue}>{currentDoctor.phone || 'Not specified'}</Text>
              <Lock size={14} color={PadmaColors.textMuted} />
            </View>
            <Pressable onPress={openContactModal} style={styles.kvLine}>
              <Text style={styles.kvLabel}>WhatsApp</Text>
              <Text style={styles.kvValue}>
                {currentDoctor.whatsappNumber || currentDoctor.phone || 'Not specified'}
              </Text>
              <ChevronRight size={15} color={PadmaColors.textMuted} />
            </Pressable>
            <Pressable onPress={openContactModal} style={styles.kvLine}>
              <Text style={styles.kvLabel}>Address</Text>
              <Text style={[styles.kvValue, !currentDoctor.address && styles.mutedValue]}>
                {currentDoctor.address || 'Not specified'}
              </Text>
              <ChevronRight size={15} color={PadmaColors.textMuted} />
            </Pressable>
            <Pressable onPress={openContactModal} style={[styles.kvLine, { borderBottomWidth: 0 }]}>
              <Text style={styles.kvLabel}>Preference</Text>
              <Text style={styles.kvValue}>
                {currentDoctor.employmentPreference}
                {currentDoctor.expectedSalary
                  ? ` • ${formatINR(currentDoctor.expectedSalary)}/mo`
                  : ''}
              </Text>
              <ChevronRight size={15} color={PadmaColors.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* 2. Qualifications */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={styles.sectionIconBadge}>
                <GraduationCap size={16} color={PadmaColors.primaryTeal} />
              </View>
              <Text style={styles.sectionHeading}>Qualifications</Text>
            </View>
            <Pressable onPress={openQualModal} style={styles.editLinkRow}>
              <Plus size={15} color={PadmaColors.primaryTeal} />
              <Text style={styles.editLinkText}>Add</Text>
            </Pressable>
          </View>

          <View style={[styles.card, Shadows.soft]}>
            {qualificationList.length === 0 ? (
              <Pressable onPress={openQualModal} style={styles.emptySectionBox}>
                <Text style={styles.emptySectionText}>
                  No qualifications added yet — tap to add MBBS / MD / DM
                </Text>
              </Pressable>
            ) : (
              <View style={{ gap: Spacing.md }}>
                {qualificationList.map((item) => (
                  <View key={item.id} style={styles.entryRow}>
                    <GraduationCap size={18} color={PadmaColors.primaryTeal} style={{ marginTop: 2 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryTitle}>
                        {item.degree}
                        {item.isHighest ? ' • Highest' : ''}
                      </Text>
                      <Text style={styles.entrySub}>
                        {[item.institution, item.location, item.year].filter(Boolean).join(', ')}
                      </Text>
                    </View>
                    <Pressable onPress={() => removeQualification(item.id)} hitSlop={8}>
                      <Trash2 size={15} color={PadmaColors.textMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* 3. Registration Information */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={styles.sectionIconBadge}>
                <ShieldCheck size={16} color={PadmaColors.primaryTeal} />
              </View>
              <Text style={styles.sectionHeading}>Registration Information</Text>
            </View>
            <Pressable onPress={openRegModal} style={styles.editLinkRow}>
              <Edit3 size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.editLinkText}>Edit</Text>
            </Pressable>
          </View>

          <View style={[styles.card, Shadows.soft, { paddingVertical: Spacing.sm }]}>
            <View style={styles.kvLine}>
              <Text style={styles.kvLabel}>Council</Text>
              <Text style={styles.kvValue}>
                {currentDoctor.medicalCouncil || 'Not specified'}
              </Text>
            </View>
            <View style={[styles.kvLine, { borderBottomWidth: 0 }]}>
              <Text style={styles.kvLabel}>Reg. Number</Text>
              <Text style={styles.kvValue}>
                {currentDoctor.medicalRegistrationNumber &&
                currentDoctor.medicalRegistrationNumber !== 'PENDING-REG'
                  ? currentDoctor.medicalRegistrationNumber
                  : 'Not specified'}
              </Text>
            </View>
          </View>
        </View>

        {/* 4. Employment History / Experience */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={styles.sectionIconBadge}>
                <Briefcase size={16} color={PadmaColors.primaryTeal} />
              </View>
              <Text style={styles.sectionHeading}>Employment History</Text>
            </View>
            <Pressable onPress={openEmpModal} style={styles.editLinkRow}>
              <Plus size={15} color={PadmaColors.primaryTeal} />
              <Text style={styles.editLinkText}>Add</Text>
            </Pressable>
          </View>

          <View style={[styles.card, Shadows.soft]}>
            <View style={styles.expSummaryRow}>
              <Stethoscope size={15} color={PadmaColors.primaryTeal} />
              <Text style={styles.expSummaryText}>
                {currentDoctor.specialization || 'Specialization not set'} •{' '}
                {currentDoctor.yearsOfExperience || 0} yrs total experience
              </Text>
            </View>

            {employmentList.length === 0 ? (
              <Pressable onPress={openEmpModal} style={styles.emptySectionBox}>
                <Text style={styles.emptySectionText}>
                  No employment history added — tap to add roles
                </Text>
              </Pressable>
            ) : (
              <View style={{ gap: Spacing.md, marginTop: Spacing.sm }}>
                {employmentList.map((emp) => (
                  <View key={emp.id} style={styles.entryRow}>
                    <Briefcase size={17} color={PadmaColors.primaryTeal} style={{ marginTop: 2 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.entryTitle}>{emp.roleTitle}</Text>
                      <Text style={styles.entrySub}>
                        {[emp.organization, emp.location].filter(Boolean).join(', ')}
                        {emp.startDate ? ` | ${emp.startDate} - ${emp.endDate || 'Present'}` : ''}
                      </Text>
                    </View>
                    <Pressable onPress={() => removeEmployment(emp.id)} hitSlop={8}>
                      <Trash2 size={15} color={PadmaColors.textMuted} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* 5. Skills */}
        <View style={styles.sectionWrapper}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <View style={styles.sectionIconBadge}>
                <Sparkles size={16} color={PadmaColors.primaryTeal} />
              </View>
              <Text style={styles.sectionHeading}>Skills</Text>
            </View>
            <Pressable onPress={openSkillsModal} style={styles.editLinkRow}>
              <Edit3 size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.editLinkText}>Edit</Text>
            </Pressable>
          </View>

          <View style={[styles.card, Shadows.soft]}>
            {skillList.length === 0 ? (
              <Pressable onPress={openSkillsModal} style={styles.emptySectionBox}>
                <Text style={styles.emptySectionText}>
                  No clinical skills added — tap to add procedures & skills
                </Text>
              </Pressable>
            ) : (
              <View style={styles.skillsWrap}>
                {skillList.map((sk) => (
                  <View key={sk} style={styles.skillChip}>
                    <Text style={styles.skillChipText}>{sk}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* 6–11. Research, Publications, Presentations, Achievements, Management, Teaching */}
        {ACADEMIC_SECTIONS.map((sec) => {
          const items = (currentDoctor[sec.key] || []) as AcademicEntry[];
          return (
            <View key={sec.key} style={styles.sectionWrapper}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionTitleGroup}>
                  <View style={styles.sectionIconBadge}>{academicIcon(sec.key)}</View>
                  <Text style={styles.sectionHeading}>{sec.title}</Text>
                </View>
                <Pressable onPress={() => openAcademicModal(sec.key)} style={styles.editLinkRow}>
                  <Plus size={15} color={PadmaColors.primaryTeal} />
                  <Text style={styles.editLinkText}>Add</Text>
                </Pressable>
              </View>

              <View style={[styles.card, Shadows.soft]}>
                {items.length === 0 ? (
                  <Pressable
                    onPress={() => openAcademicModal(sec.key)}
                    style={styles.emptySectionBox}
                  >
                    <Text style={styles.emptySectionText}>{sec.emptyLabel}</Text>
                  </Pressable>
                ) : (
                  <View style={{ gap: Spacing.md }}>
                    {items.map((item) => (
                      <View key={item.id} style={styles.entryRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.entryTitle}>{item.title}</Text>
                          {item.subtitle || item.yearOrPeriod ? (
                            <Text style={styles.entrySub}>
                              {[item.subtitle, item.yearOrPeriod].filter(Boolean).join(' • ')}
                            </Text>
                          ) : null}
                          {item.description ? (
                            <Text style={styles.entryDesc}>{item.description}</Text>
                          ) : null}
                        </View>
                        <Pressable
                          onPress={() => removeAcademicEntry(sec.key, item.id)}
                          hitSlop={8}
                        >
                          <Trash2 size={15} color={PadmaColors.textMuted} />
                        </Pressable>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          );
        })}

        {/* Download / View CV CTA (matching reference screenshot) */}
        <Button
          title="Download / View CV"
          onPress={() => setCvPreviewOpen(true)}
          variant="primary"
          size="lg"
          fullWidth
          icon={<Download size={18} color={PadmaColors.white} />}
        />

        {/* Optional Document Uploads (CV & Certificates) */}
        <View style={[styles.card, Shadows.soft]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardTitle}>Optional CV & Certificates</Text>
            <Pressable
              onPress={() =>
                addDoctorDocument(currentDoctor.id, {
                  id: `cv-${Date.now()}`,
                  name: `${currentDoctor.fullName.replace(/\s+/g, '_')}_CV.pdf`,
                  type: 'CV',
                  sizeLabel: '1.2 MB',
                  uploadedAt: new Date().toISOString().slice(0, 10),
                  verified: true,
                })
              }
              style={styles.uploadBtn}
            >
              <Upload size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.uploadText}>Attach CV</Text>
            </Pressable>
          </View>

          {currentDoctor.cvDocument ? (
            <View style={styles.docRow}>
              <FileText size={17} color={PadmaColors.primaryTeal} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.docName}>
                  {currentDoctor.cvDocument.name}
                </Text>
                <Text style={styles.docMeta}>
                  {currentDoctor.cvDocument.sizeLabel} • {currentDoctor.cvDocument.uploadedAt}
                </Text>
              </View>
              <CheckCircle2 size={16} color={PadmaColors.success} />
            </View>
          ) : null}

          <View style={[styles.sectionHeaderRow, { marginTop: Spacing.sm }]}>
            <Text style={styles.subHeading}>Certificates</Text>
            <Pressable
              onPress={() =>
                addDoctorDocument(currentDoctor.id, {
                  id: `cert-${Date.now()}`,
                  name: `Medical_Council_Certificate_${currentDoctor.certificates.length + 1}.pdf`,
                  type: 'Certificate',
                  sizeLabel: '820 KB',
                  uploadedAt: new Date().toISOString().slice(0, 10),
                  verified: false,
                })
              }
              style={styles.uploadBtn}
            >
              <Plus size={14} color={PadmaColors.primaryTeal} />
              <Text style={styles.uploadText}>Add Certificate</Text>
            </Pressable>
          </View>

          {currentDoctor.certificates.map((cert) => (
            <View key={cert.id} style={styles.docRow}>
              <Award size={17} color={PadmaColors.gold} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.docName}>
                  {cert.name}
                </Text>
                <Text style={styles.docMeta}>
                  {cert.sizeLabel} • {cert.verified ? 'Verified' : 'Uploaded'}
                </Text>
              </View>
              <Pressable onPress={() => removeDoctorCertificate(currentDoctor.id, cert.id)}>
                <Trash2 size={15} color={PadmaColors.textMuted} />
              </Pressable>
            </View>
          ))}
        </View>

        {/* Doctor-Controlled Contact Disclosure Requests */}
        {myDisclosures.length > 0 ? (
          <View style={[styles.card, Shadows.soft]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <Lock size={16} color={PadmaColors.primaryTeal} />
              <Text style={styles.cardTitle}>Contact Disclosure Requests</Text>
            </View>
            <Text style={styles.privacyHint}>
              Your personal email & phone stay private unless you explicitly approve sharing below:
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
                  {req.status === 'Pending' ? (
                    <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
                      <Button
                        title="Approve"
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

        <Button
          title="Account Settings, Privacy & Sign Out"
          onPress={() => router.push('/settings')}
          variant="outline"
          icon={<Settings size={16} color={PadmaColors.primaryTeal} />}
          fullWidth
        />
      </ScrollView>

      {/* Modal 1: Basic Personal & Location */}
      <Modal visible={basicOpen} transparent animationType="slide" onRequestClose={() => setBasicOpen(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Personal & Clinical Overview</Text>
              <Pressable onPress={() => setBasicOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Full Name" value={fullName} onChangeText={setFullName} />
              <Text style={styles.fieldLabel}>Gender</Text>
              <View style={styles.pillsRow}>
                {(['Male', 'Female', 'Other'] as const).map((g) => (
                  <Pressable
                    key={g}
                    onPress={() => setGender(g)}
                    style={[styles.choicePill, gender === g && styles.choicePillActive]}
                  >
                    <Text style={[styles.choicePillText, gender === g && styles.choicePillTextActive]}>
                      {g}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <InputField
                label="Date of Birth"
                value={dob}
                onChangeText={setDob}
                placeholder="DD-MM-YYYY (e.g. 01-01-1990)"
              />
              <InputField
                label="Permanent Location (Required to View Vacancies)"
                value={permanentLocation}
                onChangeText={setPermanentLocation}
                placeholder="e.g. Kollam, Kerala"
              />
              <Text style={styles.fieldLabel}>Primary Specialization (Required)</Text>
              <View style={styles.pillsRow}>
                {specializations.map((sp) => (
                  <Pressable
                    key={sp}
                    onPress={() => setSpec(sp)}
                    style={[styles.choicePill, spec === sp && styles.choicePillActive]}
                  >
                    <Text style={[styles.choicePillText, spec === sp && styles.choicePillTextActive]}>
                      {sp}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <InputField
                label="Or Custom Specialization"
                value={spec}
                onChangeText={setSpec}
                placeholder="e.g. Critical Care Medicine"
              />
              <Text style={styles.fieldLabel}>Career Status</Text>
              <View style={styles.pillsRow}>
                {CAREER_STATUS_OPTIONS.map((st) => (
                  <Pressable
                    key={st}
                    onPress={() => setCareerStatus(st)}
                    style={[styles.choicePill, careerStatus === st && styles.choicePillActive]}
                  >
                    <Text style={[styles.choicePillText, careerStatus === st && styles.choicePillTextActive]}>
                      {st}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <InputField label="Short Bio (Optional)" value={bio} onChangeText={setBio} multiline />
            </ScrollView>
            <Button title="Save Overview" onPress={saveBasicModal} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 2: Contact Information */}
      <Modal visible={contactOpen} transparent animationType="slide" onRequestClose={() => setContactOpen(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Contact & Preferences</Text>
              <Pressable onPress={() => setContactOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Mobile Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              <InputField label="WhatsApp Number" value={whatsappNumber} onChangeText={setWhatsappNumber} keyboardType="phone-pad" />
              <InputField label="Permanent Location" value={permanentLocation} onChangeText={setPermanentLocation} placeholder="City, State" />
              <InputField label="Address" value={address} onChangeText={setAddress} placeholder="Street, District, PIN" multiline />
              <InputField label="Preferred Work Locations (comma separated)" value={prefLocs} onChangeText={setPrefLocs} placeholder="Bengaluru, Kochi, Hyderabad" />
              <InputField label="Expected Monthly Salary (₹)" value={salary} onChangeText={setSalary} keyboardType="numeric" placeholder="e.g. 150000" />
              <Text style={styles.fieldLabel}>Employment Preference</Text>
              <View style={styles.pillsRow}>
                {(['Permanent', 'Locum', 'Both'] as EmploymentPreference[]).map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => setPrefType(p)}
                    style={[styles.choicePill, prefType === p && styles.choicePillActive]}
                  >
                    <Text style={[styles.choicePillText, prefType === p && styles.choicePillTextActive]}>
                      {p}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
            <Button title="Save Contact Info" onPress={saveContactModal} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 3: Registration Information */}
      <Modal visible={regOpen} transparent animationType="slide" onRequestClose={() => setRegOpen(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Registration Information</Text>
              <Pressable onPress={() => setRegOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.fieldLabel}>Medical Council</Text>
              <View style={styles.pillsRow}>
                {MEDICAL_COUNCILS.map((c) => (
                  <Pressable
                    key={c}
                    onPress={() => setCouncil(c)}
                    style={[styles.choicePill, council === c && styles.choicePillActive]}
                  >
                    <Text style={[styles.choicePillText, council === c && styles.choicePillTextActive]}>
                      {c.split('(')[0].trim()}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <InputField label="Selected / Custom Council Name" value={council} onChangeText={setCouncil} />
              <InputField label="Registration Number" value={regNo} onChangeText={setRegNo} placeholder="e.g. 12345" />
            </ScrollView>
            <Button title="Save Registration Info" onPress={saveRegModal} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 4: Add Qualification */}
      <Modal visible={qualOpen} transparent animationType="slide" onRequestClose={() => setQualOpen(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Qualification</Text>
              <Pressable onPress={() => setQualOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Degree / Specialization" value={qDegree} onChangeText={setQDegree} placeholder="e.g. MBBS, MD General Medicine, Critical Care" />
              <InputField label="College / Institute Name" value={qInstitution} onChangeText={setQInstitution} placeholder="e.g. St Johns Medical College" />
              <InputField label="City / Place" value={qLocation} onChangeText={setQLocation} placeholder="e.g. Bangalore" />
              <InputField label="Year of Completion" value={qYear} onChangeText={setQYear} keyboardType="numeric" placeholder="e.g. 2025" />
              <Pressable onPress={() => setQHighest((v) => !v)} style={styles.toggleRow}>
                <View style={[styles.checkBox, qHighest && styles.checkBoxActive]}>
                  {qHighest ? <CheckCircle2 size={15} color={PadmaColors.white} /> : null}
                </View>
                <Text style={styles.toggleLabel}>Mark as Highest Qualification</Text>
              </Pressable>
            </ScrollView>
            <Button title="Save Qualification" onPress={saveQualification} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 5: Add Employment History & Experience */}
      <Modal visible={empOpen} transparent animationType="slide" onRequestClose={() => setEmpOpen(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Experience & Employment History</Text>
              <Pressable onPress={() => setEmpOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Total Years of Clinical Experience" value={yearsExp} onChangeText={setYearsExp} keyboardType="numeric" placeholder="e.g. 5" />
              <InputField label="Department / Specialization" value={spec} onChangeText={setSpec} placeholder="e.g. Critical Care / Cardiology" />
              <InputField label="Role / Designation" value={eRole} onChangeText={setERole} placeholder="e.g. Associate Consultant" />
              <InputField label="Hospital / Institution" value={eOrg} onChangeText={setEOrg} placeholder="e.g. City Medical Center" />
              <InputField label="Location" value={eLocation} onChangeText={setELocation} placeholder="e.g. District / City" />
              <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                <View style={{ flex: 1 }}>
                  <InputField label="Start (Month Year)" value={eStart} onChangeText={setEStart} placeholder="e.g. May 2025" />
                </View>
                {!eCurrent ? (
                  <View style={{ flex: 1 }}>
                    <InputField label="End (Month Year)" value={eEnd} onChangeText={setEEnd} placeholder="e.g. Dec 2026" />
                  </View>
                ) : null}
              </View>
              <Pressable onPress={() => setECurrent((v) => !v)} style={styles.toggleRow}>
                <View style={[styles.checkBox, eCurrent && styles.checkBoxActive]}>
                  {eCurrent ? <CheckCircle2 size={15} color={PadmaColors.white} /> : null}
                </View>
                <Text style={styles.toggleLabel}>Currently working here (Present)</Text>
              </Pressable>
            </ScrollView>
            <Button title="Save Experience" onPress={saveEmployment} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 6: Edit Clinical Skills */}
      <Modal visible={skillsOpen} transparent animationType="slide" onRequestClose={() => setSkillsOpen(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Clinical Skills</Text>
              <Pressable onPress={() => setSkillsOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: Spacing.sm, alignItems: 'flex-end' }}>
                <View style={{ flex: 1 }}>
                  <InputField
                    label="Add Custom Procedure / Skill"
                    value={newSkillText}
                    onChangeText={setNewSkillText}
                    placeholder="e.g. Central line"
                  />
                </View>
                <Button
                  title="Add"
                  onPress={addCustomSkill}
                  variant="outline"
                  size="md"
                  style={{ marginBottom: Spacing.base }}
                />
              </View>
              <Text style={styles.fieldLabel}>Suggested Clinical Skills (Tap to Toggle)</Text>
              <View style={styles.pillsRow}>
                {Array.from(new Set([...SUGGESTED_SKILLS, ...draftSkills])).map((sk) => {
                  const selected = draftSkills.includes(sk);
                  return (
                    <Pressable
                      key={sk}
                      onPress={() => toggleDraftSkill(sk)}
                      style={[styles.choicePill, selected && styles.choicePillActive]}
                    >
                      <Text style={[styles.choicePillText, selected && styles.choicePillTextActive]}>
                        {selected ? `✓ ${sk}` : `+ ${sk}`}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
            <Button title={`Save Skills (${draftSkills.length})`} onPress={saveSkills} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 7: Academic / Research / Achievements / Management / Teaching */}
      <Modal
        visible={academicModal.open}
        transparent
        animationType="slide"
        onRequestClose={() => setAcademicModal((p) => ({ ...p, open: false }))}
      >
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add {activeAcademicMeta?.title}</Text>
              <Pressable onPress={() => setAcademicModal((p) => ({ ...p, open: false }))}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Title" value={acadTitle} onChangeText={setAcadTitle} placeholder={`Enter ${activeAcademicMeta?.title} title`} />
              <InputField
                label="Institution / Journal / Organization"
                value={acadSub}
                onChangeText={setAcadSub}
                placeholder={activeAcademicMeta?.subtitlePlaceholder}
              />
              <InputField
                label="Year / Duration"
                value={acadYear}
                onChangeText={setAcadYear}
                placeholder={activeAcademicMeta?.periodPlaceholder}
              />
              <InputField label="Summary / Details (Optional)" value={acadDesc} onChangeText={setAcadDesc} multiline />
            </ScrollView>
            <Button title="Save Entry" onPress={saveAcademicEntry} size="lg" fullWidth />
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal 8: Generated CV Summary Preview */}
      <Modal visible={cvPreviewOpen} transparent animationType="fade" onRequestClose={() => setCvPreviewOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalSheet, Shadows.elevated]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>PadmaPath Clinical CV Preview</Text>
              <Pressable onPress={() => setCvPreviewOpen(false)}>
                <X size={20} color={PadmaColors.textSecondary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.md }}>
              <View style={styles.cvHeaderBox}>
                <Text style={styles.cvName}>{currentDoctor.fullName}</Text>
                <Text style={styles.cvSub}>
                  {currentDoctor.specialization || 'Doctor'} • {displayPermanentLoc || 'India'}
                </Text>
                <Text style={styles.cvMeta}>
                  {currentDoctor.medicalCouncil || 'Medical Council'} • Reg. No:{' '}
                  {currentDoctor.medicalRegistrationNumber}
                </Text>
              </View>
              <View>
                <Text style={styles.cvSectionLabel}>QUALIFICATIONS</Text>
                {qualificationList.length === 0 ? (
                  <Text style={styles.cvBody}>None added</Text>
                ) : (
                  qualificationList.map((q) => (
                    <Text key={q.id} style={styles.cvBody}>
                      • {q.degree} — {[q.institution, q.year].filter(Boolean).join(', ')}
                    </Text>
                  ))
                )}
              </View>
              <View>
                <Text style={styles.cvSectionLabel}>EXPERIENCE ({currentDoctor.yearsOfExperience || 0} YEARS)</Text>
                {employmentList.length === 0 ? (
                  <Text style={styles.cvBody}>None added</Text>
                ) : (
                  employmentList.map((e) => (
                    <Text key={e.id} style={styles.cvBody}>
                      • {e.roleTitle}, {e.organization} ({e.startDate} - {e.endDate})
                    </Text>
                  ))
                )}
              </View>
              <View>
                <Text style={styles.cvSectionLabel}>CLINICAL SKILLS</Text>
                <Text style={styles.cvBody}>
                  {skillList.length > 0 ? skillList.join(' • ') : 'None added'}
                </Text>
              </View>
            </ScrollView>
            <Button
              title="Close CV Preview"
              onPress={() => {
                setCvPreviewOpen(false);
                showToast('CV summary ready for PDF export in Stage 2');
              }}
              size="lg"
              fullWidth
            />
          </View>
        </View>
      </Modal>
    </ResponsiveShell>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: Spacing.base,
    paddingBottom: Spacing.xxl,
    gap: Spacing.base,
  },
  iconActionBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealSurface,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBannerCard: {
    backgroundColor: PadmaColors.primaryTeal,
    borderRadius: Radius.xxl,
    padding: Spacing.base,
    gap: Spacing.base,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  initialsCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    borderColor: PadmaColors.lightGold,
    backgroundColor: PadmaColors.deepTeal,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  initialsText: {
    fontSize: 26,
    fontWeight: '800',
    color: PadmaColors.white,
  },
  editCircleBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: PadmaColors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroName: {
    ...Typography.h2,
    color: PadmaColors.white,
    flexShrink: 1,
  },
  heroPillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(233,214,157,0.3)',
  },
  heroPillText: {
    ...Typography.micro,
    color: PadmaColors.white,
    fontWeight: '600',
  },
  heroInnerCard: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  heroInnerMain: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  heroRoleTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  heroOrgText: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  heroLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  heroLocText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
  },
  heroInnerFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: PadmaColors.tealSurface,
    borderTopWidth: 1,
    borderTopColor: PadmaColors.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: PadmaColors.primaryTeal,
  },
  heroStatusText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
    flex: 1,
  },
  card: {
    backgroundColor: PadmaColors.white,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.border,
    padding: Spacing.base,
  },
  compHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  compTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
  },
  compPct: {
    ...Typography.h3,
    color: PadmaColors.primaryTeal,
  },
  track: {
    height: 9,
    backgroundColor: PadmaColors.surfaceAlt,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: PadmaColors.primaryTeal,
    borderRadius: Radius.pill,
  },
  essentialCard: {
    backgroundColor: '#FEF4F3',
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: '#F3C7C5',
    borderLeftWidth: 4,
    borderLeftColor: '#C93B36',
    padding: Spacing.base,
  },
  essentialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  essentialTitle: {
    ...Typography.h3,
    color: '#C93B36',
  },
  essentialSub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
    marginBottom: Spacing.sm,
  },
  essentialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(201,59,54,0.12)',
  },
  essentialLink: {
    ...Typography.bodySemiBold,
    color: '#B43C38',
    textDecorationLine: 'underline',
  },
  essentialHint: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  unlockedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.successBg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: PadmaColors.successBorder,
    padding: Spacing.md,
  },
  unlockedTitle: {
    ...Typography.caption,
    color: PadmaColors.success,
    fontWeight: '700',
  },
  unlockedSub: {
    ...Typography.micro,
    color: PadmaColors.textSecondary,
  },
  sectionWrapper: {
    gap: Spacing.sm,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionIconBadge: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
    backgroundColor: PadmaColors.tealTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeading: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  editLinkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  editLinkText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  kvLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: PadmaColors.border,
  },
  kvLabel: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    width: 96,
  },
  kvValue: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    flex: 1,
  },
  mutedValue: {
    color: PadmaColors.textMuted,
    fontWeight: '400',
  },
  emptySectionBox: {
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  emptySectionText: {
    ...Typography.body,
    color: PadmaColors.textMuted,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  entryTitle: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
  },
  entrySub: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 2,
  },
  entryDesc: {
    ...Typography.micro,
    color: PadmaColors.textMuted,
    marginTop: 4,
  },
  expSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: PadmaColors.border,
  },
  expSummaryText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  skillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  skillChip: {
    backgroundColor: PadmaColors.tealTint,
    borderWidth: 1,
    borderColor: PadmaColors.borderStrong,
    borderRadius: Radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  skillChipText: {
    ...Typography.caption,
    color: PadmaColors.primaryTeal,
    fontWeight: '600',
  },
  cardTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  subHeading: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    fontWeight: '700',
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: PadmaColors.tealTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  uploadText: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    fontWeight: '700',
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: PadmaColors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.sm,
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
  privacyHint: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginBottom: Spacing.sm,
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
    flex: 1,
  },
  discPurpose: {
    ...Typography.small,
    color: PadmaColors.textPrimary,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5,47,48,0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: PadmaColors.white,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    padding: Spacing.lg,
    maxHeight: '88%',
    gap: Spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    ...Typography.h3,
    color: PadmaColors.textPrimary,
  },
  fieldLabel: {
    ...Typography.caption,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
    marginBottom: 6,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.base,
  },
  choicePill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: PadmaColors.surfaceAlt,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  choicePillActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  choicePillText: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    fontWeight: '600',
  },
  choicePillTextActive: {
    color: PadmaColors.white,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: PadmaColors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxActive: {
    backgroundColor: PadmaColors.primaryTeal,
    borderColor: PadmaColors.primaryTeal,
  },
  toggleLabel: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
  },
  cvHeaderBox: {
    backgroundColor: PadmaColors.tealSurface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: PadmaColors.border,
  },
  cvName: {
    ...Typography.h2,
    color: PadmaColors.primaryTeal,
  },
  cvSub: {
    ...Typography.bodySemiBold,
    color: PadmaColors.textPrimary,
    marginTop: 2,
  },
  cvMeta: {
    ...Typography.small,
    color: PadmaColors.textSecondary,
    marginTop: 4,
  },
  cvSectionLabel: {
    ...Typography.micro,
    color: PadmaColors.primaryTeal,
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  cvBody: {
    ...Typography.body,
    color: PadmaColors.textPrimary,
    marginBottom: 3,
  },
});
