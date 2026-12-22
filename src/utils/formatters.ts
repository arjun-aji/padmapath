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

export function computeDoctorCompleteness(doc: Doctor): number {
  let score = 0;
  if (doc.fullName.trim()) score += 10;
  if (doc.email.trim() && doc.phone.trim()) score += 10;
  if (doc.medicalRegistrationNumber.trim()) score += 10;
  if (doc.specialization.trim()) score += 10;
  if (doc.qualifications.length > 0) score += 10;
  if (doc.yearsOfExperience > 0) score += 10;
  if (doc.currentLocation.trim() && doc.preferredLocations.length > 0) score += 10;
  if (doc.expectedSalary > 0 && doc.employmentPreference) score += 10;
  if (doc.biography.trim()) score += 5;
  if (doc.cvDocument) score += 10;
  if (doc.certificates.length > 0) score += 5;
  return Math.min(100, score);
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
