import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { INITIAL_COMMISSION_CONFIG } from '@/mock-data/finance';
import { LOCATION_LIST, SPECIALIZATION_LIST } from '@/mock-data/vacancies';
import {
  apiRequest,
  getApiToken,
  getStoredUser,
  setApiToken,
  setStoredUser,
} from '@/services/api';
import { getDoctorProfileGate } from '@/utils/formatters';
import {
  Application,
  AuditLog,
  CallRecord,
  Commission,
  CommissionConfig,
  ConsentRecord,
  ContactDisclosureConsent,
  Conversation,
  Doctor,
  DoctorAccountStatus,
  DocumentAsset,
  Hospital,
  Message,
  Notification,
  Payment,
  PaymentStatus,
  Recruitment,
  SubAdmin,
  User,
  UserRole,
  Vacancy,
  VacancyFilters,
  VacancyStatus,
  VerificationStatus,
} from '@/types';
import { formatHospitalAnonymisedLabel } from '@/utils/hospitalMasking';

export const DEFAULT_FILTERS: VacancyFilters = {
  query: '',
  specialization: 'All',
  location: 'All',
  employmentType: 'All',
  minSalary: 0,
};

export interface ActiveCallSession {
  conversationId: string;
  participantLabel: string;
  direction: 'Incoming' | 'Outgoing';
  roleContext: 'doctor' | 'hospital';
}

interface BootstrapResponse {
  currentUser?: User | null;
  doctors: Doctor[];
  currentDoctor?: Doctor | null;
  hospitals: Hospital[];
  currentHospital?: Hospital | null;
  vacancies: Vacancy[];
  applications: Application[];
  conversations: Conversation[];
  messages: Message[];
  callHistory: CallRecord[];
  disclosureConsents: ContactDisclosureConsent[];
  recruitments: Recruitment[];
  commissions: Commission[];
  payments: Payment[];
  notifications: Notification[];
  consentRecords: ConsentRecord[];
  auditLogs: AuditLog[];
  savedVacancyIds: string[];
  specializations: string[];
  locations: string[];
  commissionConfig: CommissionConfig;
}

