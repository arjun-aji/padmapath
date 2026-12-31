import express from 'express';

import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  ApplicationModel,
  AuditLogModel,
  CallRecordModel,
  CommissionModel,
  ConsentRecordModel,
  ConversationModel,
  DisclosureConsentModel,
  DoctorModel,
  HospitalModel,
  MessageModel,
  NotificationModel,
  PaymentModel,
  PlatformSettingsModel,
  RecruitmentModel,
  UserModel,
  VacancyModel,
} from '../models/index.js';
import {
  calculateCommissionAmount,
  formatHospitalAnonymisedLabel,
  isDoctorProfileComplete,
  maskHospitalForDoctor,
  maskVacancyForDoctor,
  sanitizeDoctorForHospital,
} from '../utils/masking.js';

const router = express.Router();

const nowDate = () => new Date().toISOString().slice(0, 10);
const nowAudit = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

async function getSettings() {
  return (
    (await PlatformSettingsModel.findOne({ id: 'global-settings' })) || {
      specializations: [],
      locations: [],
      commissionConfig: {
        ratePercent: 1,
        formulaLabel: '1% × MAX(Original Maximum Salary, Final Agreed Salary)',
        payerPolicyLabel: 'Pending Final Legal & Commercial Confirmation',
        eligibleRevenueRule: 'Calculated on higher of max or agreed salary',
        subAdminSplitSuperAdmin: 60,
        subAdminSplitAgent: 40,
      },
      savedVacancyIdsByUser: new Map(),
    }
  );
}

