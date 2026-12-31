import mongoose from 'mongoose';

const { Schema } = mongoose;

const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['doctor', 'hospital', 'admin'], required: true },
    displayName: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Suspended', 'Pending'], default: 'Active' },
    assignedSubAdminId: String,
    createdAt: String,
  },
  { timestamps: true }
);

const DocumentAssetSchema = new Schema(
  {
    id: String,
    name: String,
    type: String,
    sizeLabel: String,
    uploadedAt: String,
    verified: Boolean,
  },
  { _id: false }
);

const QualificationEntrySchema = new Schema(
  {
    id: String,
    degree: String,
    institution: String,
    location: String,
    year: String,
    isHighest: Boolean,
  },
  { _id: false }
);

const EmploymentEntrySchema = new Schema(
  {
    id: String,
    roleTitle: String,
    organization: String,
    location: String,
    startDate: String,
    endDate: String,
    isCurrent: Boolean,
  },
  { _id: false }
);

const AcademicEntrySchema = new Schema(
  {
    id: String,
    title: String,
    subtitle: String,
    yearOrPeriod: String,
    description: String,
  },
  { _id: false }
);

const DoctorSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, unique: true },
    anonymisedCode: { type: String, required: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    whatsappNumber: { type: String, default: '' },
    gender: { type: String, default: '' },
    dateOfBirth: { type: String, default: '' },
    address: { type: String, default: '' },
    permanentLocation: { type: String, default: '' },
    careerStatus: { type: String, default: 'Exploring PadmaPath' },
    medicalCouncil: { type: String, default: '' },
    medicalRegistrationNumber: { type: String, default: '' },
    specialization: { type: String, default: '' },
    qualifications: { type: [String], default: [] },
    qualificationEntries: { type: [QualificationEntrySchema], default: [] },
    employmentHistory: { type: [EmploymentEntrySchema], default: [] },
    skills: { type: [String], default: [] },
    researchItems: { type: [AcademicEntrySchema], default: [] },
    publications: { type: [AcademicEntrySchema], default: [] },
    presentations: { type: [AcademicEntrySchema], default: [] },
    achievements: { type: [AcademicEntrySchema], default: [] },
    managementExperience: { type: [AcademicEntrySchema], default: [] },
    teachingExperience: { type: [AcademicEntrySchema], default: [] },
    yearsOfExperience: { type: Number, default: 0 },
    currentLocation: { type: String, default: '' },
    preferredLocations: { type: [String], default: [] },
    expectedSalary: { type: Number, default: 0 },
    employmentPreference: { type: String, enum: ['Permanent', 'Locum', 'Both'], default: 'Both' },
    biography: { type: String, default: '' },
    cvDocument: { type: DocumentAssetSchema, default: null },
    certificates: { type: [DocumentAssetSchema], default: [] },
    accountStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Suspended'],
      default: 'Approved',
    },
    joinedAt: String,
  },
  { timestamps: true }
);

const HospitalSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, required: true, unique: true },
    anonymisedCode: { type: String, required: true },
    name: { type: String, required: true },
    shortCode: { type: String, required: true },
    address: { type: String, default: '' },
    city: { type: String, required: true },
    state: { type: String, required: true },
    hospitalType: { type: String, default: 'Multispeciality Hospital' },
    contactPerson: { type: String, required: true },
    officialEmail: { type: String, required: true },
    officialPhone: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected', 'Suspended'],
      default: 'Pending',
    },
    registrationDocuments: { type: [DocumentAssetSchema], default: [] },
    referralCodeUsed: String,
    assignedSubAdminId: String,
    createdAt: String,
  },
  { timestamps: true }
);

const VacancySchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    hospitalId: { type: String, required: true },
    hospitalName: { type: String, required: true },
    hospitalAnonymisedLabel: { type: String, required: true },
    hospitalVerified: { type: Boolean, default: false },
    jobTitle: { type: String, required: true },
    specialization: { type: String, required: true },
    requiredQualification: { type: String, default: '' },
    experienceRequired: { type: String, default: '' },
    location: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    employmentType: { type: String, enum: ['Permanent', 'Locum'], default: 'Permanent' },
    maximumSalary: { type: Number, required: true },
    shiftInformation: { type: String, default: '' },
    jobDescription: { type: String, required: true },
    benefits: { type: [String], default: [] },
    numberOfOpenings: { type: Number, default: 1 },
    applicationDeadline: { type: String, required: true },
    status: { type: String, enum: ['Active', 'Paused', 'Closed'], default: 'Active' },
    createdAt: String,
  },
  { timestamps: true }
);

const ApplicationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    vacancyId: { type: String, required: true },
    hospitalId: { type: String, required: true },
    doctorId: { type: String, required: true },
    anonymisedDoctorLabel: { type: String, required: true },
    status: { type: String, default: 'Applied' },
    queuePosition: { type: Number, default: 1 },
    queueDecision: { type: String, default: 'In Review' },
    holdReason: String,
    rejectionReason: String,
    coverNote: { type: String, default: '' },
    appliedAt: String,
    updatedAt: String,
    offerDetails: {
      offeredSalary: Number,
      joiningDate: String,
      employmentType: String,
      notes: String,
      recordedAt: String,
    },
    finalAgreedSalary: Number,
    timeline: {
      type: [
        {
          status: String,
          timestamp: String,
          actor: String,
          note: String,
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

const ConversationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    applicationId: { type: String, required: true },
    vacancyId: { type: String, required: true },
    doctorId: { type: String, required: true },
    hospitalId: { type: String, required: true },
    doctorDisplayLabel: String,
    hospitalDisplayName: String,
    vacancyTitle: String,
    lastMessage: String,
    lastMessageTime: String,
    unreadDoctor: { type: Number, default: 0 },
    unreadHospital: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const MessageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    conversationId: { type: String, required: true },
    senderRole: String,
    senderLabel: String,
    body: String,
    attachment: {
      name: String,
      sizeLabel: String,
      kind: String,
    },
    timestamp: String,
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const CallRecordSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    conversationId: String,
    participantLabel: String,
    roleContext: String,
    direction: String,
    durationLabel: String,
    timestamp: String,
    mode: { type: String, default: 'Audio Only' },
  },
  { timestamps: true }
);

const DisclosureConsentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    doctorId: String,
    hospitalId: String,
    hospitalName: String,
    purpose: String,
    sharedFields: [String],
    status: { type: String, enum: ['Pending', 'Approved', 'Declined'], default: 'Pending' },
    requestedAt: String,
    respondedAt: String,
  },
  { timestamps: true }
);

const RecruitmentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    applicationId: String,
    vacancyId: String,
    hospitalId: String,
    hospitalName: String,
    doctorId: String,
    doctorAnonymisedCode: String,
    doctorNameForAdmin: String,
    jobTitle: String,
    employmentType: String,
    originalMaximumSalary: Number,
    finalAgreedSalary: Number,
    commissionRate: Number,
    calculatedCommission: Number,
    recruitmentConfirmed: { type: Boolean, default: false },
    hospitalContactVerified: { type: Boolean, default: false },
    adminVerificationNote: String,
    confirmedAt: String,
    paymentId: String,
    paymentStatus: { type: String, default: 'Pending' },
  },
  { timestamps: true }
);

const CommissionSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    recruitmentId: String,
    hospitalName: String,
    jobTitle: String,
    originalMaximumSalary: Number,
    finalAgreedSalary: Number,
    ratePercent: Number,
    amount: Number,
    status: String,
    createdAt: String,
  },
  { timestamps: true }
);

const PaymentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    recruitmentId: String,
    commissionId: String,
    hospitalId: String,
    hospitalName: String,
    invoiceNumber: String,
    amount: Number,
    status: String,
    payerLabel: String,
    paymentTriggerNote: String,
    createdAt: String,
    updatedAt: String,
  },
  { timestamps: true }
);

const ConsentRecordSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: String,
    role: String,
    policyName: String,
    policyVersion: String,
    accepted: Boolean,
    timestamp: String,
    consentPurpose: String,
  },
  { timestamps: true }
);

const NotificationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    targetRole: String,
    targetUserId: String,
    type: String,
    title: String,
    message: String,
    timestamp: String,
    read: { type: Boolean, default: false },
    routeHint: String,
    relatedId: String,
  },
  { timestamps: true }
);

const AuditLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    actorRole: String,
    actorEmail: String,
    action: String,
    entityType: String,
    entityId: String,
    summary: String,
    timestamp: String,
  },
  { timestamps: true }
);

const PlatformSettingsSchema = new Schema(
  {
    id: { type: String, required: true, unique: true },
    specializations: [String],
    locations: [String],
    commissionConfig: {
      ratePercent: Number,
      formulaLabel: String,
      payerPolicyLabel: String,
      eligibleRevenueRule: String,
      subAdminSplitSuperAdmin: Number,
      subAdminSplitAgent: Number,
    },
    savedVacancyIdsByUser: { type: Map, of: [String], default: {} },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model('User', UserSchema);
export const DoctorModel = mongoose.model('Doctor', DoctorSchema);
export const HospitalModel = mongoose.model('Hospital', HospitalSchema);
export const VacancyModel = mongoose.model('Vacancy', VacancySchema);
export const ApplicationModel = mongoose.model('Application', ApplicationSchema);
export const ConversationModel = mongoose.model('Conversation', ConversationSchema);
export const MessageModel = mongoose.model('Message', MessageSchema);
export const CallRecordModel = mongoose.model('CallRecord', CallRecordSchema);
export const DisclosureConsentModel = mongoose.model('DisclosureConsent', DisclosureConsentSchema);
export const RecruitmentModel = mongoose.model('Recruitment', RecruitmentSchema);
export const CommissionModel = mongoose.model('Commission', CommissionSchema);
export const PaymentModel = mongoose.model('Payment', PaymentSchema);
export const ConsentRecordModel = mongoose.model('ConsentRecord', ConsentRecordSchema);
export const NotificationModel = mongoose.model('Notification', NotificationSchema);
export const AuditLogModel = mongoose.model('AuditLog', AuditLogSchema);
export const PlatformSettingsModel = mongoose.model('PlatformSettings', PlatformSettingsSchema);
