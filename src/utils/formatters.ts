import { PadmaColors } from '@/theme/tokens';
import {
  ApplicationStatus,
  Doctor,
  DoctorAccountStatus,
  PaymentStatus,
  QueueDecision,
  VacancyStatus,
  VerificationStatus,
} from '@/types';

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export interface ProfileMissingItem {
  key: 'phone' | 'registration' | 'permanentLocation' | 'specialization' | 'qualifications' | 'skills' | 'experience';
  label: string;
  hint: string;
}

export interface DoctorProfileGate {
  isVacancyUnlocked: boolean;
  percent: number;
  missingEssentials: ProfileMissingItem[];
}

export const MEDICAL_COUNCILS = [
  'Kerala State Medical Council (Travancore-Cochin Medical Council)',
  'Karnataka Medical Council',
  'Maharashtra Medical Council',
  'Tamil Nadu Medical Council',
  'Delhi Medical Council',
  'Telangana State Medical Council',
  'Andhra Pradesh Medical Council',
  'West Bengal Medical Council',
  'National Medical Commission (NMC)',
];

export function getDoctorProfileGate(doc: Doctor): DoctorProfileGate {
  const missingEssentials: ProfileMissingItem[] = [];

  if (!doc.phone?.trim()) {
    missingEssentials.push({
      key: 'phone',
      label: 'Phone Number',
      hint: 'Add your mobile contact number',
    });
  }
  if (
    !doc.medicalCouncil?.trim() ||
    !doc.medicalRegistrationNumber?.trim() ||
    doc.medicalRegistrationNumber === 'PENDING-REG'
  ) {
    missingEssentials.push({
      key: 'registration',
      label: 'Registration Information',
      hint: 'Medical Council & Reg. Number',
    });
  }
  if (!(doc.permanentLocation?.trim() || doc.currentLocation?.trim())) {
    missingEssentials.push({
      key: 'permanentLocation',
      label: 'Permanent Location',
      hint: 'Add your city and state',
    });
  }
  if (!doc.specialization?.trim()) {
    missingEssentials.push({
      key: 'specialization',
      label: 'Specialization',
      hint: 'Add your clinical department / specialty',
    });
  }
  const hasQuals =
    (doc.qualificationEntries && doc.qualificationEntries.length > 0) ||
    doc.qualifications.length > 0;
  if (!hasQuals) {
    missingEssentials.push({
      key: 'qualifications',
      label: 'Qualifications',
      hint: 'Add MBBS, MD/MS, DM/DNB or Fellowship',
    });
  }
  if (!doc.skills || doc.skills.length === 0) {
    missingEssentials.push({
      key: 'skills',
      label: 'Skills',
      hint: 'Add clinical procedures & competencies',
    });
  }
  const hasExp =
    (doc.employmentHistory && doc.employmentHistory.length > 0) ||
    doc.yearsOfExperience > 0;
  if (!hasExp) {
    missingEssentials.push({
      key: 'experience',
      label: 'Experience / Employment History',
      hint: 'Add current or past hospital roles',
    });
  }

  let score = 0;
  if (doc.fullName.trim()) score += 8;
  if (doc.email.trim() && doc.phone.trim()) score += 10;
  if (doc.medicalCouncil?.trim() && doc.medicalRegistrationNumber.trim()) score += 12;
  if (doc.gender && doc.dateOfBirth) score += 6;
  if (doc.permanentLocation?.trim() || doc.currentLocation.trim()) score += 12;
  if (doc.specialization.trim()) score += 10;
  if (hasQuals) score += 12;
  if (hasExp) score += 12;
  if (doc.skills && doc.skills.length > 0) score += 10;
  if (doc.expectedSalary > 0 && doc.employmentPreference) score += 4;
  if (
    doc.cvDocument ||
    (doc.researchItems && doc.researchItems.length > 0) ||
    (doc.publications && doc.publications.length > 0)
  ) {
    score += 4;
  }

  return {
    isVacancyUnlocked: missingEssentials.length === 0,
    percent: Math.min(100, score),
    missingEssentials,
  };
}

