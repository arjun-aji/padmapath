export type UserRole = 'doctor' | 'hospital' | 'admin';

export type EmploymentPreference = 'Permanent' | 'Locum' | 'Both';
export type VacancyType = 'Permanent' | 'Locum';
export type VacancyStatus = 'Active' | 'Paused' | 'Closed';

export type VerificationStatus = 'Pending' | 'Verified' | 'Rejected' | 'Suspended';
export type DoctorAccountStatus = 'Pending' | 'Approved' | 'Rejected' | 'Suspended';

export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Discussion Requested'
  | 'Discussion in Progress'
  | 'Selected'
  | 'Offer Accepted'
  | 'Joined'
  | 'Recruitment Confirmed'
  | 'Payment Pending'
  | 'Payment Completed'
  | 'Closed';

export type QueueDecision = 'Queued' | 'In Review' | 'Held' | 'Approved' | 'Rejected';

export type PaymentStatus = 'Pending' | 'Successful' | 'Failed' | 'Refunded';

export type LegalPolicySlug =
  | 'terms'
  | 'privacy'
  | 'doctor-disclosure'
  | 'hospital-terms'
  | 'commission-policy'
  | 'communication-policy'
  | 'account-deletion';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  displayName: string;
  avatarUrl?: string;
  status: 'Active' | 'Suspended' | 'Pending';
  assignedSubAdminId?: string;
  createdAt: string;
}

export interface DocumentAsset {
  id: string;
  name: string;
  type: 'CV' | 'Certificate' | 'Registration' | 'HospitalLicense';
  sizeLabel: string;
  uploadedAt: string;
  verified: boolean;
}

export interface ContactDisclosureConsent {
  id: string;
  doctorId: string;
  hospitalId: string;
  hospitalName: string;
  purpose: string;
  sharedFields: ('phone' | 'email')[];
  status: 'Pending' | 'Approved' | 'Declined';
  requestedAt: string;
  respondedAt?: string;
}

export interface QualificationEntry {
  id: string;
  degree: string;
  institution: string;
  location?: string;
  year: string;
  isHighest?: boolean;
}

export interface EmploymentEntry {
  id: string;
  roleTitle: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent?: boolean;
}

export interface AcademicEntry {
  id: string;
  title: string;
  subtitle: string;
  yearOrPeriod: string;
  description?: string;
}

export interface Doctor {
  id: string;
  userId: string;
  anonymisedCode: string;
  fullName: string;
  email: string; // Private by default — never auto-exposed to hospitals
  phone: string; // Private by default — never auto-exposed to hospitals
  whatsappNumber?: string;
  gender?: 'Male' | 'Female' | 'Other' | '';
  dateOfBirth?: string;
  address?: string;
  permanentLocation?: string;
  careerStatus?: string;
  medicalCouncil?: string;
  medicalRegistrationNumber: string;
  specialization: string;
  qualifications: string[];
  qualificationEntries?: QualificationEntry[];
  employmentHistory?: EmploymentEntry[];
  skills?: string[];
  researchItems?: AcademicEntry[];
  publications?: AcademicEntry[];
  presentations?: AcademicEntry[];
  achievements?: AcademicEntry[];
  managementExperience?: AcademicEntry[];
  teachingExperience?: AcademicEntry[];
  yearsOfExperience: number;
  currentLocation: string;
  preferredLocations: string[];
  expectedSalary: number;
  employmentPreference: EmploymentPreference;
  biography: string;
  cvDocument: DocumentAsset | null;
  certificates: DocumentAsset[];
  accountStatus: DoctorAccountStatus;
  joinedAt: string;
}

export interface Hospital {
  id: string;
  userId: string;
  /** Doctor-facing neutral identifier (e.g. PP-HOS-003) — internal identity kept separate */
  anonymisedCode: string;
  name: string;
  shortCode: string;
  address: string;
  city: string;
  state: string;
  hospitalType: string;
  contactPerson: string;
  officialEmail: string;
  officialPhone: string;
  verificationStatus: VerificationStatus;
  registrationDocuments: DocumentAsset[];
  referralCodeUsed?: string;
  assignedSubAdminId?: string;
  createdAt: string;
}

export interface Vacancy {
  id: string;
  hospitalId: string;
  hospitalName: string;
  /** Doctor-facing anonymised hospital label (e.g. Verified Hospital #PP-HOS-003) */
  hospitalAnonymisedLabel: string;
  hospitalVerified: boolean;
  jobTitle: string;
  specialization: string;
  requiredQualification: string;
  experienceRequired: string;
  location: string;
  city: string;
  state: string;
  employmentType: VacancyType;
  maximumSalary: number;
  shiftInformation: string;
  jobDescription: string;
  benefits: string[];
  numberOfOpenings: number;
  applicationDeadline: string;
  status: VacancyStatus;
  createdAt: string;
}

