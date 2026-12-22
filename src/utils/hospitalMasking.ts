import {
  Application,
  ContactDisclosureConsent,
  Hospital,
  UserRole,
} from '@/types';

export interface HospitalPresentation {
  displayName: string;
  shortCode: string | null;
  isMasked: boolean;
  verified: boolean;
}

/**
 * Formats a hospital's doctor-facing masked identity using its hospital type
 * and district/city + state (e.g. "Multispeciality Hospital • Bengaluru, Karnataka"),
 * without exposing the hospital's name, initials, or numeric IDs.
 */
export function formatHospitalAnonymisedLabel(
  hospital: Pick<Hospital, 'hospitalType' | 'city' | 'state'>
): string {
  const cleanType = hospital.hospitalType.replace(/\s*\([^)]*\)/g, '').trim() || 'Healthcare Facility';
  const place = [hospital.city?.trim(), hospital.state?.trim()].filter(Boolean).join(', ');
  return place ? `${cleanType} • ${place}` : cleanType;
}

export function isHospitalDisclosedToDoctor(params: {
  hospitalId: string;
  doctorId?: string;
  applications?: Application[];
  disclosureConsents?: ContactDisclosureConsent[];
}): boolean {
  const { hospitalId, doctorId, disclosureConsents = [] } = params;
  if (!doctorId) return false;
  return disclosureConsents.some(
    (c) =>
      c.hospitalId === hospitalId &&
      c.doctorId === doctorId &&
      c.status === 'Approved'
  );
}

export function getDisclosedHospitalIdsForDoctor(
  doctorId: string | undefined,
  disclosureConsents: ContactDisclosureConsent[]
): Set<string> {
  const set = new Set<string>();
  if (!doctorId) return set;
  for (const c of disclosureConsents) {
    if (c.doctorId === doctorId && c.status === 'Approved') {
      set.add(c.hospitalId);
    }
  }
  return set;
}

export function getHospitalPresentation(params: {
  hospitalId: string;
  hospitals: Hospital[];
  viewerRole: UserRole | null;
  doctorId?: string;
  applications?: Application[];
  disclosureConsents?: ContactDisclosureConsent[];
  fallbackAnonymisedLabel?: string;
}): HospitalPresentation {
  const {
    hospitalId,
    hospitals,
    viewerRole,
    doctorId,
    applications,
    disclosureConsents,
    fallbackAnonymisedLabel,
  } = params;

  const hosp = hospitals.find((h) => h.id === hospitalId);
  if (!hosp) {
    return {
      displayName: fallbackAnonymisedLabel ?? 'Multispeciality Hospital',
      shortCode: null,
      isMasked: viewerRole !== 'hospital' && viewerRole !== 'admin',
      verified: true,
    };
  }

  if (viewerRole === 'hospital' || viewerRole === 'admin') {
    return {
      displayName: hosp.name,
      shortCode: hosp.shortCode,
      isMasked: false,
      verified: hosp.verificationStatus === 'Verified',
    };
  }

  const disclosed = isHospitalDisclosedToDoctor({
    hospitalId,
    doctorId,
    applications,
    disclosureConsents,
  });

  if (disclosed) {
    return {
      displayName: hosp.name,
      shortCode: hosp.shortCode,
      isMasked: false,
      verified: hosp.verificationStatus === 'Verified',
    };
  }

  return {
    displayName: formatHospitalAnonymisedLabel(hosp),
    shortCode: null,
    isMasked: true,
    verified: hosp.verificationStatus === 'Verified',
  };
}

/**
 * Presentation-layer sanitizer for any doctor-facing copy (timelines, messages, notifications, attachment names)
 * so real hospital names or brand prefixes never leak prior to authorised disclosure.
 */
export function sanitizeDoctorFacingText(
  text: string,
  hospitals: Hospital[],
  disclosedHospitalIds?: Set<string>
): string {
  let result = text;
  for (const hosp of hospitals) {
    if (disclosedHospitalIds?.has(hosp.id)) continue;
    const maskedLabel = formatHospitalAnonymisedLabel(hosp);
    const shortTag = hosp.hospitalType.replace(/\s*\([^)]*\)/g, '').trim();
    const patterns: [RegExp, string][] = [
      [new RegExp(escapeRegExp(hosp.name), 'gi'), maskedLabel],
      [new RegExp(escapeRegExp(hosp.name.replace(/\s+(Hospital|Institute|Medical Center)$/i, '')), 'gi'), maskedLabel],
      [new RegExp(hosp.name.split(' ').slice(0, 2).join(''), 'gi'), 'Hospital'],
      [new RegExp(`Verified Hospital #${escapeRegExp(hosp.anonymisedCode)}`, 'gi'), maskedLabel],
      [new RegExp(`Hospital #${escapeRegExp(hosp.anonymisedCode)}`, 'gi'), maskedLabel],
      [new RegExp(`#${escapeRegExp(hosp.anonymisedCode)}`, 'gi'), shortTag],
      [new RegExp(escapeRegExp(hosp.anonymisedCode.replace(/-/g, '_')), 'gi'), 'Hospital'],
    ];
    for (const [regex, replacement] of patterns) {
      result = result.replace(regex, replacement);
    }
  }
  return result;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