router.get('/bootstrap', requireAuth, async (req, res) => {
  try {
    const { id: userId, role } = req.user;
    const settings = await getSettings();
    const savedMap = settings.savedVacancyIdsByUser || new Map();
    const savedVacancyIds =
      typeof savedMap.get === 'function' ? savedMap.get(userId) || [] : savedMap[userId] || [];

    const [
      meUser,
      allUsers,
      rawDoctors,
      rawHospitals,
      allVacancies,
      allApplications,
      allConversations,
      allMessages,
      allCalls,
      allDisclosures,
      allRecruitments,
      allCommissions,
      allPayments,
      allNotifications,
      allConsents,
      allAuditLogs,
    ] = await Promise.all([
      UserModel.findOne({ id: userId }).lean(),
      UserModel.find({}, { id: 1 }).lean(),
      DoctorModel.find().lean(),
      HospitalModel.find().lean(),
      VacancyModel.find().sort({ createdAt: -1 }).lean(),
      ApplicationModel.find().sort({ updatedAt: -1 }).lean(),
      ConversationModel.find().lean(),
      MessageModel.find().lean(),
      CallRecordModel.find().lean(),
      DisclosureConsentModel.find().lean(),
      RecruitmentModel.find().lean(),
      CommissionModel.find().lean(),
      PaymentModel.find().lean(),
      NotificationModel.find().sort({ _id: -1 }).lean(),
      ConsentRecordModel.find().lean(),
      AuditLogModel.find().sort({ _id: -1 }).lean(),
    ]);

    if (!meUser || meUser.status === 'Suspended') {
      return res.status(401).json({ error: 'Session is no longer valid.' });
    }

    const activeUserIds = new Set(allUsers.map((u) => u.id));
    const allDoctors = rawDoctors.filter(
      (d) => !String(d.userId || '').startsWith('user-') || activeUserIds.has(d.userId)
    );
    const allHospitals = rawHospitals.filter(
      (h) => !String(h.userId || '').startsWith('user-') || activeUserIds.has(h.userId)
    );

    const currentUser = {
      id: meUser.id,
      email: meUser.email,
      role: meUser.role,
      displayName: meUser.displayName,
      status: meUser.status,
      createdAt: meUser.createdAt,
    };

    if (role === 'doctor') {
      const me = allDoctors.find((d) => d.userId === userId) || null;
      const myDisclosures = me ? allDisclosures.filter((d) => d.doctorId === me.id) : [];
      const approvedHospitalIds = new Set(
        myDisclosures.filter((d) => d.status === 'Approved').map((d) => d.hospitalId)
      );
      const consentByHosp = new Map(myDisclosures.map((d) => [d.hospitalId, d]));

      const maskedHospitals = allHospitals.map((h) =>
        maskHospitalForDoctor(h, consentByHosp.get(h.id))
      );
      const profileComplete = isDoctorProfileComplete(me);
      const maskedVacancies = profileComplete
        ? allVacancies.map((v) => maskVacancyForDoctor(v, approvedHospitalIds))
        : [];
      const myApps = me ? allApplications.filter((a) => a.doctorId === me.id) : [];
      const myConvs = me ? allConversations.filter((c) => c.doctorId === me.id) : [];
      const convIds = new Set(myConvs.map((c) => c.id));
      const myMsgs = allMessages.filter((m) => convIds.has(m.conversationId));
      const myCalls = allCalls.filter((c) => c.roleContext === 'doctor' && convIds.has(c.conversationId));
      const myNotifs = allNotifications.filter(
        (n) => n.targetRole === 'doctor' && (!n.targetUserId || n.targetUserId === userId)
      );

      return res.json({
        currentUser,
        doctors: me ? [me] : [],
        currentDoctor: me,
        hospitals: maskedHospitals,
        vacancies: maskedVacancies,
        applications: myApps,
        conversations: myConvs,
        messages: myMsgs,
        callHistory: myCalls,
        disclosureConsents: myDisclosures,
        recruitments: [],
        commissions: [],
        payments: [],
        notifications: myNotifs,
        consentRecords: allConsents.filter((c) => c.userId === userId),
        auditLogs: [],
        savedVacancyIds,
        specializations: settings.specializations,
        locations: settings.locations,
        commissionConfig: settings.commissionConfig,
      });
    }

    if (role === 'hospital') {
      const meHosp = allHospitals.find((h) => h.userId === userId) || null;
      const myDisclosures = meHosp ? allDisclosures.filter((d) => d.hospitalId === meHosp.id) : [];
      const consentByDoc = new Map(myDisclosures.map((d) => [d.doctorId, d]));
      const sanitizedDoctors = allDoctors.map((d) =>
        sanitizeDoctorForHospital(d, consentByDoc.get(d.id))
      );
      const myApps = meHosp ? allApplications.filter((a) => a.hospitalId === meHosp.id) : [];
      const myConvs = meHosp ? allConversations.filter((c) => c.hospitalId === meHosp.id) : [];
      const convIds = new Set(myConvs.map((c) => c.id));
      const myMsgs = allMessages.filter((m) => convIds.has(m.conversationId));
      const myCalls = allCalls.filter((c) => c.roleContext === 'hospital' && convIds.has(c.conversationId));
      const myRecs = meHosp ? allRecruitments.filter((r) => r.hospitalId === meHosp.id) : [];
      const myPays = meHosp ? allPayments.filter((p) => p.hospitalId === meHosp.id) : [];
      const recIds = new Set(myRecs.map((r) => r.id));
      const myComms = allCommissions.filter((c) => recIds.has(c.recruitmentId));
      const myNotifs = allNotifications.filter(
        (n) => n.targetRole === 'hospital' && (!n.targetUserId || n.targetUserId === userId)
      );

      return res.json({
        currentUser,
        doctors: sanitizedDoctors,
        hospitals: meHosp ? [meHosp] : [],
        currentHospital: meHosp,
        vacancies: allVacancies,
        applications: myApps,
        conversations: myConvs,
        messages: myMsgs,
        callHistory: myCalls,
        disclosureConsents: myDisclosures,
        recruitments: myRecs,
        commissions: myComms,
        payments: myPays,
        notifications: myNotifs,
        consentRecords: allConsents.filter((c) => c.userId === userId),
        auditLogs: [],
        savedVacancyIds,
        specializations: settings.specializations,
        locations: settings.locations,
        commissionConfig: settings.commissionConfig,
      });
    }

    // Admin gets full governance view
    return res.json({
      currentUser,
      doctors: allDoctors,
      hospitals: allHospitals,
      vacancies: allVacancies,
      applications: allApplications,
      conversations: allConversations,
      messages: allMessages,
      callHistory: allCalls,
      disclosureConsents: allDisclosures,
      recruitments: allRecruitments,
      commissions: allCommissions,
      payments: allPayments,
      notifications: allNotifications.filter((n) => n.targetRole === 'admin'),
      consentRecords: allConsents,
      auditLogs: allAuditLogs,
      savedVacancyIds,
      specializations: settings.specializations,
      locations: settings.locations,
      commissionConfig: settings.commissionConfig,
    });
  } catch (err) {
    console.error('Bootstrap error:', err);
    return res.status(500).json({ error: 'Failed to load workspace data.' });
  }
});

// Doctor profile & documents (optional)
router.patch('/doctor/profile', requireAuth, requireRole('doctor'), async (req, res) => {
  const payload = { ...req.body };
  if (Array.isArray(payload.qualificationEntries) && !Array.isArray(payload.qualifications)) {
    payload.qualifications = payload.qualificationEntries
      .map((q) => String(q.degree || '').trim())
      .filter(Boolean);
  }
  if (typeof payload.permanentLocation === 'string' && payload.permanentLocation.trim() && !payload.currentLocation) {
    payload.currentLocation = payload.permanentLocation.trim();
  }
  const updated = await DoctorModel.findOneAndUpdate(
    { userId: req.user.id },
    { $set: payload },
    { new: true }
  );
  return res.json({ doctor: updated });
});

router.post('/doctor/documents', requireAuth, requireRole('doctor'), async (req, res) => {
  const docAsset = req.body;
  const doctor = await DoctorModel.findOne({ userId: req.user.id });
  if (!doctor) return res.status(404).json({ error: 'Doctor profile not found' });
  if (docAsset.type === 'CV') {
    doctor.cvDocument = docAsset;
  } else {
    doctor.certificates.unshift(docAsset);
  }
  await doctor.save();
  return res.json({ doctor });
});

