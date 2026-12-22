import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

import { INITIAL_APPLICATIONS } from '@/mock-data/applications';
import {
  INITIAL_CALL_HISTORY,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
} from '@/mock-data/communication';
import {
  calculateCommissionAmount,
  INITIAL_AUDIT_LOGS,
  INITIAL_COMMISSION_CONFIG,
  INITIAL_COMMISSIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_RECRUITMENTS,
} from '@/mock-data/finance';
import {
  INITIAL_DISCLOSURE_CONSENTS,
  INITIAL_DOCTORS,
  INITIAL_HOSPITALS,
  INITIAL_SUB_ADMINS,
  INITIAL_USERS,
} from '@/mock-data/users';
import {
  INITIAL_VACANCIES,
  LOCATION_LIST,
  SPECIALIZATION_LIST,
} from '@/mock-data/vacancies';
import {
  MockAuthService,
  MockConsentRepository,
  MockPaymentAdapter,
} from '@/services/repository';
import {
  Application,
  ApplicationStatus,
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
import {
  formatHospitalAnonymisedLabel,
  getHospitalPresentation,
} from '@/utils/hospitalMasking';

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

interface PadmaPathContextValue {
  currentUser: User | null;
  currentRole: UserRole | null;
  loginWithCredentials: (email: string, password: string) => Promise<{ ok: boolean; role?: UserRole; error?: string }>;
  loginDemoRole: (role: UserRole) => void;
  registerAccount: (params: {
    role: 'doctor' | 'hospital';
    fullName: string;
    email: string;
    orgName?: string;
    hospitalType?: string;
    city?: string;
    stateVal?: string;
    referralCode?: string;
    consents: {
      termsAccepted: boolean;
      privacyAccepted: boolean;
      roleDisclosureAccepted: boolean;
      marketingAccepted: boolean;
    };
  }) => void;
  logout: () => void;
  requestAccountDeletion: () => void;

  toast: string | null;
  showToast: (message: string) => void;
  clearToast: () => void;

  doctors: Doctor[];
  currentDoctor: Doctor;
  updateDoctorProfile: (doctorId: string, updates: Partial<Doctor>) => void;
  addDoctorDocument: (doctorId: string, doc: DocumentAsset) => void;
  removeDoctorCertificate: (doctorId: string, certId: string) => void;
  setDoctorAccountStatus: (doctorId: string, status: DoctorAccountStatus) => void;

  hospitals: Hospital[];
  currentHospital: Hospital;
  updateHospitalProfile: (hospitalId: string, updates: Partial<Hospital>) => void;
  setHospitalVerificationStatus: (hospitalId: string, status: VerificationStatus) => void;

  vacancies: Vacancy[];
  filters: VacancyFilters;
  setFilters: React.Dispatch<React.SetStateAction<VacancyFilters>>;
  resetFilters: () => void;
  savedVacancyIds: string[];
  toggleSaveVacancy: (vacancyId: string) => void;
  createVacancy: (input: Omit<Vacancy, 'id' | 'hospitalId' | 'hospitalName' | 'hospitalAnonymisedLabel' | 'hospitalVerified' | 'createdAt'>) => Vacancy;
  updateVacancy: (vacancyId: string, updates: Partial<Vacancy>) => void;
  setVacancyStatus: (vacancyId: string, status: VacancyStatus) => void;

  applications: Application[];
  applyToVacancy: (vacancyId: string, coverNote: string) => Application;
  rejectQueuedApplicant: (applicationId: string, reason: string) => void;
  holdQueuedApplicant: (applicationId: string, reason: string) => void;
  approveApplicant: (applicationId: string) => void;
  startDiscussionForApplicant: (applicationId: string) => Conversation;
  recordOfferAndSelect: (applicationId: string, offeredSalary: number, joiningDate: string, notes: string) => void;
  doctorRespondToOffer: (applicationId: string, accept: boolean) => void;
  markCandidateJoined: (applicationId: string) => void;
  submitRecruitmentConfirmation: (applicationId: string, finalAgreedSalary: number) => void;

  conversations: Conversation[];
  messages: Message[];
  callHistory: CallRecord[];
  activeCall: ActiveCallSession | null;
  sendMessage: (conversationId: string, body: string, attachment?: Message['attachment']) => void;
  startAudioCall: (conversationId: string, direction?: 'Outgoing' | 'Incoming') => void;
  endAudioCall: (durationLabel: string) => void;

  disclosureConsents: ContactDisclosureConsent[];
  respondToDisclosureConsent: (consentId: string, approve: boolean) => void;
  requestDisclosureConsent: (doctorId: string, purpose: string, fields: ('phone' | 'email')[]) => void;

  recruitments: Recruitment[];
  commissions: Commission[];
  payments: Payment[];
  commissionConfig: CommissionConfig;
  updateCommissionConfig: (updates: Partial<CommissionConfig>) => void;
  adminVerifyRecruitment: (recruitmentId: string, note: string) => void;
  adminUpdatePaymentStatus: (paymentId: string, status: PaymentStatus) => void;

  notifications: Notification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  consentRecords: ConsentRecord[];
  auditLogs: AuditLog[];
  subAdmins: SubAdmin[];
  specializations: string[];
  locations: string[];
  addSpecialization: (name: string) => void;
  addLocation: (name: string) => void;
}

const PadmaPathContext = createContext<PadmaPathContextValue | null>(null);

export function PadmaPathProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [doctors, setDoctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [vacancies, setVacancies] = useState<Vacancy[]>(INITIAL_VACANCIES);
  const [filters, setFilters] = useState<VacancyFilters>(DEFAULT_FILTERS);
  const [savedVacancyIds, setSavedVacancyIds] = useState<string[]>(['vac-1', 'vac-4']);
  const [applications, setApplications] = useState<Application[]>(INITIAL_APPLICATIONS);

  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [callHistory, setCallHistory] = useState<CallRecord[]>(INITIAL_CALL_HISTORY);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);

  const [disclosureConsents, setDisclosureConsents] = useState<ContactDisclosureConsent[]>(
    INITIAL_DISCLOSURE_CONSENTS
  );

  const [recruitments, setRecruitments] = useState<Recruitment[]>(INITIAL_RECRUITMENTS);
  const [commissions, setCommissions] = useState<Commission[]>(INITIAL_COMMISSIONS);
  const [payments, setPayments] = useState<Payment[]>(INITIAL_PAYMENTS);
  const [commissionConfig, setCommissionConfig] = useState<CommissionConfig>(
    INITIAL_COMMISSION_CONFIG
  );

  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);
  const [consentRecords, setConsentRecords] = useState<ConsentRecord[]>([
    MockConsentRepository.buildConsentRecord({
      userId: 'user-doc-demo',
      role: 'doctor',
      policyName: 'Doctor Terms, Privacy & Data Sharing Disclosure',
      policyVersion: 'v1.0-draft-IN',
      accepted: true,
      consentPurpose: 'Demo Doctor registration disclosure',
    }),
    MockConsentRepository.buildConsentRecord({
      userId: 'user-hosp-demo',
      role: 'hospital',
      policyName: 'Hospital Terms, Non-Circumvention & Commission Policy',
      policyVersion: 'v1.0-draft-IN',
      accepted: true,
      consentPurpose: 'Demo Hospital registration disclosure',
    }),
  ]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [subAdmins] = useState<SubAdmin[]>(INITIAL_SUB_ADMINS);
  const [specializations, setSpecializations] = useState<string[]>(SPECIALIZATION_LIST);
  const [locations, setLocations] = useState<string[]>(LOCATION_LIST);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => {
      setToast((curr) => (curr === message ? null : curr));
    }, 3200);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const appendAudit = useCallback(
    (
      action: string,
      entityType: AuditLog['entityType'],
      entityId: string,
      summary: string
    ) => {
      const log: AuditLog = {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actorRole: currentUser?.role ?? 'System',
        actorEmail: currentUser?.email ?? 'system@padmapath.demo',
        action,
        entityType,
        entityId,
        summary,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setAuditLogs((prev) => [log, ...prev]);
    },
    [currentUser]
  );

  const pushNotification = useCallback(
    (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
      setNotifications((prev) => [
        {
          ...notif,
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: 'Just now',
          read: false,
        },
        ...prev,
      ]);
    },
    []
  );

  const currentDoctor = useMemo(
    () =>
      doctors.find((d) => d.userId === currentUser?.id) ??
      doctors.find((d) => d.id === 'doc-demo') ??
      doctors[0],
    [doctors, currentUser]
  );

  const currentHospital = useMemo(
    () =>
      hospitals.find((h) => h.userId === currentUser?.id) ??
      hospitals.find((h) => h.id === 'hosp-demo') ??
      hospitals[0],
    [hospitals, currentUser]
  );

  const loginWithCredentials = useCallback(
    async (email: string, password: string) => {
      const result = await MockAuthService.authenticateMock(email, password);
      if (!result) {
        return {
          ok: false,
          error: 'Invalid demo credentials. Use one of the three Stage 1 demo accounts below.',
        };
      }
      const existing = users.find((u) => u.email.toLowerCase() === result.user.email.toLowerCase());
      setCurrentUser(existing ?? result.user);
      showToast(`Signed in as ${result.user.displayName}`);
      return { ok: true, role: result.role };
    },
    [users, showToast]
  );

  const loginDemoRole = useCallback(
    (role: UserRole) => {
      const target = users.find((u) => u.role === role);
      if (target) {
        setCurrentUser(target);
        showToast(`Entered ${role.toUpperCase()} demo workspace`);
      }
    },
    [users, showToast]
  );

  const registerAccount = useCallback(
    ({
      role,
      fullName,
      email,
      orgName,
      hospitalType,
      city,
      stateVal,
      referralCode,
      consents,
    }: {
      role: 'doctor' | 'hospital';
      fullName: string;
      email: string;
      orgName?: string;
      hospitalType?: string;
      city?: string;
      stateVal?: string;
      referralCode?: string;
      consents: {
        termsAccepted: boolean;
        privacyAccepted: boolean;
        roleDisclosureAccepted: boolean;
        marketingAccepted: boolean;
      };
    }) => {
      const now = new Date().toISOString().slice(0, 10);
      const userId = `user-${Date.now()}`;
      const matchedSubAdmin = referralCode
        ? subAdmins.find((s) => s.referralCode.toUpperCase() === referralCode.trim().toUpperCase())
        : undefined;

      const newUser: User = {
        id: userId,
        email: email.trim(),
        role,
        displayName: role === 'doctor' ? fullName.trim() : orgName?.trim() || fullName.trim(),
        status: 'Active',
        assignedSubAdminId: matchedSubAdmin?.id,
        createdAt: now,
      };
      setUsers((prev) => [newUser, ...prev]);

      const nextConsents: ConsentRecord[] = [
        MockConsentRepository.buildConsentRecord({
          userId,
          role,
          policyName: 'Terms & Conditions',
          policyVersion: 'v1.0-draft-IN',
          accepted: consents.termsAccepted,
          consentPurpose: 'Mandatory platform registration acceptance',
        }),
        MockConsentRepository.buildConsentRecord({
          userId,
          role,
          policyName: 'Privacy Policy',
          policyVersion: 'v1.0-draft-IN',
          accepted: consents.privacyAccepted,
          consentPurpose: 'Mandatory data processing acknowledgement',
        }),
        MockConsentRepository.buildConsentRecord({
          userId,
          role,
          policyName:
            role === 'doctor'
              ? 'Doctor Data Sharing Disclosure'
              : 'Hospital Terms, Non-Circumvention & Commission Policy',
          policyVersion: 'v1.0-draft-IN',
          accepted: consents.roleDisclosureAccepted,
          consentPurpose: 'Mandatory role-specific privacy & recruitment rules',
        }),
        MockConsentRepository.buildConsentRecord({
          userId,
          role,
          policyName: 'Optional Marketing Communications',
          policyVersion: 'v1.0-draft-IN',
          accepted: consents.marketingAccepted,
          consentPurpose: 'Optional career & platform updates',
        }),
      ];
      setConsentRecords((prev) => [...nextConsents, ...prev]);

      if (role === 'doctor') {
        const newDoc: Doctor = {
          id: `doc-${Date.now()}`,
          userId,
          anonymisedCode: `PP-DOC-${Math.floor(1000 + Math.random() * 8999)}`,
          fullName: fullName.trim(),
          email: email.trim(),
          phone: '+91 90000 00000',
          medicalRegistrationNumber: 'PENDING-REG',
          specialization: 'General Medicine',
          qualifications: ['MBBS'],
          yearsOfExperience: 2,
          currentLocation: city?.trim() || 'Bengaluru, Karnataka',
          preferredLocations: [city?.trim() || 'Bengaluru'],
          expectedSalary: 110000,
          employmentPreference: 'Both',
          biography: 'Registered via Stage 1 prototype onboarding.',
          cvDocument: null,
          certificates: [],
          accountStatus: 'Pending',
          joinedAt: now,
        };
        setDoctors((prev) => [newDoc, ...prev]);
      } else {
        const newHosp: Hospital = {
          id: `hosp-${Date.now()}`,
          userId,
          anonymisedCode: `PP-HOS-${Math.floor(100 + Math.random() * 899)}`,
          name: orgName?.trim() || `${fullName.trim()} Medical Center`,
          shortCode: (orgName?.trim() || 'PM').slice(0, 2).toUpperCase(),
          address: 'Address pending verification',
          city: city?.trim() || 'Bengaluru',
          state: stateVal?.trim() || 'Karnataka',
          hospitalType: hospitalType?.trim() || 'Multispeciality Hospital',
          contactPerson: fullName.trim(),
          officialEmail: email.trim(),
          officialPhone: '+91 80 0000 0000',
          verificationStatus: 'Pending',
          registrationDocuments: [],
          referralCodeUsed: referralCode?.trim() || undefined,
          assignedSubAdminId: matchedSubAdmin?.id,
          createdAt: now,
        };
        setHospitals((prev) => [newHosp, ...prev]);
      }

      setCurrentUser(newUser);
      appendAudit(
        'CONSENT_AND_REGISTRATION',
        'Consent',
        userId,
        `Mock account registered for ${role} with explicit consent logs recorded.`
      );
      showToast('Account & consent preferences recorded');
    },
    [appendAudit, showToast, subAdmins]
  );

  const logout = useCallback(() => {
    setActiveCall(null);
    setCurrentUser(null);
  }, []);

  const requestAccountDeletion = useCallback(() => {
    if (!currentUser) return;
    appendAudit(
      'ACCOUNT_DELETION_REQUESTED',
      currentUser.role === 'doctor' ? 'Doctor' : 'Hospital',
      currentUser.id,
      `User ${currentUser.email} initiated Stage 1 self-service account deletion request.`
    );
    setActiveCall(null);
    setCurrentUser(null);
    showToast('Account deletion request recorded (Stage 1 simulation)');
  }, [appendAudit, currentUser, showToast]);

  const updateDoctorProfile = useCallback(
    (doctorId: string, updates: Partial<Doctor>) => {
      setDoctors((prev) => prev.map((d) => (d.id === doctorId ? { ...d, ...updates } : d)));
      showToast('Doctor profile updated');
    },
    [showToast]
  );

  const addDoctorDocument = useCallback(
    (doctorId: string, doc: DocumentAsset) => {
      setDoctors((prev) =>
        prev.map((d) => {
          if (d.id !== doctorId) return d;
          if (doc.type === 'CV') return { ...d, cvDocument: doc };
          return { ...d, certificates: [doc, ...d.certificates] };
        })
      );
      showToast(`${doc.name} uploaded`);
    },
    [showToast]
  );

  const removeDoctorCertificate = useCallback((doctorId: string, certId: string) => {
    setDoctors((prev) =>
      prev.map((d) =>
        d.id === doctorId
          ? { ...d, certificates: d.certificates.filter((c) => c.id !== certId) }
          : d
      )
    );
  }, []);

  const setDoctorAccountStatus = useCallback(
    (doctorId: string, status: DoctorAccountStatus) => {
      setDoctors((prev) =>
        prev.map((d) => (d.id === doctorId ? { ...d, accountStatus: status } : d))
      );
      appendAudit('DOCTOR_STATUS_UPDATED', 'Doctor', doctorId, `Doctor status set to ${status}`);
      showToast(`Doctor marked ${status}`);
    },
    [appendAudit, showToast]
  );

  const updateHospitalProfile = useCallback(
    (hospitalId: string, updates: Partial<Hospital>) => {
      setHospitals((prev) =>
        prev.map((h) => (h.id === hospitalId ? { ...h, ...updates } : h))
      );
      showToast('Hospital profile updated');
    },
    [showToast]
  );

  const setHospitalVerificationStatus = useCallback(
    (hospitalId: string, status: VerificationStatus) => {
      setHospitals((prev) =>
        prev.map((h) => (h.id === hospitalId ? { ...h, verificationStatus: status } : h))
      );
      setVacancies((prev) =>
        prev.map((v) =>
          v.hospitalId === hospitalId ? { ...v, hospitalVerified: status === 'Verified' } : v
        )
      );
      appendAudit(
        'HOSPITAL_VERIFICATION_UPDATED',
        'Hospital',
        hospitalId,
        `Hospital verification status changed to ${status}`
      );
      showToast(`Hospital marked ${status}`);
    },
    [appendAudit, showToast]
  );

  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  const toggleSaveVacancy = useCallback(
    (vacancyId: string) => {
      setSavedVacancyIds((prev) => {
        const exists = prev.includes(vacancyId);
        showToast(exists ? 'Removed from saved vacancies' : 'Saved vacancy');
        return exists ? prev.filter((id) => id !== vacancyId) : [vacancyId, ...prev];
      });
    },
    [showToast]
  );

  const createVacancy = useCallback(
    (
      input: Omit<Vacancy, 'id' | 'hospitalId' | 'hospitalName' | 'hospitalAnonymisedLabel' | 'hospitalVerified' | 'createdAt'>
    ): Vacancy => {
      const newVac: Vacancy = {
        ...input,
        id: `vac-${Date.now()}`,
        hospitalId: currentHospital.id,
        hospitalName: currentHospital.name,
        hospitalAnonymisedLabel: formatHospitalAnonymisedLabel(currentHospital),
        hospitalVerified: currentHospital.verificationStatus === 'Verified',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setVacancies((prev) => [newVac, ...prev]);
      appendAudit('VACANCY_CREATED', 'Vacancy', newVac.id, `Created vacancy: ${newVac.jobTitle}`);
      showToast('Vacancy published');
      return newVac;
    },
    [appendAudit, currentHospital, showToast]
  );

  const updateVacancy = useCallback(
    (vacancyId: string, updates: Partial<Vacancy>) => {
      setVacancies((prev) =>
        prev.map((v) => (v.id === vacancyId ? { ...v, ...updates } : v))
      );
      showToast('Vacancy updated');
    },
    [showToast]
  );

  const setVacancyStatus = useCallback(
    (vacancyId: string, status: VacancyStatus) => {
      setVacancies((prev) => prev.map((v) => (v.id === vacancyId ? { ...v, status } : v)));
      showToast(`Vacancy ${status.toLowerCase()}`);
    },
    [showToast]
  );

  const applyToVacancy = useCallback(
    (vacancyId: string, coverNote: string): Application => {
      const vac = vacancies.find((v) => v.id === vacancyId)!;
      const existingQueue = applications.filter((a) => a.vacancyId === vacancyId);
      const nextPos =
        existingQueue.reduce((max, a) => Math.max(max, a.queuePosition), 0) + 1;
      const hasCurrentReviewer = existingQueue.some(
        (a) => a.queueDecision === 'In Review' || a.queueDecision === 'Held'
      );
      const now = new Date().toISOString().slice(0, 10);
      const newApp: Application = {
        id: `app-${Date.now()}`,
        vacancyId,
        hospitalId: vac.hospitalId,
        doctorId: currentDoctor.id,
        anonymisedDoctorLabel: `Candidate #${currentDoctor.anonymisedCode}`,
        status: 'Applied',
        queuePosition: nextPos,
        queueDecision: hasCurrentReviewer ? 'Queued' : 'In Review',
        coverNote: coverNote.trim() || 'Submitted anonymised profile via PadmaPath.',
        appliedAt: now,
        updatedAt: now,
        timeline: [
          {
            status: 'Applied',
            timestamp: 'Just now',
            actor: `Candidate #${currentDoctor.anonymisedCode}`,
            note: `Anonymised profile placed at queue position #${nextPos}.`,
          },
        ],
      };

      setApplications((prev) => [newApp, ...prev]);
      pushNotification({
        targetRole: 'hospital',
        type: 'status_update',
        title: `New Anonymised Applicant (#${nextPos})`,
        message: `Candidate #${currentDoctor.anonymisedCode} applied for ${vac.jobTitle}.`,
        routeHint: '/(hospital)/applicants',
        relatedId: newApp.id,
      });
      showToast('Application submitted in anonymised format');
      return newApp;
    },
    [applications, currentDoctor, pushNotification, showToast, vacancies]
  );

  const appendTimeline = (
    app: Application,
    status: ApplicationStatus,
    actor: string,
    note: string
  ) => [
    ...app.timeline,
    {
      status,
      timestamp: 'Just now',
      actor,
      note,
    },
  ];

  const rejectQueuedApplicant = useCallback(
    (applicationId: string, reason: string) => {
      const target = applications.find((a) => a.id === applicationId);
      if (!target) return;
      const vacId = target.vacancyId;

      const maskedHospitalLabel = formatHospitalAnonymisedLabel(currentHospital);

      setApplications((prev) => {
        const updated = prev.map((a) => {
          if (a.id !== applicationId) return a;
          return {
            ...a,
            queueDecision: 'Rejected' as const,
            status: 'Closed' as ApplicationStatus,
            rejectionReason: reason.trim() || 'Not aligned with current shift requirements',
            updatedAt: new Date().toISOString().slice(0, 10),
            timeline: appendTimeline(
              a,
              'Closed',
              maskedHospitalLabel,
              `Applicant rejected in queue (${reason.trim() || 'No reason specified'}). Next eligible applicant released.`
            ),
          };
        });

        // Sequential queue rule: rejecting releases the next eligible Queued applicant
        const nextQueued = updated
          .filter((a) => a.vacancyId === vacId && a.queueDecision === 'Queued')
          .sort((a, b) => a.queuePosition - b.queuePosition)[0];

        if (!nextQueued) return updated;

        return updated.map((a) =>
          a.id === nextQueued.id ? { ...a, queueDecision: 'In Review' as const } : a
        );
      });

      pushNotification({
        targetRole: 'doctor',
        type: 'status_update',
        title: 'Application Closed',
        message: `${maskedHospitalLabel} closed your application after queue review.`,
        routeHint: '/(doctor)/applications',
        relatedId: applicationId,
      });
      showToast('Applicant rejected; next candidate unlocked in queue');
    },
    [applications, currentHospital, pushNotification, showToast]
  );

  const holdQueuedApplicant = useCallback(
    (applicationId: string, reason: string) => {
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== applicationId) return a;
          return {
            ...a,
            queueDecision: 'Held',
            holdReason: reason.trim() || 'Pending department head review',
            updatedAt: new Date().toISOString().slice(0, 10),
          };
        })
      );
      showToast('Applicant placed on Hold (kept in active queue)');
    },
    [showToast]
  );

  const approveApplicant = useCallback(
    (applicationId: string) => {
      const target = applications.find((a) => a.id === applicationId);
      if (!target) return;
      const vacId = target.vacancyId;

      const maskedHospitalLabel = formatHospitalAnonymisedLabel(currentHospital);

      setApplications((prev) => {
        const updated = prev.map((a) => {
          if (a.id !== applicationId) return a;
          return {
            ...a,
            queueDecision: 'Approved' as const,
            status: 'Shortlisted' as ApplicationStatus,
            updatedAt: new Date().toISOString().slice(0, 10),
            timeline: appendTimeline(
              a,
              'Shortlisted',
              maskedHospitalLabel,
              'Approved in sequential review queue and Shortlisted.'
            ),
          };
        });

        const nextQueued = updated
          .filter((a) => a.vacancyId === vacId && a.queueDecision === 'Queued')
          .sort((a, b) => a.queuePosition - b.queuePosition)[0];
        if (!nextQueued) return updated;
        return updated.map((a) =>
          a.id === nextQueued.id ? { ...a, queueDecision: 'In Review' as const } : a
        );
      });

      pushNotification({
        targetRole: 'doctor',
        type: 'status_update',
        title: `Shortlisted • ${maskedHospitalLabel}`,
        message: `${maskedHospitalLabel} has shortlisted your profile.`,
        routeHint: '/(doctor)/applications',
        relatedId: applicationId,
      });
      showToast('Applicant approved & shortlisted');
    },
    [applications, currentHospital, pushNotification, showToast]
  );

  const startDiscussionForApplicant = useCallback(
    (applicationId: string): Conversation => {
      const target = applications.find((a) => a.id === applicationId)!;
      const vac = vacancies.find((v) => v.id === target.vacancyId)!;
      const hosp = hospitals.find((h) => h.id === target.hospitalId) ?? currentHospital;
      const maskedHospitalLabel = formatHospitalAnonymisedLabel(hosp);

      let existing = conversations.find((c) => c.applicationId === applicationId);
      if (!existing) {
        const convId = `conv-${Date.now()}`;
        const initialBody = `Hello ${target.anonymisedDoctorLabel}, ${maskedHospitalLabel} would like to begin an in-app recruitment discussion for ${vac.jobTitle}.`;
        existing = {
          id: convId,
          applicationId,
          vacancyId: vac.id,
          doctorId: target.doctorId,
          hospitalId: hosp.id,
          doctorDisplayLabel: target.anonymisedDoctorLabel,
          hospitalDisplayName: maskedHospitalLabel,
          vacancyTitle: vac.jobTitle,
          lastMessage: initialBody,
          lastMessageTime: 'Just now',
          unreadDoctor: 1,
          unreadHospital: 0,
        };
        setConversations((prev) => [existing!, ...prev]);
        setMessages((prev) => [
          ...prev,
          {
            id: `msg-${Date.now()}`,
            conversationId: convId,
            senderRole: 'hospital',
            senderLabel: maskedHospitalLabel,
            body: initialBody,
            timestamp: 'Just now',
            read: false,
          },
        ]);
      }

      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== applicationId) return a;
          const nextStatus: ApplicationStatus =
            a.status === 'Applied' || a.status === 'Shortlisted'
              ? 'Discussion Requested'
              : a.status;
          return {
            ...a,
            queueDecision: 'Approved',
            status: nextStatus,
            updatedAt: new Date().toISOString().slice(0, 10),
            timeline:
              a.status === nextStatus
                ? a.timeline
                : appendTimeline(
                    a,
                    'Discussion Requested',
                    maskedHospitalLabel,
                    'Hospital requested an in-app chat & audio discussion.'
                  ),
          };
        })
      );

      pushNotification({
        targetRole: 'doctor',
        type: 'discussion_request',
        title: `Discussion Requested • ${maskedHospitalLabel}`,
        message: `${maskedHospitalLabel} has requested a discussion about your application.`,
        routeHint: '/(doctor)/messages',
        relatedId: existing.id,
      });
      showToast('Discussion request sent to doctor');
      return existing;
    },
    [applications, conversations, currentHospital, hospitals, pushNotification, showToast, vacancies]
  );

  const recordOfferAndSelect = useCallback(
    (applicationId: string, offeredSalary: number, joiningDate: string, notes: string) => {
      const now = new Date().toISOString().slice(0, 10);
      const maskedHospitalLabel = formatHospitalAnonymisedLabel(currentHospital);
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== applicationId) return a;
          return {
            ...a,
            status: 'Selected',
            finalAgreedSalary: offeredSalary,
            offerDetails: {
              offeredSalary,
              joiningDate,
              employmentType: 'Permanent',
              notes,
              recordedAt: now,
            },
            updatedAt: now,
            timeline: appendTimeline(
              a,
              'Selected',
              maskedHospitalLabel,
              `Candidate selected with formal offer of ₹${offeredSalary.toLocaleString('en-IN')}/mo.`
            ),
          };
        })
      );
      pushNotification({
        targetRole: 'doctor',
        type: 'status_update',
        title: `Selected • ${maskedHospitalLabel}`,
        message: `${maskedHospitalLabel} marked you Selected with an offer of ₹${offeredSalary.toLocaleString('en-IN')}/mo.`,
        routeHint: '/(doctor)/applications',
        relatedId: applicationId,
      });
      showToast('Candidate marked Selected & offer recorded');
    },
    [currentHospital, pushNotification, showToast]
  );

  const doctorRespondToOffer = useCallback(
    (applicationId: string, accept: boolean) => {
      const nextStatus: ApplicationStatus = accept ? 'Offer Accepted' : 'Closed';
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== applicationId) return a;
          return {
            ...a,
            status: nextStatus,
            updatedAt: new Date().toISOString().slice(0, 10),
            timeline: appendTimeline(
              a,
              nextStatus,
              currentDoctor.anonymisedCode,
              accept
                ? 'Doctor accepted the formal offer inside PadmaPath.'
                : 'Doctor declined the offer.'
            ),
          };
        })
      );
      pushNotification({
        targetRole: 'hospital',
        type: 'status_update',
        title: accept ? 'Offer Accepted by Candidate' : 'Offer Declined',
        message: `Candidate #${currentDoctor.anonymisedCode} ${
          accept ? 'accepted' : 'declined'
        } the recorded offer.`,
        routeHint: '/(hospital)/workflow',
        relatedId: applicationId,
      });
      showToast(accept ? 'Offer accepted!' : 'Offer declined');
    },
    [currentDoctor.anonymisedCode, pushNotification, showToast]
  );

  const markCandidateJoined = useCallback(
    (applicationId: string) => {
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== applicationId) return a;
          return {
            ...a,
            status: 'Joined',
            updatedAt: new Date().toISOString().slice(0, 10),
            timeline: appendTimeline(
              a,
              'Joined',
              currentHospital.name,
              'Hospital confirmed candidate joined duty.'
            ),
          };
        })
      );
      showToast('Candidate marked as Joined');
    },
    [currentHospital.name, showToast]
  );

  const submitRecruitmentConfirmation = useCallback(
    (applicationId: string, finalAgreedSalary: number) => {
      const app = applications.find((a) => a.id === applicationId);
      if (!app) return;
      const vac = vacancies.find((v) => v.id === app.vacancyId)!;
      const hosp = hospitals.find((h) => h.id === app.hospitalId) ?? currentHospital;
      const doc = doctors.find((d) => d.id === app.doctorId);

      const commissionAmt = calculateCommissionAmount(
        vac.maximumSalary,
        finalAgreedSalary,
        commissionConfig.ratePercent
      );
      const now = new Date().toISOString().slice(0, 10);
      const recId = `rec-${Date.now()}`;
      const newRecruitment: Recruitment = {
        id: recId,
        applicationId: app.id,
        vacancyId: vac.id,
        hospitalId: hosp.id,
        hospitalName: hosp.name,
        doctorId: app.doctorId,
        doctorAnonymisedCode: doc?.anonymisedCode ?? 'PP-DOC',
        doctorNameForAdmin: doc?.fullName ?? 'Doctor',
        jobTitle: vac.jobTitle,
        employmentType: vac.employmentType,
        originalMaximumSalary: vac.maximumSalary,
        finalAgreedSalary,
        commissionRate: commissionConfig.ratePercent / 100,
        calculatedCommission: commissionAmt,
        recruitmentConfirmed: false, // Super Admin verifies separately via official hospital contact
        hospitalContactVerified: false,
        adminVerificationNote:
          'Hospital submitted recruitment confirmation; awaiting Super Admin business-contact verification.',
        paymentStatus: 'Pending',
      };

      const newPay = MockPaymentAdapter.createMockInvoice(newRecruitment);
      newRecruitment.paymentId = newPay.id;

      const newComm: Commission = {
        id: newPay.commissionId,
        recruitmentId: recId,
        hospitalName: hosp.name,
        jobTitle: vac.jobTitle,
        originalMaximumSalary: vac.maximumSalary,
        finalAgreedSalary,
        ratePercent: commissionConfig.ratePercent,
        amount: commissionAmt,
        status: 'Pending',
        createdAt: now,
      };

      setRecruitments((prev) => [newRecruitment, ...prev]);
      setPayments((prev) => [newPay, ...prev]);
      setCommissions((prev) => [newComm, ...prev]);

      setApplications((prev) =>
        prev.map((a) =>
          a.id === applicationId
            ? {
                ...a,
                finalAgreedSalary,
                status: 'Payment Pending',
                updatedAt: now,
                timeline: appendTimeline(
                  a,
                  'Payment Pending',
                  hosp.name,
                  `Hospital submitted confirmation (Agreed ₹${finalAgreedSalary.toLocaleString(
                    'en-IN'
                  )}, Commission ₹${commissionAmt.toLocaleString('en-IN')}). Pending Admin verification & payment.`
                ),
              }
            : a
        )
      );

      pushNotification({
        targetRole: 'admin',
        type: 'recruitment',
        title: 'New Recruitment Confirmation Submitted',
        message: `${hosp.name} submitted placement for ${vac.jobTitle}. Please verify via official hospital phone.`,
        routeHint: '/(admin)/recruitments',
        relatedId: recId,
      });
      appendAudit(
        'RECRUITMENT_CONFIRMATION_SUBMITTED',
        'Recruitment',
        recId,
        `Submitted for Admin verification. Orig Max: ₹${vac.maximumSalary}, Agreed: ₹${finalAgreedSalary}, Commission: ₹${commissionAmt}`
      );
      showToast('Recruitment submitted for Admin verification');
    },
    [
      appendAudit,
      applications,
      commissionConfig.ratePercent,
      currentHospital,
      doctors,
      hospitals,
      pushNotification,
      showToast,
      vacancies,
    ]
  );

  const sendMessage = useCallback(
    (conversationId: string, body: string, attachment?: Message['attachment']) => {
      if (!body.trim() && !attachment) return;
      const role = currentUser?.role ?? 'doctor';
      const maskedHospitalLabel = formatHospitalAnonymisedLabel(currentHospital);
      const senderLabel =
        role === 'hospital'
          ? maskedHospitalLabel
          : `Candidate #${currentDoctor.anonymisedCode}`;
      const newMsg: Message = {
        id: `msg-${Date.now()}`,
        conversationId,
        senderRole: role,
        senderLabel,
        body: body.trim(),
        attachment,
        timestamp: 'Just now',
        read: false,
      };
      setMessages((prev) => [...prev, newMsg]);

      const conv = conversations.find((c) => c.id === conversationId);
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                lastMessage: body.trim() || `Sent attachment: ${attachment?.name}`,
                lastMessageTime: 'Just now',
                unreadDoctor: role === 'hospital' ? c.unreadDoctor + 1 : 0,
                unreadHospital: role === 'doctor' ? c.unreadHospital + 1 : 0,
              }
            : c
        )
      );

      if (conv && role === 'doctor') {
        setApplications((prev) =>
          prev.map((a) =>
            a.id === conv.applicationId && a.status === 'Discussion Requested'
              ? {
                  ...a,
                  status: 'Discussion in Progress',
                  timeline: appendTimeline(
                    a,
                    'Discussion in Progress',
                    currentDoctor.anonymisedCode,
                    'Doctor responded to discussion request via in-app chat.'
                  ),
                }
              : a
          )
        );
        pushNotification({
          targetRole: 'hospital',
          type: 'message',
          title: `Reply from ${conv.doctorDisplayLabel}`,
          message: body.trim() || 'Sent an attachment in discussion chat.',
          routeHint: '/(hospital)/messages',
          relatedId: conv.id,
        });
      } else if (conv && role === 'hospital') {
        const maskedLabel = formatHospitalAnonymisedLabel(currentHospital);
        pushNotification({
          targetRole: 'doctor',
          type: 'message',
          title: `Message from ${maskedLabel}`,
          message: body.trim() || 'Sent an attachment in discussion chat.',
          routeHint: '/(doctor)/messages',
          relatedId: conv.id,
        });
      }
    },
    [conversations, currentDoctor.anonymisedCode, currentHospital, currentUser?.role, pushNotification]
  );

  const startAudioCall = useCallback(
    (conversationId: string, direction: 'Outgoing' | 'Incoming' = 'Outgoing') => {
      const conv = conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      const role = currentUser?.role === 'hospital' ? 'hospital' : 'doctor';
      const participantLabel =
        role === 'doctor'
          ? getHospitalPresentation({
              hospitalId: conv.hospitalId,
              hospitals,
              viewerRole: 'doctor',
              doctorId: currentDoctor.id,
              disclosureConsents,
              fallbackAnonymisedLabel: conv.hospitalDisplayName,
            }).displayName
          : conv.doctorDisplayLabel;
      setActiveCall({
        conversationId,
        participantLabel,
        direction,
        roleContext: role,
      });
    },
    [conversations, currentDoctor.id, currentUser?.role, disclosureConsents, hospitals]
  );

  const endAudioCall = useCallback(
    (durationLabel: string) => {
      if (!activeCall) return;
      const record: CallRecord = {
        id: `call-${Date.now()}`,
        conversationId: activeCall.conversationId,
        participantLabel: activeCall.participantLabel,
        roleContext: activeCall.roleContext,
        direction: activeCall.direction,
        durationLabel,
        timestamp: 'Just now',
        mode: 'Audio Only',
      };
      setCallHistory((prev) => [record, ...prev]);
      setActiveCall(null);
      showToast(`Audio call ended (${durationLabel})`);
    },
    [activeCall, showToast]
  );

  const respondToDisclosureConsent = useCallback(
    (consentId: string, approve: boolean) => {
      const now = new Date().toISOString().slice(0, 10);
      setDisclosureConsents((prev) =>
        prev.map((c) =>
          c.id === consentId
            ? { ...c, status: approve ? 'Approved' : 'Declined', respondedAt: now }
            : c
        )
      );
      appendAudit(
        approve ? 'CONTACT_DISCLOSURE_APPROVED' : 'CONTACT_DISCLOSURE_DECLINED',
        'Consent',
        consentId,
        `Doctor explicitly ${approve ? 'authorised' : 'declined'} external contact disclosure request.`
      );
      showToast(
        approve
          ? 'Explicit disclosure approved for this hospital only'
          : 'Contact disclosure declined — details remain private'
      );
    },
    [appendAudit, showToast]
  );

  const requestDisclosureConsent = useCallback(
    (doctorId: string, purpose: string, fields: ('phone' | 'email')[]) => {
      const maskedHospitalLabel = formatHospitalAnonymisedLabel(currentHospital);
      const newReq: ContactDisclosureConsent = {
        id: `disc-${Date.now()}`,
        doctorId,
        hospitalId: currentHospital.id,
        hospitalName: currentHospital.name,
        purpose: purpose.trim() || 'Onboarding verification after selection',
        sharedFields: fields,
        status: 'Pending',
        requestedAt: new Date().toISOString().slice(0, 10),
      };
      setDisclosureConsents((prev) => [newReq, ...prev]);
      pushNotification({
        targetRole: 'doctor',
        type: 'system',
        title: 'Explicit Contact Disclosure Request',
        message: `${maskedHospitalLabel} requested explicit permission to view your ${fields.join(
          ' & '
        )} for onboarding.`,
        routeHint: '/(doctor)/profile',
      });
      showToast('Explicit consent request sent to doctor');
    },
    [currentHospital, pushNotification, showToast]
  );

  const updateCommissionConfig = useCallback(
    (updates: Partial<CommissionConfig>) => {
      setCommissionConfig((prev) => ({ ...prev, ...updates }));
      showToast('Commission settings updated (Stage 1 mock)');
    },
    [showToast]
  );

  const adminVerifyRecruitment = useCallback(
    (recruitmentId: string, note: string) => {
      const now = new Date().toISOString().slice(0, 10);
      const target = recruitments.find((r) => r.id === recruitmentId);
      setRecruitments((prev) =>
        prev.map((r) =>
          r.id === recruitmentId
            ? {
                ...r,
                recruitmentConfirmed: true,
                hospitalContactVerified: true,
                confirmedAt: now,
                adminVerificationNote:
                  note.trim() ||
                  'Verified directly by Super Admin with hospital registered business contact.',
              }
            : r
        )
      );
      if (target) {
        setApplications((prev) =>
          prev.map((a) =>
            a.id === target.applicationId
              ? {
                  ...a,
                  status:
                    a.status === 'Payment Completed'
                      ? 'Payment Completed'
                      : 'Recruitment Confirmed',
                  timeline: appendTimeline(
                    a,
                    'Recruitment Confirmed',
                    'PadmaPath Super Admin',
                    'Recruitment confirmed via registered hospital contact (kept separate from payment status).'
                  ),
                }
              : a
          )
        );
      }
      appendAudit(
        'ADMIN_RECRUITMENT_VERIFIED',
        'Recruitment',
        recruitmentId,
        note.trim() || 'Verified via hospital business phone/email.'
      );
      showToast('Recruitment confirmed via business contact verification');
    },
    [appendAudit, recruitments, showToast]
  );

  const adminUpdatePaymentStatus = useCallback(
    (paymentId: string, status: PaymentStatus) => {
      const now = new Date().toISOString().slice(0, 10);
      const targetPay = payments.find((p) => p.id === paymentId);
      setPayments((prev) =>
        prev.map((p) => (p.id === paymentId ? { ...p, status, updatedAt: now } : p))
      );
      if (targetPay) {
        setCommissions((prev) =>
          prev.map((c) => (c.id === targetPay.commissionId ? { ...c, status } : c))
        );
        setRecruitments((prev) =>
          prev.map((r) =>
            r.id === targetPay.recruitmentId ? { ...r, paymentStatus: status } : r
          )
        );
        if (status === 'Successful') {
          const rec = recruitments.find((r) => r.id === targetPay.recruitmentId);
          if (rec) {
            setApplications((prev) =>
              prev.map((a) =>
                a.id === rec.applicationId
                  ? {
                      ...a,
                      status: 'Payment Completed',
                      timeline: appendTimeline(
                        a,
                        'Payment Completed',
                        'PadmaPath Finance (Stage 1 Mock)',
                        'Mock payment state updated to Completed.'
                      ),
                    }
                  : a
              )
            );
          }
        }
      }
      appendAudit(
        'PAYMENT_STATUS_SIMULATED',
        'Payment',
        paymentId,
        `Admin updated mock payment state to ${status}`
      );
      showToast(`Mock payment status set to ${status}`);
    },
    [appendAudit, payments, recruitments, showToast]
  );

  const unreadNotificationCount = useMemo(
    () =>
      notifications.filter((n) => n.targetRole === currentUser?.role && !n.read).length,
    [currentUser?.role, notifications]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    setNotifications((prev) =>
      prev.map((n) => (n.targetRole === currentUser.role ? { ...n, read: true } : n))
    );
  }, [currentUser]);

  const addSpecialization = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean || specializations.includes(clean)) return;
      setSpecializations((prev) => [...prev, clean]);
      showToast(`Added specialization: ${clean}`);
    },
    [showToast, specializations]
  );

  const addLocation = useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean || locations.includes(clean)) return;
      setLocations((prev) => [...prev, clean]);
      showToast(`Added location: ${clean}`);
    },
    [locations, showToast]
  );

  const value = useMemo<PadmaPathContextValue>(
    () => ({
      currentUser,
      currentRole: currentUser?.role ?? null,
      loginWithCredentials,
      loginDemoRole,
      registerAccount,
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
      loginWithCredentials,
      loginDemoRole,
      registerAccount,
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
    ]
  );

  return <PadmaPathContext.Provider value={value}>{children}</PadmaPathContext.Provider>;
}

export function usePadmaPath() {
  const ctx = useContext(PadmaPathContext);
  if (!ctx) throw new Error('usePadmaPath must be used within PadmaPathProvider');
  return ctx;
}
