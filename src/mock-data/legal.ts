import { LegalPolicyDoc, LegalPolicySlug } from '@/types';

export const LEGAL_POLICIES: Record<LegalPolicySlug, LegalPolicyDoc> = {
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice:
      'PROTOTYPE DRAFT: These terms are structured for product review and must be finalized by qualified Indian legal counsel prior to production launch.',
    sections: [
      {
        heading: '1. Platform Purpose & Scope',
        paragraphs: [
          'PadmaPath connects qualified medical doctors with verified hospitals and healthcare recruiters for permanent and locum engagements.',
          'PadmaPath is a technology-enabled recruitment facilitation platform and does not act as a medical employer, clinical licensing authority, or emergency medical service.',
        ],
      },
      {
        heading: '2. Eligibility & Account Integrity',
        paragraphs: [
          'Doctors must provide genuine academic qualifications and valid medical council registration details. Hospitals must provide valid institutional and clinical establishment details.',
          'PadmaPath may suspend or investigate accounts for false documentation, fraudulent activity, or misuse of platform communication tools, subject to fair notice and review procedures.',
        ],
      },
      {
        heading: '3. Acceptable Use & Patient Confidentiality',
        paragraphs: [
          'Users must not upload, transmit, or share confidential patient health records, identifiable patient data, or privileged clinical case files through PadmaPath.',
        ],
      },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice:
      'PROTOTYPE DRAFT: Structured with Indian DPDP Act principles in mind. Final legal text, DPO/Grievance Officer contact, and Store privacy URLs must be approved before production.',
    sections: [
      {
        heading: '1. Data We Collect & Purpose of Collection',
        paragraphs: [
          'Doctor Data: Name, professional qualifications, medical registration number, clinical experience, preferred locations, expected compensation, CV/certificates, and private contact details (phone and email). Collected solely to verify credentials and facilitate recruitment.',
          'Hospital Data: Institution name, address, verification documents, official contact person, and business phone/email. Collected to verify legitimate healthcare employers.',
          'Professional Documents & Communications: Uploaded CVs, certificates, in-app chat messages, and audio-only call metadata (timestamps and call duration; no call recording in Stage 1).',
          'Payment & Transaction Records: Commission invoices, billing records, and settlement statuses maintained for auditable financial accounting.',
        ],
      },
      {
        heading: '2. Privacy by Default & Controlled Disclosure',
        paragraphs: [
          'Doctor profiles are presented to verified hospitals in an anonymised format during initial review. Personal phone numbers and email addresses remain private by default.',
          'Personal contact details are never automatically unlocked or disclosed upon payment of a recruitment fee. Any external sharing requires an explicit, doctor-controlled consent step identifying the recipient hospital and purpose.',
        ],
      },
      {
        heading: '3. Data Security, Retention, Deletion & Grievance Contact',
        paragraphs: [
          'Stage 1 operates strictly with local in-memory mock data and no external database. Production systems will implement role-based access control, secure document storage, and defined retention schedules.',
          'Users may withdraw optional consent or initiate account deletion from Profile Settings. Grievance Officer (Draft Placeholder): grievance@padmapath.example.',
        ],
      },
    ],
  },
  'doctor-disclosure': {
    slug: 'doctor-disclosure',
    title: 'Doctor Terms & Data Sharing Disclosure',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice:
      'PROTOTYPE DRAFT: Prepared for Indian legal review. Designed to keep doctor personal contact information protected by default.',
    sections: [
      {
        heading: '1. Credential Accuracy & Conduct',
        paragraphs: [
          'Doctors are solely responsible for providing accurate professional, academic, and medical council registration information. Submitting forged certificates or invalid registrations may result in account suspension.',
          'Doctors must never share confidential patient records or identifiable patient details inside CVs, chats, or audio calls on PadmaPath.',
        ],
      },
      {
        heading: '2. Anonymised Profile Display & Contact Privacy',
        paragraphs: [
          'Your professional summary, specialization, experience, and qualifications may be displayed to verified hospitals in an anonymised format (e.g., Candidate #PP-DOC-4082).',
          'Your personal phone number and personal email address remain private by default and are NOT revealed to hospitals through chat, audio calls, or upon hospital fee payment.',
        ],
      },
      {
        heading: '3. Explicit Doctor-Controlled Disclosure',
        paragraphs: [
          'Any external sharing of your personal contact details requires a separate, informed, and explicit consent action by you, clearly identifying the receiving hospital, exact fields shared, and purpose. You may decline any disclosure request.',
        ],
      },
    ],
  },
  'hospital-terms': {
    slug: 'hospital-terms',
    title: 'Hospital Terms & Conditions',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice:
      'PROTOTYPE DRAFT: Penalty amounts, attribution window, and dispute mechanics are intentionally left for formal commercial & Indian legal review.',
    highlightedSection: {
      title: 'Platform Introduction and Non-Circumvention',
      body:
        'When a hospital discovers, reviews, contacts or begins recruitment discussions with a doctor through PadmaPath, the hospital agrees to report and process any resulting recruitment through the platform in accordance with the agreed recruitment-service terms.\n\nThe hospital must not deliberately shift the recruitment process outside PadmaPath, conceal a successful placement, or use another person or entity to avoid a commission that is contractually payable for a recruitment originating through PadmaPath.\n\nThis obligation applies only to recruitment relationships attributable to an introduction through PadmaPath under the agreed terms. It does not give PadmaPath ownership of a doctor’s identity, prevent a doctor from choosing employment, or authorise disclosure of personal information without permission.',
    },
    sections: [
      {
        heading: '1. Verification & Honest Vacancy Representation',
        paragraphs: [
          'Hospitals must provide genuine institutional details, valid clinical registration documents, and accurate vacancy, shift, and maximum salary disclosures.',
          'Doctor profiles must be used solely for genuine recruitment and must never be redistributed, scraped, or used to identify anonymised doctors through unauthorised means.',
        ],
      },
      {
        heading: '2. Honest Outcome Reporting & Commission Compliance',
        paragraphs: [
          'Hospitals must update recruitment outcomes honestly when a candidate is selected, accepts an offer, or joins, and must not manipulate statuses to evade agreed platform commission terms.',
          'Commission obligations apply strictly according to agreed contractual attribution rules (attribution duration and dispute procedures to be finalized in the commercial agreement).',
        ],
      },
      {
        heading: '3. Doctor Privacy & Fair Investigation',
        paragraphs: [
          'Hospitals must respect doctors’ privacy and consent choices and must not demand personal information unrelated to recruitment. PadmaPath may investigate or suspend accounts for deliberate circumvention or misuse following fair procedures and applicable Indian law.',
        ],
      },
    ],
  },
  'commission-policy': {
    slug: 'commission-policy',
    title: 'Recruitment & Commission Policy',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice:
      'PROTOTYPE DRAFT: Final payer party, eligible revenue scope, payment triggers, and refund schedules remain subject to legal and commercial sign-off.',
    sections: [
      {
        heading: '1. Nature of the Recruitment-Service Fee',
        paragraphs: [
          'The PadmaPath commission is strictly a recruitment-service facilitation fee — NEVER a fee to purchase, unlock, or disclose a doctor’s personal phone number or email address.',
        ],
      },
      {
        heading: '2. Commission Formula (Planned 1%)',
        paragraphs: [
          'Planned Formula: Commission = 1% × MAX(Original Maximum Salary, Final Agreed Salary).',
          'Illustrative Example: Original Maximum Salary ₹1,00,000 and Final Agreed Salary ₹1,20,000 yields a planned commission of ₹1,200. Both salary fields are recorded separately.',
        ],
      },
      {
        heading: '3. Separation of Confirmation & Payment & Auditability',
        paragraphs: [
          'Recruitment Confirmed and Payment Completed are strictly separate statuses. Super Admin verifies recruitment via the hospital’s registered business contact.',
          'Exact payer designation, payment trigger, refund criteria, and App Store / Google Play billing compliance will be finalized before Stage 2 live billing.',
        ],
      },
    ],
  },
  'communication-policy': {
    slug: 'communication-policy',
    title: 'Communication Policy',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice: 'PROTOTYPE DRAFT: Audio-only scope and privacy-preserving messaging guidelines.',
    sections: [
      {
        heading: '1. In-App Chat & Audio-Only Calls',
        paragraphs: [
          'All recruitment discussions take place via in-app chat and audio-only calls. Video calls and call recording are outside the current scope.',
          'Personal phone numbers and email addresses are never displayed in chat headers, message bubbles, or call screens.',
        ],
      },
      {
        heading: '2. Professional Conduct',
        paragraphs: [
          'Participants must maintain professional medical etiquette and refrain from soliciting off-platform contact details to circumvent platform policies or sharing patient data.',
        ],
      },
    ],
  },
  'account-deletion': {
    slug: 'account-deletion',
    title: 'Account Deletion & Data Retention Policy',
    version: 'v1.0-draft-IN',
    lastUpdated: 'December 2026 (Draft for Indian Legal Review)',
    draftNotice: 'PROTOTYPE DRAFT: Prepared for Apple App Store and Google Play account-deletion compliance.',
    sections: [
      {
        heading: '1. Self-Service Account Deletion',
        paragraphs: [
          'Doctors and Hospitals can request account deletion directly inside Profile Settings. In Stage 1, submitting a deletion request simulates immediate deactivation and logs the consent/deletion audit event.',
        ],
      },
      {
        heading: '2. Statutory & Audit Retention',
        paragraphs: [
          'Completed financial commission invoices, consent records, and anti-circumvention audit logs may be retained for statutory tax and legal compliance durations in accordance with Indian law, while personal profile fields are purged or anonymised.',
        ],
      },
    ],
  },
};

export const DOCTOR_MANDATORY_CHECKBOX_TEXT =
  'I have read and understood the Doctor Terms & Conditions, Privacy Policy and Doctor Data Sharing Disclosure. I understand that my professional profile may be shared with verified recruiters in anonymised form and that my personal contact details will remain private unless I separately authorise their disclosure.';

export const HOSPITAL_MANDATORY_CHECKBOX_TEXT =
  'I have read and agree to the Hospital Terms & Conditions, Privacy Policy and Recruitment Commission Policy. I understand that recruitment resulting from introductions made through PadmaPath must be reported and handled according to the agreed platform commission terms. I agree not to deliberately circumvent the platform to avoid an applicable recruitment commission.';