router.delete('/doctor/documents/:certId', requireAuth, requireRole('doctor'), async (req, res) => {
  const doctor = await DoctorModel.findOne({ userId: req.user.id });
  if (!doctor) return res.status(404).json({ error: 'Doctor profile not found' });
  doctor.certificates = doctor.certificates.filter((c) => c.id !== req.params.certId);
  await doctor.save();
  return res.json({ doctor });
});

// Save / unsave vacancy
router.post('/vacancies/:id/toggle-save', requireAuth, async (req, res) => {
  const settings = await PlatformSettingsModel.findOne({ id: 'global-settings' });
  if (!settings) return res.json({ savedVacancyIds: [] });
  const current = settings.savedVacancyIdsByUser.get(req.user.id) || [];
  const next = current.includes(req.params.id)
    ? current.filter((v) => v !== req.params.id)
    : [req.params.id, ...current];
  settings.savedVacancyIdsByUser.set(req.user.id, next);
  await settings.save();
  return res.json({ savedVacancyIds: next });
});

// Hospital profile
router.patch('/hospital/profile', requireAuth, requireRole('hospital'), async (req, res) => {
  const updated = await HospitalModel.findOneAndUpdate(
    { userId: req.user.id },
    { $set: req.body },
    { new: true }
  );
  return res.json({ hospital: updated });
});

// Vacancies CRUD (Hospital)
router.post('/vacancies', requireAuth, requireRole('hospital'), async (req, res) => {
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  if (!hospital) return res.status(404).json({ error: 'Hospital profile not found' });

  const newVac = await VacancyModel.create({
    ...req.body,
    id: `vac-${Date.now()}`,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    hospitalAnonymisedLabel: formatHospitalAnonymisedLabel(hospital),
    hospitalVerified: hospital.verificationStatus === 'Verified',
    createdAt: nowDate(),
  });
  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'hospital',
    actorEmail: req.user.email,
    action: 'VACANCY_CREATED',
    entityType: 'Vacancy',
    entityId: newVac.id,
    summary: `Created vacancy: ${newVac.jobTitle}`,
    timestamp: nowAudit(),
  });
  return res.status(201).json({ vacancy: newVac });
});

router.patch('/vacancies/:id', requireAuth, requireRole('hospital'), async (req, res) => {
  const updated = await VacancyModel.findOneAndUpdate(
    { id: req.params.id },
    { $set: req.body },
    { new: true }
  );
  return res.json({ vacancy: updated });
});

router.patch('/vacancies/:id/status', requireAuth, requireRole('hospital'), async (req, res) => {
  const updated = await VacancyModel.findOneAndUpdate(
    { id: req.params.id },
    { $set: { status: req.body.status } },
    { new: true }
  );
  return res.json({ vacancy: updated });
});

// Doctor applies anonymously
router.post('/vacancies/:id/apply', requireAuth, requireRole('doctor'), async (req, res) => {
  const doctor = await DoctorModel.findOne({ userId: req.user.id });
  const vacancy = await VacancyModel.findOne({ id: req.params.id });
  if (!doctor || !vacancy) return res.status(404).json({ error: 'Doctor or vacancy not found' });
  if (!isDoctorProfileComplete(doctor)) {
    return res.status(403).json({
      error:
        'Please complete your full doctor profile (Permanent Location, Specialization, Qualifications, Skills, and Experience) before viewing or applying to vacancies.',
    });
  }

  const existing = await ApplicationModel.find({ vacancyId: vacancy.id });
  const nextPos = existing.reduce((max, a) => Math.max(max, a.queuePosition), 0) + 1;
  const hasActive = existing.some(
    (a) => a.queueDecision === 'In Review' || a.queueDecision === 'Held'
  );

  const app = await ApplicationModel.create({
    id: `app-${Date.now()}`,
    vacancyId: vacancy.id,
    hospitalId: vacancy.hospitalId,
    doctorId: doctor.id,
    anonymisedDoctorLabel: `Candidate #${doctor.anonymisedCode}`,
    status: 'Applied',
    queuePosition: nextPos,
    queueDecision: hasActive ? 'Queued' : 'In Review',
    coverNote: String(req.body?.coverNote || '').trim() || 'Submitted anonymised profile via PadmaPath.',
    appliedAt: nowDate(),
    updatedAt: nowDate(),
    timeline: [
      {
        status: 'Applied',
        timestamp: 'Just now',
        actor: `Candidate #${doctor.anonymisedCode}`,
        note: `Anonymised profile placed at queue position #${nextPos}.`,
      },
    ],
  });

  const hosp = await HospitalModel.findOne({ id: vacancy.hospitalId });
  await NotificationModel.create({
    id: `notif-${Date.now()}`,
    targetRole: 'hospital',
    targetUserId: hosp?.userId,
    type: 'status_update',
    title: `New Anonymised Applicant (#${nextPos})`,
    message: `Candidate #${doctor.anonymisedCode} applied for ${vacancy.jobTitle}.`,
    timestamp: 'Just now',
    read: false,
    routeHint: '/(hospital)/applicants',
    relatedId: app.id,
  });

  return res.status(201).json({ application: app });
});

