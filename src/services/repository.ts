import { DEMO_CREDENTIALS } from '@/mock-data/users';
import {
  Application,
  ApplicationStatus,
  ConsentRecord,
  Doctor,
  Hospital,
  Message,
  Payment,
  Recruitment,
  User,
  UserRole,
  Vacancy,
  VacancyFilters,
} from '@/types';

/**
 * Stage 1 Repository / Service Interface Contracts
 * Designed so Stage 2 REST/GraphQL backend services can drop in without rewriting UI components.
 */
export interface IAuthService {
  authenticateMock(email: string, password: string): Promise<{ user: User; role: UserRole } | null>;
}

export interface IVacancyRepository {
  filterVacancies(vacancies: Vacancy[], filters: VacancyFilters, viewerRole?: UserRole | null): Vacancy[];
}

export interface IApplicationRepository {
  getQueueForVacancy(applications: Application[], vacancyId: string): Application[];
  getCurrentReviewCandidate(applications: Application[], vacancyId: string): Application | undefined;
}

export interface IRecruitmentService {
  computeCommission(originalMaxSalary: number, finalAgreedSalary: number, ratePercent: number): number;
}

export interface IConsentRepository {
  buildConsentRecord(params: {
    userId: string;
    role: UserRole;
    policyName: string;
    policyVersion: string;
    accepted: boolean;
    consentPurpose: string;
  }): ConsentRecord;
}

export interface IPaymentGatewayAdapter {
  readonly mode: 'STAGE_1_MOCK';
  createMockInvoice(recruitment: Recruitment): Payment;
}

export const MockAuthService: IAuthService = {
  async authenticateMock(email: string, password: string) {
    const normalized = email.trim().toLowerCase();
    const match = DEMO_CREDENTIALS.find(
      (c) => c.email.toLowerCase() === normalized && c.password === password
    );
    if (!match) return null;
    const roleUserId =
      match.role === 'doctor'
        ? 'user-doc-demo'
        : match.role === 'hospital'
        ? 'user-hosp-demo'
        : 'user-admin-demo';
    return {
      role: match.role,
      user: {
        id: roleUserId,
        email: match.email,
        role: match.role,
        displayName: match.subtitle,
        status: 'Active',
        createdAt: new Date().toISOString().slice(0, 10),
      },
    };
  },
};

export const MockVacancyRepository: IVacancyRepository = {
  filterVacancies(vacancies: Vacancy[], filters: VacancyFilters, viewerRole: UserRole | null = 'doctor'): Vacancy[] {
    const q = filters.query.trim().toLowerCase();
    return vacancies.filter((v) => {
      if (v.status !== 'Active') return false;
      if (filters.specialization !== 'All' && v.specialization !== filters.specialization) {
        return false;
      }
      if (filters.location !== 'All' && v.location !== filters.location) {
        return false;
      }
      if (filters.employmentType !== 'All' && v.employmentType !== filters.employmentType) {
        return false;
      }
      if (filters.minSalary > 0 && v.maximumSalary < filters.minSalary) {
        return false;
      }
      if (q) {
        const hospitalSearchField =
          viewerRole === 'hospital' || viewerRole === 'admin'
            ? v.hospitalName
            : v.hospitalAnonymisedLabel;
        const hay = `${v.jobTitle} ${hospitalSearchField} ${v.specialization} ${v.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  },
};

export const MockApplicationRepository: IApplicationRepository = {
  getQueueForVacancy(applications: Application[], vacancyId: string): Application[] {
    return applications
      .filter((a) => a.vacancyId === vacancyId)
      .sort((a, b) => a.queuePosition - b.queuePosition);
  },
  getCurrentReviewCandidate(applications: Application[], vacancyId: string): Application | undefined {
    const sorted = this.getQueueForVacancy(applications, vacancyId);
    // Sequential review rule: first applicant who is Held or In Review, otherwise first Queued
    return (
      sorted.find((a) => a.queueDecision === 'In Review' || a.queueDecision === 'Held') ??
      sorted.find((a) => a.queueDecision === 'Queued')
    );
  },
};

export const MockRecruitmentService: IRecruitmentService = {
  computeCommission(originalMaxSalary: number, finalAgreedSalary: number, ratePercent = 1): number {
    return Math.round((Math.max(originalMaxSalary, finalAgreedSalary) * ratePercent) / 100);
  },
};

export const MockConsentRepository: IConsentRepository = {
  buildConsentRecord({ userId, role, policyName, policyVersion, accepted, consentPurpose }) {
    return {
      id: `cons-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      role,
      policyName,
      policyVersion,
      accepted,
      timestamp: new Date().toISOString(),
      consentPurpose,
    };
  },
};

export const MockPaymentAdapter: IPaymentGatewayAdapter = {
  mode: 'STAGE_1_MOCK',
  createMockInvoice(recruitment: Recruitment): Payment {
    const now = new Date().toISOString().slice(0, 10);
    return {
      id: `pay-${Date.now()}`,
      recruitmentId: recruitment.id,
      commissionId: `comm-${Date.now()}`,
      hospitalId: recruitment.hospitalId,
      hospitalName: recruitment.hospitalName,
      invoiceNumber: `INV-PP-2026-${Math.floor(100 + Math.random() * 899)}`,
      amount: recruitment.calculatedCommission,
      status: 'Pending',
      payerLabel: 'Configurable Mock Payer (Subject to Legal Approval)',
      paymentTriggerNote: 'Generated upon verified recruitment confirmation (Stage 1 Mock).',
      createdAt: now,
      updatedAt: now,
    };
  },
};

export type StageEntitySnapshot = {
  doctors: Doctor[];
  hospitals: Hospital[];
  vacancies: Vacancy[];
  applications: Application[];
  messages: Message[];
  statuses: ApplicationStatus[];
};