interface PadmaPathContextValue {
  currentUser: User | null;
  currentRole: UserRole | null;
  isAuthLoading: boolean;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; role?: UserRole; error?: string }>;
  loginAdminDemo: () => Promise<{ ok: boolean; error?: string }>;
  registerAccount: (params: {
    role: 'doctor' | 'hospital';
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    orgName?: string;
    hospitalType?: string;
    city?: string;
    stateVal?: string;
    specialization?: string;
    medicalCouncil?: string;
    medicalRegistrationNumber?: string;
    referralCode?: string;
    consents: {
      termsAccepted: boolean;
      privacyAccepted: boolean;
      roleDisclosureAccepted: boolean;
      marketingAccepted: boolean;
    };
  }) => Promise<{ ok: boolean; error?: string }>;
  refreshWorkspace: () => Promise<void>;
  logout: () => void;
  requestAccountDeletion: () => Promise<void>;

  toast: string | null;
  showToast: (message: string) => void;
  clearToast: () => void;

  doctors: Doctor[];
  currentDoctor: Doctor;
  updateDoctorProfile: (doctorId: string, updates: Partial<Doctor>) => Promise<void>;
  addDoctorDocument: (doctorId: string, doc: DocumentAsset) => Promise<void>;
  removeDoctorCertificate: (doctorId: string, certId: string) => Promise<void>;
  setDoctorAccountStatus: (doctorId: string, status: DoctorAccountStatus) => Promise<void>;

  hospitals: Hospital[];
  currentHospital: Hospital;
  updateHospitalProfile: (hospitalId: string, updates: Partial<Hospital>) => Promise<void>;
  setHospitalVerificationStatus: (hospitalId: string, status: VerificationStatus) => Promise<void>;

  vacancies: Vacancy[];
  filters: VacancyFilters;
  setFilters: React.Dispatch<React.SetStateAction<VacancyFilters>>;
  resetFilters: () => void;
  savedVacancyIds: string[];
  toggleSaveVacancy: (vacancyId: string) => Promise<void>;
  createVacancy: (
    input: Omit<
      Vacancy,
      'id' | 'hospitalId' | 'hospitalName' | 'hospitalAnonymisedLabel' | 'hospitalVerified' | 'createdAt'
    >
  ) => Promise<Vacancy | null>;
  updateVacancy: (vacancyId: string, updates: Partial<Vacancy>) => Promise<void>;
  setVacancyStatus: (vacancyId: string, status: VacancyStatus) => Promise<void>;

  applications: Application[];
  applyToVacancy: (vacancyId: string, coverNote: string) => Promise<Application | null>;
  rejectQueuedApplicant: (applicationId: string, reason: string) => Promise<void>;
  holdQueuedApplicant: (applicationId: string, reason: string) => Promise<void>;
  approveApplicant: (applicationId: string) => Promise<void>;
  startDiscussionForApplicant: (applicationId: string) => Promise<Conversation | null>;
  recordOfferAndSelect: (
    applicationId: string,
    offeredSalary: number,
    joiningDate: string,
    notes: string
  ) => Promise<void>;
  doctorRespondToOffer: (applicationId: string, accept: boolean) => Promise<void>;
  markCandidateJoined: (applicationId: string) => Promise<void>;
  submitRecruitmentConfirmation: (
    applicationId: string,
    finalAgreedSalary: number
  ) => Promise<void>;

  conversations: Conversation[];
  messages: Message[];
  callHistory: CallRecord[];
  activeCall: ActiveCallSession | null;
  sendMessage: (
    conversationId: string,
    body: string,
    attachment?: Message['attachment']
  ) => Promise<void>;
  startAudioCall: (conversationId: string, direction?: 'Outgoing' | 'Incoming') => void;
  endAudioCall: (durationLabel: string) => Promise<void>;

  disclosureConsents: ContactDisclosureConsent[];
  respondToDisclosureConsent: (consentId: string, approve: boolean) => Promise<void>;
  requestDisclosureConsent: (
    doctorId: string,
    purpose: string,
    fields: ('phone' | 'email')[]
  ) => Promise<void>;

  recruitments: Recruitment[];
  commissions: Commission[];
  payments: Payment[];
  commissionConfig: CommissionConfig;
  updateCommissionConfig: (updates: Partial<CommissionConfig>) => Promise<void>;
  adminVerifyRecruitment: (recruitmentId: string, note: string) => Promise<void>;
  adminUpdatePaymentStatus: (paymentId: string, status: PaymentStatus) => Promise<void>;

  notifications: Notification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  consentRecords: ConsentRecord[];
  auditLogs: AuditLog[];
  subAdmins: SubAdmin[];
  specializations: string[];
  locations: string[];
  addSpecialization: (name: string) => Promise<void>;
  addLocation: (name: string) => Promise<void>;
}

const PadmaPathContext = createContext<PadmaPathContextValue | null>(null);

const FALLBACK_DOCTOR: Doctor = {
  id: '',
  userId: '',
  anonymisedCode: 'PP-DOC-0000',
  fullName: 'Doctor Account',
  email: '',
  phone: '',
  medicalRegistrationNumber: '',
  specialization: 'General Medicine',
  qualifications: [],
  yearsOfExperience: 0,
  currentLocation: '',
  preferredLocations: [],
  expectedSalary: 0,
  employmentPreference: 'Both',
  biography: '',
  cvDocument: null,
  certificates: [],
  accountStatus: 'Pending',
  joinedAt: '',
};

const FALLBACK_HOSPITAL: Hospital = {
  id: '',
  userId: '',
  anonymisedCode: 'PP-HOS-000',
  name: 'Hospital Account',
  shortCode: 'HP',
  address: '',
  city: '',
  state: '',
  hospitalType: 'Multispeciality Hospital',
  contactPerson: '',
  officialEmail: '',
  officialPhone: '',
  verificationStatus: 'Pending',
  registrationDocuments: [],
  createdAt: '',
};