// Hospital sequential queue decision (reject | hold | approve)
router.post('/applications/:id/queue-decision', requireAuth, requireRole('hospital'), async (req, res) => {
  const { decision, reason } = req.body || {};
  const app = await ApplicationModel.findOne({ id: req.params.id });
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  if (!app || !hospital) return res.status(404).json({ error: 'Application not found' });

  const maskedHospLabel = formatHospitalAnonymisedLabel(hospital);
  const doctor = await DoctorModel.findOne({ id: app.doctorId });

  if (decision === 'hold') {
    app.queueDecision = 'Held';
    app.holdReason = reason || 'Pending department head review';
    app.updatedAt = nowDate();
    await app.save();
    return res.json({ application: app });
  }

  if (decision === 'reject') {
    app.queueDecision = 'Rejected';
    app.status = 'Closed';
    app.rejectionReason = reason || 'Not aligned with shift requirements';
    app.updatedAt = nowDate();
    app.timeline.push({
      status: 'Closed',
      timestamp: 'Just now',
      actor: maskedHospLabel,
      note: `Applicant rejected in queue (${app.rejectionReason}). Next eligible applicant released.`,
    });
    await app.save();

    const nextQueued = await ApplicationModel.findOne({
      vacancyId: app.vacancyId,
      queueDecision: 'Queued',
    }).sort({ queuePosition: 1 });
    if (nextQueued) {
      nextQueued.queueDecision = 'In Review';
      await nextQueued.save();
    }

    await NotificationModel.create({
      id: `notif-${Date.now()}`,
      targetRole: 'doctor',
      targetUserId: doctor?.userId,
      type: 'status_update',
      title: `Application Closed • ${maskedHospLabel}`,
      message: `${maskedHospLabel} closed your application after queue review.`,
      timestamp: 'Just now',
      read: false,
      routeHint: '/(doctor)/applications',
      relatedId: app.id,
    });
    return res.json({ application: app, unlockedId: nextQueued?.id || null });
  }

  if (decision === 'approve') {
    app.queueDecision = 'Approved';
    app.status = 'Shortlisted';
    app.updatedAt = nowDate();
    app.timeline.push({
      status: 'Shortlisted',
      timestamp: 'Just now',
      actor: maskedHospLabel,
      note: 'Approved in sequential review queue and Shortlisted.',
    });
    await app.save();

    const nextQueued = await ApplicationModel.findOne({
      vacancyId: app.vacancyId,
      queueDecision: 'Queued',
    }).sort({ queuePosition: 1 });
    if (nextQueued) {
      nextQueued.queueDecision = 'In Review';
      await nextQueued.save();
    }

    await NotificationModel.create({
      id: `notif-${Date.now()}`,
      targetRole: 'doctor',
      targetUserId: doctor?.userId,
      type: 'status_update',
      title: `Shortlisted • ${maskedHospLabel}`,
      message: `${maskedHospLabel} has shortlisted your profile.`,
      timestamp: 'Just now',
      read: false,
      routeHint: '/(doctor)/applications',
      relatedId: app.id,
    });
    return res.json({ application: app, unlockedId: nextQueued?.id || null });
  }

  return res.status(400).json({ error: 'Invalid queue decision' });
});