export function computeDoctorCompleteness(doc: Doctor): number {
  return getDoctorProfileGate(doc).percent;
}

export interface BadgeTone {
  text: string;
  bg: string;
  border: string;
}

export const APPLICATION_STATUS_TONE: Record<ApplicationStatus, BadgeTone> = {
  Applied: {
    text: PadmaColors.info,
    bg: PadmaColors.infoBg,
    border: PadmaColors.infoBorder,
  },
  Shortlisted: {
    text: PadmaColors.primaryTeal,
    bg: PadmaColors.tealTint,
    border: PadmaColors.borderStrong,
  },
  'Discussion Requested': {
    text: '#9A6B12',
    bg: PadmaColors.goldTint,
    border: PadmaColors.goldBorder,
  },
  'Discussion in Progress': {
    text: PadmaColors.info,
    bg: PadmaColors.infoBg,
    border: PadmaColors.infoBorder,
  },
  Selected: {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  'Offer Accepted': {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Joined: {
    text: PadmaColors.primaryTeal,
    bg: PadmaColors.tealTint,
    border: PadmaColors.borderStrong,
  },
  'Recruitment Confirmed': {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  'Payment Pending': {
    text: PadmaColors.warning,
    bg: PadmaColors.warningBg,
    border: PadmaColors.warningBorder,
  },
  'Payment Completed': {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Closed: {
    text: PadmaColors.textSecondary,
    bg: PadmaColors.surfaceAlt,
    border: PadmaColors.border,
  },
};

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, BadgeTone> = {
  Pending: {
    text: '#9A6B12',
    bg: PadmaColors.warningBg,
    border: PadmaColors.warningBorder,
  },
  Successful: {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Failed: {
    text: PadmaColors.error,
    bg: PadmaColors.errorBg,
    border: PadmaColors.errorBorder,
  },
  Refunded: {
    text: PadmaColors.info,
    bg: PadmaColors.infoBg,
    border: PadmaColors.infoBorder,
  },
};

export const VERIFICATION_STATUS_TONE: Record<
  VerificationStatus | DoctorAccountStatus,
  BadgeTone
> = {
  Verified: {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Approved: {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Pending: {
    text: '#9A6B12',
    bg: PadmaColors.warningBg,
    border: PadmaColors.warningBorder,
  },
  Rejected: {
    text: PadmaColors.error,
    bg: PadmaColors.errorBg,
    border: PadmaColors.errorBorder,
  },
  Suspended: {
    text: PadmaColors.error,
    bg: PadmaColors.errorBg,
    border: PadmaColors.errorBorder,
  },
};

export const VACANCY_STATUS_TONE: Record<VacancyStatus, BadgeTone> = {
  Active: {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Paused: {
    text: '#9A6B12',
    bg: PadmaColors.warningBg,
    border: PadmaColors.warningBorder,
  },
  Closed: {
    text: PadmaColors.textSecondary,
    bg: PadmaColors.surfaceAlt,
    border: PadmaColors.border,
  },
};

export const QUEUE_DECISION_TONE: Record<QueueDecision, BadgeTone> = {
  'In Review': {
    text: '#9A6B12',
    bg: PadmaColors.goldTint,
    border: PadmaColors.goldBorder,
  },
  Queued: {
    text: PadmaColors.textSecondary,
    bg: PadmaColors.surfaceAlt,
    border: PadmaColors.border,
  },
  Held: {
    text: PadmaColors.warning,
    bg: PadmaColors.warningBg,
    border: PadmaColors.warningBorder,
  },
  Approved: {
    text: PadmaColors.success,
    bg: PadmaColors.successBg,
    border: PadmaColors.successBorder,
  },
  Rejected: {
    text: PadmaColors.error,
    bg: PadmaColors.errorBg,
    border: PadmaColors.errorBorder,
  },
};