export interface ApplicationTimelineEvent {
  status: ApplicationStatus;
  timestamp: string;
  actor: string;
  note: string;
}

export interface OfferDetails {
  offeredSalary: number;
  joiningDate: string;
  employmentType: VacancyType;
  notes: string;
  recordedAt: string;
}

export interface Application {
  id: string;
  vacancyId: string;
  hospitalId: string;
  doctorId: string;
  anonymisedDoctorLabel: string;
  status: ApplicationStatus;
  queuePosition: number;
  queueDecision: QueueDecision;
  holdReason?: string;
  rejectionReason?: string;
  coverNote: string;
  appliedAt: string;
  updatedAt: string;
  offerDetails?: OfferDetails;
  finalAgreedSalary?: number;
  timeline: ApplicationTimelineEvent[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderRole: UserRole;
  senderLabel: string;
  body: string;
  attachment?: {
    name: string;
    sizeLabel: string;
    kind: 'PDF' | 'Document';
  };
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  applicationId: string;
  vacancyId: string;
  doctorId: string;
  hospitalId: string;
  doctorDisplayLabel: string; // Anonymised code until explicit consent
  hospitalDisplayName: string;
  vacancyTitle: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadDoctor: number;
  unreadHospital: number;
}

export interface CallRecord {
  id: string;
  conversationId: string;
  participantLabel: string; // Never shows personal phone numbers
  roleContext: 'doctor' | 'hospital';
  direction: 'Incoming' | 'Outgoing' | 'Missed';
  durationLabel: string;
  timestamp: string;
  mode: 'Audio Only';
}

export interface Recruitment {
  id: string;
  applicationId: string;
  vacancyId: string;
  hospitalId: string;
  hospitalName: string;
  doctorId: string;
  doctorAnonymisedCode: string;
  doctorNameForAdmin: string;
  jobTitle: string;
  employmentType: VacancyType;
  originalMaximumSalary: number;
  finalAgreedSalary: number;
  commissionRate: number; // 0.01 (1%)
  calculatedCommission: number;
  recruitmentConfirmed: boolean;
  hospitalContactVerified: boolean;
  adminVerificationNote: string;
  confirmedAt?: string;
  paymentId?: string;
  paymentStatus: PaymentStatus;
}

export interface Commission {
  id: string;
  recruitmentId: string;
  hospitalName: string;
  jobTitle: string;
  originalMaximumSalary: number;
  finalAgreedSalary: number;
  ratePercent: number;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  recruitmentId: string;
  commissionId: string;
  hospitalId: string;
  hospitalName: string;
  invoiceNumber: string;
  amount: number;
  status: PaymentStatus;
  payerLabel: string; // Configurable mock setting; subject to legal/commercial confirmation
  paymentTriggerNote: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConsentRecord {
  id: string;
  userId: string;
  role: UserRole;
  policyName: string;
  policyVersion: string;
  accepted: boolean;
  timestamp: string;
  consentPurpose: string;
}

export interface Notification {
  id: string;
  targetRole: UserRole;
  type:
    | 'discussion_request'
    | 'status_update'
    | 'message'
    | 'verification'
    | 'recruitment'
    | 'system';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  routeHint?: string;
  relatedId?: string;
}

export interface AuditLog {
  id: string;
  actorRole: UserRole | 'System';
  actorEmail: string;
  action: string;
  entityType: 'Doctor' | 'Hospital' | 'Vacancy' | 'Recruitment' | 'Payment' | 'Consent' | 'SubAdmin';
  entityId: string;
  summary: string;
  timestamp: string;
}

/** Extensible Stage 2 Sub-Admin / Recruitment Agent model */
export interface SubAdmin {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  assignedHospitalIds: string[];
  superAdminSharePercent: number; // 60%
  subAdminSharePercent: number; // 40%
  status: 'Active' | 'Inactive';
}

export interface LegalPolicyDoc {
  slug: LegalPolicySlug;
  title: string;
  version: string;
  lastUpdated: string;
  draftNotice: string;
  highlightedSection?: {
    title: string;
    body: string;
  };
  sections: {
    heading: string;
    paragraphs: string[];
  }[];
}

export interface CommissionConfig {
  ratePercent: number; // 1%
  formulaLabel: string;
  payerPolicyLabel: string; // Subject to final legal/commercial confirmation
  eligibleRevenueRule: string;
  subAdminSplitSuperAdmin: number; // 60
  subAdminSplitAgent: number; // 40
}

export interface VacancyFilters {
  query: string;
  specialization: string;
  location: string;
  employmentType: 'All' | VacancyType;
  minSalary: number;
}