// Start discussion
router.post('/applications/:id/start-discussion', requireAuth, requireRole('hospital'), async (req, res) => {
  const app = await ApplicationModel.findOne({ id: req.params.id });
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  if (!app || !hospital) return res.status(404).json({ error: 'Application not found' });
  const vacancy = await VacancyModel.findOne({ id: app.vacancyId });
  const doctor = await DoctorModel.findOne({ id: app.doctorId });

  const maskedHospLabel = formatHospitalAnonymisedLabel(hospital);
  let conv = await ConversationModel.findOne({ applicationId: app.id });
  let initialMsg = null;

  if (!conv) {
    const convId = `conv-${Date.now()}`;
    const body = `Hello ${app.anonymisedDoctorLabel}, ${maskedHospLabel} would like to begin an in-app recruitment discussion for ${vacancy?.jobTitle || 'this vacancy'}.`;
    conv = await ConversationModel.create({
      id: convId,
      applicationId: app.id,
      vacancyId: app.vacancyId,
      doctorId: app.doctorId,
      hospitalId: hospital.id,
      doctorDisplayLabel: app.anonymisedDoctorLabel,
      hospitalDisplayName: maskedHospLabel,
      vacancyTitle: vacancy?.jobTitle || 'Medical Vacancy',
      lastMessage: body,
      lastMessageTime: 'Just now',
      unreadDoctor: 1,
      unreadHospital: 0,
    });
    initialMsg = await MessageModel.create({
      id: `msg-${Date.now()}`,
      conversationId: convId,
      senderRole: 'hospital',
      senderLabel: maskedHospLabel,
      body,
      timestamp: 'Just now',
      read: false,
    });
  }

  if (app.status === 'Applied' || app.status === 'Shortlisted') {
    app.status = 'Discussion Requested';
    app.queueDecision = 'Approved';
    app.updatedAt = nowDate();
    app.timeline.push({
      status: 'Discussion Requested',
      timestamp: 'Just now',
      actor: maskedHospLabel,
      note: 'Hospital requested an in-app chat & audio discussion.',
    });
    await app.save();
  }

  await NotificationModel.create({
    id: `notif-${Date.now()}`,
    targetRole: 'doctor',
    targetUserId: doctor?.userId,
    type: 'discussion_request',
    title: `Discussion Requested • ${maskedHospLabel}`,
    message: `${maskedHospLabel} has requested a discussion about your application.`,
    timestamp: 'Just now',
    read: false,
    routeHint: '/(doctor)/messages',
    relatedId: conv.id,
  });

  return res.json({ conversation: conv, initialMessage: initialMsg, application: app });
});

// Record offer & select
router.post('/applications/:id/offer', requireAuth, requireRole('hospital'), async (req, res) => {
  const { offeredSalary, joiningDate, notes } = req.body || {};
  const app = await ApplicationModel.findOne({ id: req.params.id });
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  if (!app || !hospital) return res.status(404).json({ error: 'Application not found' });

  const maskedHospLabel = formatHospitalAnonymisedLabel(hospital);
  const doctor = await DoctorModel.findOne({ id: app.doctorId });

  app.status = 'Selected';
  app.finalAgreedSalary = Number(offeredSalary) || 150000;
  app.offerDetails = {
    offeredSalary: app.finalAgreedSalary,
    joiningDate,
    employmentType: 'Permanent',
    notes,
    recordedAt: nowDate(),
  };
  app.updatedAt = nowDate();
  app.timeline.push({
    status: 'Selected',
    timestamp: 'Just now',
    actor: maskedHospLabel,
    note: `Candidate selected with formal offer of ₹${app.finalAgreedSalary.toLocaleString('en-IN')}/mo.`,
  });
  await app.save();

  await NotificationModel.create({
    id: `notif-${Date.now()}`,
    targetRole: 'doctor',
    targetUserId: doctor?.userId,
    type: 'status_update',
    title: `Selected • ${maskedHospLabel}`,
    message: `${maskedHospLabel} marked you Selected with an offer of ₹${app.finalAgreedSalary.toLocaleString('en-IN')}/mo.`,
    timestamp: 'Just now',
    read: false,
    routeHint: '/(doctor)/applications',
    relatedId: app.id,
  });

  return res.json({ application: app });
});

// Doctor responds to offer
router.post('/applications/:id/respond-offer', requireAuth, requireRole('doctor'), async (req, res) => {
  const { accept } = req.body || {};
  const app = await ApplicationModel.findOne({ id: req.params.id });
  const doctor = await DoctorModel.findOne({ userId: req.user.id });
  if (!app || !doctor) return res.status(404).json({ error: 'Application not found' });

  const nextStatus = accept ? 'Offer Accepted' : 'Closed';
  app.status = nextStatus;
  app.updatedAt = nowDate();
  app.timeline.push({
    status: nextStatus,
    timestamp: 'Just now',
    actor: doctor.anonymisedCode,
    note: accept
      ? 'Doctor accepted the formal offer inside PadmaPath.'
      : 'Doctor declined the offer.',
  });
  await app.save();

  const hosp = await HospitalModel.findOne({ id: app.hospitalId });
  await NotificationModel.create({
    id: `notif-${Date.now()}`,
    targetRole: 'hospital',
    targetUserId: hosp?.userId,
    type: 'status_update',
    title: accept ? 'Offer Accepted by Candidate' : 'Offer Declined',
    message: `Candidate #${doctor.anonymisedCode} ${accept ? 'accepted' : 'declined'} the recorded offer.`,
    timestamp: 'Just now',
    read: false,
    routeHint: '/(hospital)/applicants',
    relatedId: app.id,
  });

  return res.json({ application: app });
});

// Hospital marks joined
router.post('/applications/:id/joined', requireAuth, requireRole('hospital'), async (req, res) => {
  const app = await ApplicationModel.findOne({ id: req.params.id });
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  if (!app || !hospital) return res.status(404).json({ error: 'Application not found' });

  app.status = 'Joined';
  app.updatedAt = nowDate();
  app.timeline.push({
    status: 'Joined',
    timestamp: 'Just now',
    actor: formatHospitalAnonymisedLabel(hospital),
    note: 'Hospital confirmed candidate joined duty.',
  });
  await app.save();
  return res.json({ application: app });
});