export function PadmaPathProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getStoredUser());
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(() => Boolean(getApiToken()));
  const [toast, setToast] = useState<string | null>(null);

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [activeDoctorRecord, setActiveDoctorRecord] = useState<Doctor | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [activeHospitalRecord, setActiveHospitalRecord] = useState<Hospital | null>(null);

  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [filters, setFilters] = useState<VacancyFilters>(DEFAULT_FILTERS);
  const [savedVacancyIds, setSavedVacancyIds] = useState<string[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [callHistory, setCallHistory] = useState<CallRecord[]>([]);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);

  const [disclosureConsents, setDisclosureConsents] = useState<ContactDisclosureConsent[]>([]);
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [commissionConfig, setCommissionConfig] = useState<CommissionConfig>(
    INITIAL_COMMISSION_CONFIG
  );

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [subAdmins] = useState<SubAdmin[]>([]);
  const [specializations, setSpecializations] = useState<string[]>(SPECIALIZATION_LIST);
  const [locations, setLocations] = useState<string[]>(LOCATION_LIST);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const applyBootstrapData = useCallback((data: BootstrapResponse) => {
    if (data.currentUser) {
      setCurrentUser(data.currentUser);
      setStoredUser(data.currentUser);
    }
    setDoctors(data.doctors || []);
    if (data.currentDoctor !== undefined) setActiveDoctorRecord(data.currentDoctor);
    setHospitals(data.hospitals || []);
    if (data.currentHospital !== undefined) setActiveHospitalRecord(data.currentHospital);
    setVacancies(data.vacancies || []);
    setApplications(data.applications || []);
    setConversations(data.conversations || []);
    setMessages(data.messages || []);
    setCallHistory(data.callHistory || []);
    setDisclosureConsents(data.disclosureConsents || []);
    setRecruitments(data.recruitments || []);
    setCommissions(data.commissions || []);
    setPayments(data.payments || []);
    setNotifications(data.notifications || []);
    setConsentRecords(data.consentRecords || []);
    setAuditLogs(data.auditLogs || []);
    setSavedVacancyIds(data.savedVacancyIds || []);
    if (data.specializations?.length) setSpecializations(data.specializations);
    if (data.locations?.length) setLocations(data.locations);
    if (data.commissionConfig) setCommissionConfig(data.commissionConfig);
  }, []);

  const refreshWorkspace = useCallback(async () => {
    try {
      const data = await apiRequest<BootstrapResponse>('/bootstrap');
      applyBootstrapData(data);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401 || status === 403) {
        setApiToken(null);
        setStoredUser(null);
        setCurrentUser(null);
      }
      console.error('Bootstrap refresh failed:', err);
    }
  }, [applyBootstrapData]);

  useEffect(() => {
    let active = true;
    const token = getApiToken();
    if (!token) {
      setIsAuthLoading(false);
      return;
    }
    refreshWorkspace().finally(() => {
      if (active) setIsAuthLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refreshWorkspace]);

  const currentDoctor = useMemo(
    () =>
      activeDoctorRecord ??
      doctors.find((d) => d.userId === currentUser?.id) ??
      doctors[0] ??
      FALLBACK_DOCTOR,
    [activeDoctorRecord, doctors, currentUser]
  );

  const currentHospital = useMemo(
    () =>
      activeHospitalRecord ??
      hospitals.find((h) => h.userId === currentUser?.id) ??
      hospitals[0] ??
      FALLBACK_HOSPITAL,
    [activeHospitalRecord, hospitals, currentUser]
  );

  const loginWithCredentials = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await apiRequest<{
          token: string;
          user: User;
          doctor: Doctor | null;
          hospital: Hospital | null;
        }>('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        setApiToken(res.token);
        setStoredUser(res.user);
        setCurrentUser(res.user);
        setActiveDoctorRecord(res.doctor);
        setActiveHospitalRecord(res.hospital);
        await refreshWorkspace();
        showToast(`Signed in as ${res.user.displayName}`);
        return { ok: true, role: res.user.role };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Login failed.',
        };
      }
    },
    [refreshWorkspace, showToast]
  );

  const loginAdminDemo = useCallback(async () => {
    const res = await loginWithCredentials('admin@padmapath.demo', 'Admin@123');
    return { ok: res.ok, error: res.error };
  }, [loginWithCredentials]);

  const registerAccount = useCallback(
    async (params: {
      role: 'doctor' | 'hospital';
      fullName: string;
      email: string;
      phone?: string;
      password: string;
      orgName?: string;
      hospitalType?: string;
      city?: string;
      stateVal?: string;
      specialization?: string;
      medicalCouncil?: string;
      medicalRegistrationNumber?: string;
      referralCode?: string;
      consents: {
        termsAccepted: boolean;
        privacyAccepted: boolean;
        roleDisclosureAccepted: boolean;
        marketingAccepted: boolean;
      };
    }) => {
      try {
        const res = await apiRequest<{
          token: string;
          user: User;
          doctor: Doctor | null;
          hospital: Hospital | null;
        }>('/auth/register', {
          method: 'POST',
          body: params,
        });
        setApiToken(res.token);
        setStoredUser(res.user);
        setCurrentUser(res.user);
        setActiveDoctorRecord(res.doctor);
        setActiveHospitalRecord(res.hospital);
        await refreshWorkspace();
        showToast('Account created and saved to MongoDB Atlas');
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Registration failed.',
        };
      }
    },
    [refreshWorkspace, showToast]
  );

  const logout = useCallback(() => {
    setApiToken(null);
    setStoredUser(null);
    setActiveCall(null);
    setCurrentUser(null);
    setActiveDoctorRecord(null);
    setActiveHospitalRecord(null);
    setDoctors([]);
    setHospitals([]);
    setVacancies([]);
    setSavedVacancyIds([]);
    setApplications([]);
    setConversations([]);
    setMessages([]);
    setCallHistory([]);
    setDisclosureConsents([]);
    setRecruitments([]);
    setCommissions([]);
    setPayments([]);
    setNotifications([]);
    setConsentRecords([]);
    setAuditLogs([]);
  }, []);

  const requestAccountDeletion = useCallback(async () => {
    try {
      await apiRequest('/auth/account', { method: 'DELETE' });
    } catch {
      // proceed with local sign-out
    }
    logout();
    showToast('Account deleted from backend');
  }, [logout, showToast]);

  const updateDoctorProfile = useCallback(
    async (_doctorId: string, updates: Partial<Doctor>) => {
      try {
        const res = await apiRequest<{ doctor: Doctor }>('/doctor/profile', {
          method: 'PATCH',
          body: updates,
        });
        setActiveDoctorRecord(res.doctor);
        setDoctors((prev) => prev.map((d) => (d.id === res.doctor.id ? res.doctor : d)));
        if (getDoctorProfileGate(res.doctor).isVacancyUnlocked && vacancies.length === 0) {
          await refreshWorkspace();
        }
        showToast('Doctor profile saved');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to save profile');
      }
    },
    [refreshWorkspace, showToast, vacancies.length]
  );

  const addDoctorDocument = useCallback(
    async (_doctorId: string, doc: DocumentAsset) => {
      try {
        const res = await apiRequest<{ doctor: Doctor }>('/doctor/documents', {
          method: 'POST',
          body: doc,
        });
        setActiveDoctorRecord(res.doctor);
        showToast(`${doc.name} saved`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Upload failed');
      }
    },
    [showToast]
  );

  const removeDoctorCertificate = useCallback(
    async (_doctorId: string, certId: string) => {
      try {
        const res = await apiRequest<{ doctor: Doctor }>(`/doctor/documents/${certId}`, {
          method: 'DELETE',
        });
        setActiveDoctorRecord(res.doctor);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Remove failed');
      }
    },
    [showToast]
  );

  const setDoctorAccountStatus = useCallback(
    async (doctorId: string, status: DoctorAccountStatus) => {
      try {
        await apiRequest(`/admin/doctors/${doctorId}/status`, {
          method: 'PATCH',
          body: { status },
        });
        await refreshWorkspace();
        showToast(`Doctor marked ${status}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Status update failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const updateHospitalProfile = useCallback(
    async (_hospitalId: string, updates: Partial<Hospital>) => {
      try {
        const res = await apiRequest<{ hospital: Hospital }>('/hospital/profile', {
          method: 'PATCH',
          body: updates,
        });
        setActiveHospitalRecord(res.hospital);
        setHospitals((prev) => prev.map((h) => (h.id === res.hospital.id ? res.hospital : h)));
        showToast('Hospital profile saved');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Save failed');
      }
    },
    [showToast]
  );

  const setHospitalVerificationStatus = useCallback(
    async (hospitalId: string, status: VerificationStatus) => {
      try {
        await apiRequest(`/admin/hospitals/${hospitalId}/status`, {
          method: 'PATCH',
          body: { status },
        });
        await refreshWorkspace();
        showToast(`Hospital marked ${status}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Verification update failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const toggleSaveVacancy = useCallback(
    async (vacancyId: string) => {
      try {
        const res = await apiRequest<{ savedVacancyIds: string[] }>(
          `/vacancies/${vacancyId}/toggle-save`,
          { method: 'POST' }
        );
        setSavedVacancyIds(res.savedVacancyIds);
        showToast(
          res.savedVacancyIds.includes(vacancyId) ? 'Saved vacancy' : 'Removed from saved'
        );
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Save toggle failed');
      }
    },
    [showToast]
  );

  const createVacancy = useCallback(
    async (
      input: Omit<
        Vacancy,
        'id' | 'hospitalId' | 'hospitalName' | 'hospitalAnonymisedLabel' | 'hospitalVerified' | 'createdAt'
      >
    ) => {
      try {
        const res = await apiRequest<{ vacancy: Vacancy }>('/vacancies', {
          method: 'POST',
          body: input,
        });
        await refreshWorkspace();
        showToast('Vacancy published to MongoDB');
        return res.vacancy;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to create vacancy');
        return null;
      }
    },
    [refreshWorkspace, showToast]
  );

  const updateVacancy = useCallback(
    async (vacancyId: string, updates: Partial<Vacancy>) => {
      try {
        await apiRequest(`/vacancies/${vacancyId}`, { method: 'PATCH', body: updates });
        await refreshWorkspace();
        showToast('Vacancy updated');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Update failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const setVacancyStatus = useCallback(
    async (vacancyId: string, status: VacancyStatus) => {
      try {
        await apiRequest(`/vacancies/${vacancyId}/status`, {
          method: 'PATCH',
          body: { status },
        });
        await refreshWorkspace();
        showToast(`Vacancy ${status.toLowerCase()}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Status update failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const applyToVacancy = useCallback(
    async (vacancyId: string, coverNote: string) => {
      try {
        const res = await apiRequest<{ application: Application }>(
          `/vacancies/${vacancyId}/apply`,
          { method: 'POST', body: { coverNote } }
        );
        await refreshWorkspace();
        showToast('Anonymised application submitted');
        return res.application;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Application failed');
        return null;
      }
    },
    [refreshWorkspace, showToast]
  );

  const rejectQueuedApplicant = useCallback(
    async (applicationId: string, reason: string) => {
      try {
        await apiRequest(`/applications/${applicationId}/queue-decision`, {
          method: 'POST',
          body: { decision: 'reject', reason },
        });
        await refreshWorkspace();
        showToast('Applicant rejected; next candidate unlocked');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Action failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const holdQueuedApplicant = useCallback(
    async (applicationId: string, reason: string) => {
      try {
        await apiRequest(`/applications/${applicationId}/queue-decision`, {
          method: 'POST',
          body: { decision: 'hold', reason },
        });
        await refreshWorkspace();
        showToast('Applicant placed on Hold');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Action failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const approveApplicant = useCallback(
    async (applicationId: string) => {
      try {
        await apiRequest(`/applications/${applicationId}/queue-decision`, {
          method: 'POST',
          body: { decision: 'approve' },
        });
        await refreshWorkspace();
        showToast('Applicant approved & shortlisted');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Action failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const startDiscussionForApplicant = useCallback(
    async (applicationId: string) => {
      try {
        const res = await apiRequest<{ conversation: Conversation }>(
          `/applications/${applicationId}/start-discussion`,
          { method: 'POST' }
        );
        await refreshWorkspace();
        showToast('Discussion request sent');
        return res.conversation;
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to start discussion');
        return null;
      }
    },
    [refreshWorkspace, showToast]
  );

  const recordOfferAndSelect = useCallback(
    async (
      applicationId: string,
      offeredSalary: number,
      joiningDate: string,
      notes: string
    ) => {
      try {
        await apiRequest(`/applications/${applicationId}/offer`, {
          method: 'POST',
          body: { offeredSalary, joiningDate, notes },
        });
        await refreshWorkspace();
        showToast('Offer recorded & candidate Selected');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Offer save failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const doctorRespondToOffer = useCallback(
    async (applicationId: string, accept: boolean) => {
      try {
        await apiRequest(`/applications/${applicationId}/respond-offer`, {
          method: 'POST',
          body: { accept },
        });
        await refreshWorkspace();
        showToast(accept ? 'Offer accepted!' : 'Offer declined');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Response failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const markCandidateJoined = useCallback(
    async (applicationId: string) => {
      try {
        await apiRequest(`/applications/${applicationId}/joined`, { method: 'POST' });
        await refreshWorkspace();
        showToast('Candidate marked Joined');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Update failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const submitRecruitmentConfirmation = useCallback(
    async (applicationId: string, finalAgreedSalary: number) => {
      try {
        await apiRequest(`/applications/${applicationId}/confirm-recruitment`, {
          method: 'POST',
          body: { finalAgreedSalary },
        });
        await refreshWorkspace();
        showToast('Recruitment submitted for Admin verification');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Submission failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const sendMessage = useCallback(
    async (conversationId: string, body: string, attachment?: Message['attachment']) => {
      if (!body.trim() && !attachment) return;
      try {
        await apiRequest(`/conversations/${conversationId}/messages`, {
          method: 'POST',
          body: { body, attachment },
        });
        await refreshWorkspace();
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Message send failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const startAudioCall = useCallback(
    (conversationId: string, direction: 'Outgoing' | 'Incoming' = 'Outgoing') => {
      const conv = conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      const role = currentUser?.role === 'hospital' ? 'hospital' : 'doctor';
      const hosp = hospitals.find((h) => h.id === conv.hospitalId);
      const participantLabel =
        role === 'doctor'
          ? hosp
            ? formatHospitalAnonymisedLabel(hosp)
            : conv.hospitalDisplayName
          : conv.doctorDisplayLabel;
      setActiveCall({
        conversationId,
        participantLabel,
        direction,
        roleContext: role,
      });
    },
    [conversations, currentUser?.role, hospitals]
  );

  const endAudioCall = useCallback(
    async (durationLabel: string) => {
      if (!activeCall) return;
      const snapshot = activeCall;
      setActiveCall(null);
      try {
        await apiRequest('/calls', {
          method: 'POST',
          body: {
            conversationId: snapshot.conversationId,
            participantLabel: snapshot.participantLabel,
            roleContext: snapshot.roleContext,
            direction: snapshot.direction,
            durationLabel,
          },
        });
        await refreshWorkspace();
      } catch {
        // ignore log errors
      }
      showToast(`Audio call ended (${durationLabel})`);
    },
    [activeCall, refreshWorkspace, showToast]
  );

  const respondToDisclosureConsent = useCallback(
    async (consentId: string, approve: boolean) => {
      try {
        await apiRequest(`/disclosures/${consentId}`, {
          method: 'PATCH',
          body: { approve },
        });
        await refreshWorkspace();
        showToast(approve ? 'Explicit disclosure approved' : 'Contact disclosure declined');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to respond');
      }
    },
    [refreshWorkspace, showToast]
  );

  const requestDisclosureConsent = useCallback(
    async (doctorId: string, purpose: string, fields: ('phone' | 'email')[]) => {
      try {
        await apiRequest('/disclosures', {
          method: 'POST',
          body: { doctorId, purpose, sharedFields: fields },
        });
        await refreshWorkspace();
        showToast('Explicit consent request sent to doctor');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Request failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const updateCommissionConfig = useCallback(
    async (updates: Partial<CommissionConfig>) => {
      try {
        await apiRequest('/admin/settings', {
          method: 'PATCH',
          body: { commissionConfig: updates },
        });
        await refreshWorkspace();
        showToast('Commission settings saved');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Settings save failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const adminVerifyRecruitment = useCallback(
    async (recruitmentId: string, note: string) => {
      try {
        await apiRequest(`/admin/recruitments/${recruitmentId}/verify`, {
          method: 'POST',
          body: { note },
        });
        await refreshWorkspace();
        showToast('Recruitment confirmed via business contact');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Verification failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const adminUpdatePaymentStatus = useCallback(
    async (paymentId: string, status: PaymentStatus) => {
      try {
        await apiRequest(`/admin/payments/${paymentId}/status`, {
          method: 'PATCH',
          body: { status },
        });
        await refreshWorkspace();
        showToast(`Payment status set to ${status}`);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Payment update failed');
      }
    },
    [refreshWorkspace, showToast]
  );

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationRead = useCallback(async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }).catch(() => {});
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await apiRequest('/notifications/read-all', { method: 'PATCH' }).catch(() => {});
  }, []);

  const addSpecialization = useCallback(
    async (name: string) => {
      const clean = name.trim();
      if (!clean || specializations.includes(clean)) return;
      const next = [...specializations, clean];
      setSpecializations(next);
      await apiRequest('/admin/settings', {
        method: 'PATCH',
        body: { specializations: next },
      }).catch(() => {});
      showToast(`Added specialization: ${clean}`);
    },
    [showToast, specializations]
  );

  const addLocation = useCallback(
    async (name: string) => {
      const clean = name.trim();
      if (!clean || locations.includes(clean)) return;
      const next = [...locations, clean];
      setLocations(next);
      await apiRequest('/admin/settings', {
        method: 'PATCH',
        body: { locations: next },
      }).catch(() => {});
      showToast(`Added location: ${clean}`);
    },
    [locations, showToast]
  );

  const value = useMemo<PadmaPathContextValue>(
    () => ({
      currentUser,
      currentRole: currentUser?.role ?? null,
      isAuthLoading,
      loginWithCredentials,
      loginAdminDemo,
      registerAccount,
      refreshWorkspace,
      logout,
      requestAccountDeletion,
      toast,
      showToast,
      clearToast,
      doctors,
      currentDoctor,
      updateDoctorProfile,
      addDoctorDocument,
      removeDoctorCertificate,
      setDoctorAccountStatus,
      hospitals,
      currentHospital,
      updateHospitalProfile,
      setHospitalVerificationStatus,
      vacancies,
      filters,
      setFilters,
      resetFilters,
      savedVacancyIds,
      toggleSaveVacancy,
      createVacancy,
      updateVacancy,
      setVacancyStatus,
      applications,
      applyToVacancy,
      rejectQueuedApplicant,
      holdQueuedApplicant,
      approveApplicant,
      startDiscussionForApplicant,
      recordOfferAndSelect,
      doctorRespondToOffer,
      markCandidateJoined,
      submitRecruitmentConfirmation,
      conversations,
      messages,
      callHistory,
      activeCall,
      sendMessage,
      startAudioCall,
      endAudioCall,
      disclosureConsents,
      respondToDisclosureConsent,
      requestDisclosureConsent,
      recruitments,
      commissions,
      payments,
      commissionConfig,
      updateCommissionConfig,
      adminVerifyRecruitment,
      adminUpdatePaymentStatus,
      notifications,
      unreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      consentRecords,
      auditLogs,
      subAdmins,
      specializations,
      locations,
      addSpecialization,
      addLocation,
    }),
    [
      currentUser,
      isAuthLoading,
      loginWithCredentials,
      loginAdminDemo,
      registerAccount,
      refreshWorkspace,
      logout,
      requestAccountDeletion,
      toast,
      showToast,
      clearToast,
      doctors,
      currentDoctor,
      updateDoctorProfile,
      addDoctorDocument,
      removeDoctorCertificate,
      setDoctorAccountStatus,
      hospitals,
      currentHospital,
      updateHospitalProfile,
      setHospitalVerificationStatus,
      vacancies,
      filters,
      savedVacancyIds,
      toggleSaveVacancy,
      createVacancy,
      updateVacancy,
      setVacancyStatus,
      applications,
      applyToVacancy,
      rejectQueuedApplicant,
      holdQueuedApplicant,
      approveApplicant,
      startDiscussionForApplicant,
      recordOfferAndSelect,
      doctorRespondToOffer,
      markCandidateJoined,
      submitRecruitmentConfirmation,
      conversations,
      messages,
      callHistory,
      activeCall,
      sendMessage,
      startAudioCall,
      endAudioCall,
      disclosureConsents,
      respondToDisclosureConsent,
      requestDisclosureConsent,
      recruitments,
      commissions,
      payments,
      commissionConfig,
      updateCommissionConfig,
      adminVerifyRecruitment,
      adminUpdatePaymentStatus,
      notifications,
      unreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      consentRecords,
      auditLogs,
      subAdmins,
      specializations,
      locations,
      addSpecialization,
      addLocation,
      resetFilters,
    ]
  );

  return <PadmaPathContext.Provider value={value}>{children}</PadmaPathContext.Provider>;
}

export function usePadmaPath() {
  const ctx = useContext(PadmaPathContext);
  if (!ctx) throw new Error('usePadmaPath must be used within PadmaPathProvider');
  return ctx;
}
