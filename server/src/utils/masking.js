export function formatHospitalAnonymisedLabel(hospital) {
  const cleanType =
    (hospital.hospitalType || 'Multispeciality Hospital')
      .replace(/\s*\([^)]*\)/g, '')
      .trim() || 'Healthcare Facility';
  const place = [hospital.city?.trim(), hospital.state?.trim()].filter(Boolean).join(', ');
  return place ? `${cleanType} • ${place}` : cleanType;
}

export function calculateCommissionAmount(originalMaxSalary, finalAgreedSalary, ratePercent = 1) {
  const base = Math.max(Number(originalMaxSalary) || 0, Number(finalAgreedSalary) || 0);
  return Math.round((base * ratePercent) / 100);
}

/**
 * Strips private contact info from doctor records when returning them to hospitals,
 * unless an explicit doctor-approved disclosure consent exists.
 */
export function sanitizeDoctorForHospital(doctor, approvedConsent) {
  const obj = doctor.toObject ? doctor.toObject() : { ...doctor };
  if (approvedConsent && approvedConsent.status === 'Approved') {
    return {
      ...obj,
      email: approvedConsent.sharedFields?.includes('email') ? obj.email : '[Private]',
      phone: approvedConsent.sharedFields?.includes('phone') ? obj.phone : '[Private]',
    };
  }
  return {
    ...obj,
    fullName: `Candidate #${obj.anonymisedCode}`,
    email: '[Private until explicit consent]',
    phone: '[Private until explicit consent]',
  };
}

/**
 * Masks real hospital names & contact details when returning hospitals/vacancies to doctors,
 * unless explicit disclosure consent is approved.
 */
export function maskHospitalForDoctor(hospital, approvedConsent) {
  const obj = hospital.toObject ? hospital.toObject() : { ...hospital };
  if (approvedConsent && approvedConsent.status === 'Approved') {
    return obj;
  }
  const maskedLabel = formatHospitalAnonymisedLabel(obj);
  return {
    ...obj,
    name: maskedLabel,
    shortCode: 'HP',
    address: `${obj.city}, ${obj.state}`,
    contactPerson: 'Verified Hospital Team',
    officialEmail: '[Protected in-app communication]',
    officialPhone: '[Protected in-app communication]',
  };
}

export function maskVacancyForDoctor(vacancy, approvedHospitalIds = new Set()) {
  const obj = vacancy.toObject ? vacancy.toObject() : { ...vacancy };
  if (approvedHospitalIds.has(obj.hospitalId)) {
    return obj;
  }
  return {
    ...obj,
    hospitalName: obj.hospitalAnonymisedLabel,
  };
}