// Hospital submits recruitment confirmation
router.post('/applications/:id/confirm-recruitment', requireAuth, requireRole('hospital'), async (req, res) => {
  const finalAgreedSalary = Number(req.body?.finalAgreedSalary) || 0;
  const app = await ApplicationModel.findOne({ id: req.params.id });
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  if (!app || !hospital) return res.status(404).json({ error: 'Application not found' });

  const vacancy = await VacancyModel.findOne({ id: app.vacancyId });
  const doctor = await DoctorModel.findOne({ id: app.doctorId });
  const settings = await getSettings();
  const rate = settings.commissionConfig?.ratePercent || 1;
  const origMax = vacancy?.maximumSalary || 100000;
  const agreed = finalAgreedSalary || origMax;
  const commAmt = calculateCommissionAmount(origMax, agreed, rate);
  const recId = `rec-${Date.now()}`;
  const commId = `comm-${Date.now()}`;
  const payId = `pay-${Date.now()}`;

  const recruitment = await RecruitmentModel.create({
    id: recId,
    applicationId: app.id,
    vacancyId: app.vacancyId,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    doctorId: app.doctorId,
    doctorAnonymisedCode: doctor?.anonymisedCode || 'PP-DOC',
    doctorNameForAdmin: doctor?.fullName || 'Doctor',
    jobTitle: vacancy?.jobTitle || 'Specialist Role',
    employmentType: vacancy?.employmentType || 'Permanent',
    originalMaximumSalary: origMax,
    finalAgreedSalary: agreed,
    commissionRate: rate / 100,
    calculatedCommission: commAmt,
    recruitmentConfirmed: false,
    hospitalContactVerified: false,
    adminVerificationNote:
      'Hospital submitted recruitment confirmation; awaiting Super Admin business-contact verification.',
    paymentId: payId,
    paymentStatus: 'Pending',
  });

  const commission = await CommissionModel.create({
    id: commId,
    recruitmentId: recId,
    hospitalName: hospital.name,
    jobTitle: recruitment.jobTitle,
    originalMaximumSalary: origMax,
    finalAgreedSalary: agreed,
    ratePercent: rate,
    amount: commAmt,
    status: 'Pending',
    createdAt: nowDate(),
  });

  const payment = await PaymentModel.create({
    id: payId,
    recruitmentId: recId,
    commissionId: commId,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    invoiceNumber: `INV-PP-2026-${Math.floor(100 + Math.random() * 899)}`,
    amount: commAmt,
    status: 'Pending',
    payerLabel: settings.commissionConfig?.payerPolicyLabel || 'Pending Legal Confirmation',
    paymentTriggerNote: 'Generated upon placement submission (Mock Billing).',
    createdAt: nowDate(),
    updatedAt: nowDate(),
  });

  app.finalAgreedSalary = agreed;
  app.status = 'Payment Pending';
  app.updatedAt = nowDate();
  app.timeline.push({
    status: 'Payment Pending',
    timestamp: 'Just now',
    actor: formatHospitalAnonymisedLabel(hospital),
    note: `Submitted confirmation (Agreed ₹${agreed.toLocaleString('en-IN')}, Commission ₹${commAmt.toLocaleString('en-IN')}). Pending Admin verification.`,
  });
  await app.save();

  await NotificationModel.create({
    id: `notif-${Date.now()}`,
    targetRole: 'admin',
    type: 'recruitment',
    title: 'New Recruitment Confirmation Submitted',
    message: `${hospital.name} submitted placement for ${recruitment.jobTitle}.`,
    timestamp: 'Just now',
    read: false,
    routeHint: '/(admin)/recruitments',
    relatedId: recId,
  });

  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'hospital',
    actorEmail: req.user.email,
    action: 'RECRUITMENT_CONFIRMATION_SUBMITTED',
    entityType: 'Recruitment',
    entityId: recId,
    summary: `Submitted for Admin verification. Orig Max: ₹${origMax}, Agreed: ₹${agreed}, Commission: ₹${commAmt}`,
    timestamp: nowAudit(),
  });

  return res.json({ recruitment, commission, payment, application: app });
});

// Messaging
router.post('/conversations/:id/messages', requireAuth, async (req, res) => {
  const conv = await ConversationModel.findOne({ id: req.params.id });
  if (!conv) return res.status(404).json({ error: 'Conversation not found' });

  const { body, attachment } = req.body || {};
  const role = req.user.role;
  let senderLabel = req.user.displayName;

  if (role === 'doctor') {
    const doc = await DoctorModel.findOne({ userId: req.user.id });
    senderLabel = `Candidate #${doc?.anonymisedCode || 'PP-DOC'}`;
  } else if (role === 'hospital') {
    const hosp = await HospitalModel.findOne({ userId: req.user.id });
    senderLabel = hosp ? formatHospitalAnonymisedLabel(hosp) : conv.hospitalDisplayName;
  }

  const msg = await MessageModel.create({
    id: `msg-${Date.now()}`,
    conversationId: conv.id,
    senderRole: role,
    senderLabel,
    body: String(body || '').trim(),
    attachment: attachment || undefined,
    timestamp: 'Just now',
    read: false,
  });

  conv.lastMessage = msg.body || `Sent attachment: ${attachment?.name}`;
  conv.lastMessageTime = 'Just now';
  if (role === 'hospital') conv.unreadDoctor += 1;
  else conv.unreadHospital += 1;
  await conv.save();

  if (role === 'doctor') {
    const app = await ApplicationModel.findOne({ id: conv.applicationId });
    if (app && app.status === 'Discussion Requested') {
      app.status = 'Discussion in Progress';
      app.updatedAt = nowDate();
      app.timeline.push({
        status: 'Discussion in Progress',
        timestamp: 'Just now',
        actor: senderLabel,
        note: 'Doctor responded to discussion request via in-app chat.',
      });
      await app.save();
    }
    const hosp = await HospitalModel.findOne({ id: conv.hospitalId });
    await NotificationModel.create({
      id: `notif-${Date.now()}`,
      targetRole: 'hospital',
      targetUserId: hosp?.userId,
      type: 'message',
      title: `Reply from ${conv.doctorDisplayLabel}`,
      message: msg.body || 'Sent an attachment in discussion chat.',
      timestamp: 'Just now',
      read: false,
      routeHint: '/(hospital)/messages',
      relatedId: conv.id,
    });
  } else if (role === 'hospital') {
    const doc = await DoctorModel.findOne({ id: conv.doctorId });
    await NotificationModel.create({
      id: `notif-${Date.now()}`,
      targetRole: 'doctor',
      targetUserId: doc?.userId,
      type: 'message',
      title: `Message from ${senderLabel}`,
      message: msg.body || 'Sent an attachment in discussion chat.',
      timestamp: 'Just now',
      read: false,
      routeHint: '/(doctor)/messages',
      relatedId: conv.id,
    });
  }

  return res.status(201).json({ message: msg, conversation: conv });
});

// Audio-only call logging
router.post('/calls', requireAuth, async (req, res) => {
  const record = await CallRecordModel.create({
    id: `call-${Date.now()}`,
    ...req.body,
    timestamp: 'Just now',
    mode: 'Audio Only',
  });
  return res.status(201).json({ callRecord: record });
});

// Explicit Contact Disclosure Consent
router.post('/disclosures', requireAuth, requireRole('hospital'), async (req, res) => {
  const hospital = await HospitalModel.findOne({ userId: req.user.id });
  const { doctorId, purpose, sharedFields } = req.body || {};
  const doctor = await DoctorModel.findOne({ id: doctorId });
  if (!hospital || !doctor) return res.status(404).json({ error: 'Doctor or hospital not found' });

  const reqDoc = await DisclosureConsentModel.create({
    id: `disc-${Date.now()}`,
    doctorId,
    hospitalId: hospital.id,
    hospitalName: hospital.name,
    purpose: String(purpose || '').trim() || 'Onboarding verification after selection',
    sharedFields: sharedFields || ['email', 'phone'],
    status: 'Pending',
    requestedAt: nowDate(),
  });

  const maskedHospLabel = formatHospitalAnonymisedLabel(hospital);
  await NotificationModel.create({
    id: `notif-${Date.now()}`,
    targetRole: 'doctor',
    targetUserId: doctor.userId,
    type: 'system',
    title: 'Explicit Contact Disclosure Request',
    message: `${maskedHospLabel} requested explicit permission to view your ${reqDoc.sharedFields.join(' & ')} for onboarding.`,
    timestamp: 'Just now',
    read: false,
    routeHint: '/(doctor)/profile',
  });

  return res.status(201).json({ disclosure: reqDoc });
});

router.patch('/disclosures/:id', requireAuth, requireRole('doctor'), async (req, res) => {
  const { approve } = req.body || {};
  const disc = await DisclosureConsentModel.findOne({ id: req.params.id });
  if (!disc) return res.status(404).json({ error: 'Disclosure request not found' });
  disc.status = approve ? 'Approved' : 'Declined';
  disc.respondedAt = nowDate();
  await disc.save();

  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'doctor',
    actorEmail: req.user.email,
    action: approve ? 'CONTACT_DISCLOSURE_APPROVED' : 'CONTACT_DISCLOSURE_DECLINED',
    entityType: 'Consent',
    entityId: disc.id,
    summary: `Doctor explicitly ${approve ? 'authorised' : 'declined'} external contact disclosure.`,
    timestamp: nowAudit(),
  });
  return res.json({ disclosure: disc });
});

// Admin endpoints
router.patch('/admin/doctors/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  const updated = await DoctorModel.findOneAndUpdate(
    { id: req.params.id },
    { $set: { accountStatus: req.body.status } },
    { new: true }
  );
  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'admin',
    actorEmail: req.user.email,
    action: 'DOCTOR_STATUS_UPDATED',
    entityType: 'Doctor',
    entityId: req.params.id,
    summary: `Doctor status set to ${req.body.status}`,
    timestamp: nowAudit(),
  });
  return res.json({ doctor: updated });
});

router.patch('/admin/hospitals/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  const updated = await HospitalModel.findOneAndUpdate(
    { id: req.params.id },
    { $set: { verificationStatus: req.body.status } },
    { new: true }
  );
  await VacancyModel.updateMany(
    { hospitalId: req.params.id },
    { $set: { hospitalVerified: req.body.status === 'Verified' } }
  );
  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'admin',
    actorEmail: req.user.email,
    action: 'HOSPITAL_VERIFICATION_UPDATED',
    entityType: 'Hospital',
    entityId: req.params.id,
    summary: `Hospital verification status changed to ${req.body.status}`,
    timestamp: nowAudit(),
  });
  return res.json({ hospital: updated });
});

router.post('/admin/recruitments/:id/verify', requireAuth, requireRole('admin'), async (req, res) => {
  const rec = await RecruitmentModel.findOne({ id: req.params.id });
  if (!rec) return res.status(404).json({ error: 'Recruitment not found' });
  rec.recruitmentConfirmed = true;
  rec.hospitalContactVerified = true;
  rec.confirmedAt = nowDate();
  rec.adminVerificationNote =
    String(req.body?.note || '').trim() ||
    'Verified directly by Super Admin with hospital registered business contact.';
  await rec.save();

  const app = await ApplicationModel.findOne({ id: rec.applicationId });
  if (app && app.status !== 'Payment Completed') {
    app.status = 'Recruitment Confirmed';
    app.updatedAt = nowDate();
    app.timeline.push({
      status: 'Recruitment Confirmed',
      timestamp: 'Just now',
      actor: 'PadmaPath Super Admin',
      note: 'Recruitment confirmed via registered hospital contact (kept separate from payment status).',
    });
    await app.save();
  }

  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'admin',
    actorEmail: req.user.email,
    action: 'ADMIN_RECRUITMENT_VERIFIED',
    entityType: 'Recruitment',
    entityId: rec.id,
    summary: rec.adminVerificationNote,
    timestamp: nowAudit(),
  });
  return res.json({ recruitment: rec });
});

router.patch('/admin/payments/:id/status', requireAuth, requireRole('admin'), async (req, res) => {
  const status = req.body?.status;
  const pay = await PaymentModel.findOneAndUpdate(
    { id: req.params.id },
    { $set: { status, updatedAt: nowDate() } },
    { new: true }
  );
  if (!pay) return res.status(404).json({ error: 'Payment not found' });

  await CommissionModel.updateOne({ id: pay.commissionId }, { $set: { status } });
  const rec = await RecruitmentModel.findOneAndUpdate(
    { id: pay.recruitmentId },
    { $set: { paymentStatus: status } },
    { new: true }
  );
  if (status === 'Successful' && rec) {
    const app = await ApplicationModel.findOne({ id: rec.applicationId });
    if (app) {
      app.status = 'Payment Completed';
      app.updatedAt = nowDate();
      app.timeline.push({
        status: 'Payment Completed',
        timestamp: 'Just now',
        actor: 'PadmaPath Finance',
        note: 'Payment state updated to Completed.',
      });
      await app.save();
    }
  }
  await AuditLogModel.create({
    id: `log-${Date.now()}`,
    actorRole: 'admin',
    actorEmail: req.user.email,
    action: 'PAYMENT_STATUS_UPDATED',
    entityType: 'Payment',
    entityId: pay.id,
    summary: `Admin updated payment state to ${status}`,
    timestamp: nowAudit(),
  });
  return res.json({ payment: pay });
});

router.patch('/admin/settings', requireAuth, requireRole('admin'), async (req, res) => {
  const settings = await PlatformSettingsModel.findOne({ id: 'global-settings' });
  if (!settings) return res.status(404).json({ error: 'Settings not found' });
  if (req.body.specializations) settings.specializations = req.body.specializations;
  if (req.body.locations) settings.locations = req.body.locations;
  if (req.body.commissionConfig) {
    settings.commissionConfig = { ...settings.commissionConfig, ...req.body.commissionConfig };
  }
  await settings.save();
  return res.json({ settings });
});

// Notifications
router.patch('/notifications/read-all', requireAuth, async (req, res) => {
  await NotificationModel.updateMany(
    { targetRole: req.user.role },
    { $set: { read: true } }
  );
  return res.json({ ok: true });
});

router.patch('/notifications/:id/read', requireAuth, async (req, res) => {
  await NotificationModel.updateOne({ id: req.params.id }, { $set: { read: true } });
  return res.json({ ok: true });
});

export default router;
