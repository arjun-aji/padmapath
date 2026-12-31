import bcrypt from 'bcryptjs';
import express from 'express';

import { requireAuth, signToken } from '../middleware/auth.js';
import {
  ApplicationModel,
  AuditLogModel,
  ConsentRecordModel,
  ConversationModel,
  DisclosureConsentModel,
  DoctorModel,
  HospitalModel,
  MessageModel,
  NotificationModel,
  UserModel,
  VacancyModel,
} from '../models/index.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await UserModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (user.status === 'Suspended') {
      return res.status(403).json({ error: 'Account is suspended.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken(user);
    const doctor = user.role === 'doctor' ? await DoctorModel.findOne({ userId: user.id }) : null;
    const hospital = user.role === 'hospital' ? await HospitalModel.findOne({ userId: user.id }) : null;

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        displayName: user.displayName,
        status: user.status,
        createdAt: user.createdAt,
      },
      doctor,
      hospital,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed.' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const {
      role,
      fullName,
      email,
      phone,
      password,
      orgName,
      hospitalType,
      city,
      stateVal,
      medicalCouncil,
      medicalRegistrationNumber,
      referralCode,
      consents,
    } = req.body || {};

    if (role !== 'doctor' && role !== 'hospital') {
      return res.status(400).json({ error: 'Signup is available for Doctor or Hospital accounts only.' });
    }

    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(fullName || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanCouncil = String(medicalCouncil || '').trim();
    const cleanRegNo = String(medicalRegistrationNumber || '').trim();
    const cleanPassword = String(password || '');

    if (!cleanName || !cleanEmail || !cleanEmail.includes('@') || cleanPassword.length < 6) {
      return res.status(400).json({
        error: 'Valid name, email, and password (min 6 characters) are required.',
      });
    }

    if (role === 'doctor') {
      const digits = cleanPhone.replace(/\D/g, '');
      if (digits.length < 7) {
        return res.status(400).json({ error: 'Valid phone number is required for doctor signup.' });
      }
      if (!cleanCouncil || !cleanRegNo) {
        return res.status(400).json({
          error: 'Medical Council and Registration Number are required for doctor signup.',
        });
      }
    }

    if (role === 'hospital' && !String(orgName || '').trim()) {
      return res.status(400).json({ error: 'Hospital / Institution name is required.' });
    }

    if (
      !consents?.termsAccepted ||
      !consents?.privacyAccepted ||
      !consents?.roleDisclosureAccepted
    ) {
      return res.status(400).json({
        error: 'All mandatory Terms, Privacy, and role-specific disclosure consents must be accepted.',
      });
    }

    const existing = await UserModel.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const nowDate = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();
    const userId = `user-${Date.now()}`;
    const passwordHash = await bcrypt.hash(cleanPassword, 10);
    const displayName = role === 'doctor' ? cleanName : String(orgName).trim();

    const user = await UserModel.create({
      id: userId,
      email: cleanEmail,
      passwordHash,
      role,
      displayName,
      status: 'Active',
      createdAt: nowDate,
    });

    await ConsentRecordModel.insertMany([
      {
        id: `cons-${Date.now()}-1`,
        userId,
        role,
        policyName: 'Terms & Conditions',
        policyVersion: 'v1.0-draft-IN',
        accepted: Boolean(consents.termsAccepted),
        timestamp: nowIso,
        consentPurpose: 'Mandatory platform registration acceptance',
      },
      {
        id: `cons-${Date.now()}-2`,
        userId,
        role,
        policyName: 'Privacy Policy',
        policyVersion: 'v1.0-draft-IN',
        accepted: Boolean(consents.privacyAccepted),
        timestamp: nowIso,
        consentPurpose: 'Mandatory data processing acknowledgement',
      },
      {
        id: `cons-${Date.now()}-3`,
        userId,
        role,
        policyName:
          role === 'doctor'
            ? 'Doctor Data Sharing Disclosure'
            : 'Hospital Terms, Non-Circumvention & Commission Policy',
        policyVersion: 'v1.0-draft-IN',
        accepted: Boolean(consents.roleDisclosureAccepted),
        timestamp: nowIso,
        consentPurpose: 'Mandatory role-specific privacy & recruitment rules',
      },
      {
        id: `cons-${Date.now()}-4`,
        userId,
        role,
        policyName: 'Optional Marketing Communications',
        policyVersion: 'v1.0-draft-IN',
        accepted: Boolean(consents.marketingAccepted),
        timestamp: nowIso,
        consentPurpose: 'Optional career & platform updates',
      },
    ]);

    let doctor = null;
    let hospital = null;
    const cleanCity = String(city || 'Bengaluru').trim() || 'Bengaluru';
    const cleanState = String(stateVal || 'Karnataka').trim() || 'Karnataka';

    if (role === 'doctor') {
      // Signup captures only Name, Email, Phone, Council & Registration No.; full profile unlocks vacancies
      doctor = await DoctorModel.create({
        id: `doc-${Date.now()}`,
        userId,
        anonymisedCode: `PP-DOC-${Math.floor(1000 + Math.random() * 8999)}`,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        whatsappNumber: cleanPhone,
        gender: '',
        dateOfBirth: '',
        address: '',
        permanentLocation: '',
        careerStatus: 'Exploring PadmaPath',
        medicalCouncil: cleanCouncil,
        medicalRegistrationNumber: cleanRegNo,
        specialization: '',
        qualifications: [],
        qualificationEntries: [],
        employmentHistory: [],
        skills: [],
        researchItems: [],
        publications: [],
        presentations: [],
        achievements: [],
        managementExperience: [],
        teachingExperience: [],
        yearsOfExperience: 0,
        currentLocation: '',
        preferredLocations: [],
        expectedSalary: 0,
        employmentPreference: 'Both',
        biography: '',
        cvDocument: null,
        certificates: [],
        accountStatus: 'Approved',
        joinedAt: nowDate,
      });
    } else {
      const cleanOrg = String(orgName).trim();
      const cleanType = String(hospitalType || 'Multispeciality Hospital').trim();
      hospital = await HospitalModel.create({
        id: `hosp-${Date.now()}`,
        userId,
        anonymisedCode: `PP-HOS-${Math.floor(100 + Math.random() * 899)}`,
        name: cleanOrg,
        shortCode: cleanOrg.slice(0, 2).toUpperCase(),
        address: `${cleanCity}, ${cleanState}`,
        city: cleanCity,
        state: cleanState,
        hospitalType: cleanType,
        contactPerson: cleanName,
        officialEmail: cleanEmail,
        officialPhone: '',
        verificationStatus: 'Pending',
        registrationDocuments: [],
        referralCodeUsed: String(referralCode || '').trim() || undefined,
        createdAt: nowDate,
      });

      await NotificationModel.create({
        id: `notif-${Date.now()}`,
        targetRole: 'admin',
        type: 'verification',
        title: `New Hospital Signup • ${cleanOrg}`,
        message: `${cleanOrg} (${cleanCity}, ${cleanState}) registered and awaits verification.`,
        timestamp: 'Just now',
        read: false,
        routeHint: '/(admin)/hospitals',
        relatedId: hospital.id,
      });
    }

    await AuditLogModel.create({
      id: `log-${Date.now()}`,
      actorRole: role,
      actorEmail: cleanEmail,
      action: 'USER_REGISTERED',
      entityType: role === 'doctor' ? 'Doctor' : 'Hospital',
      entityId: userId,
      summary: `${role} signed up (${cleanEmail}) with explicit consent logs recorded.`,
      timestamp: nowIso.slice(0, 16).replace('T', ' '),
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        displayName: user.displayName,
        status: user.status,
        createdAt: user.createdAt,
      },
      doctor,
      hospital,
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Registration failed.' });
  }
});

router.delete('/account', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    if (role === 'doctor') {
      const doctor = await DoctorModel.findOne({ userId });
      if (doctor) {
        const convs = await ConversationModel.find({ doctorId: doctor.id }, { id: 1 }).lean();
        const convIds = convs.map((c) => c.id);
        await Promise.all([
          ApplicationModel.deleteMany({ doctorId: doctor.id }),
          DisclosureConsentModel.deleteMany({ doctorId: doctor.id }),
          convIds.length ? MessageModel.deleteMany({ conversationId: { $in: convIds } }) : Promise.resolve(),
          ConversationModel.deleteMany({ doctorId: doctor.id }),
          DoctorModel.deleteMany({ userId }),
        ]);
      } else {
        await DoctorModel.deleteMany({ userId });
      }
    } else if (role === 'hospital') {
      const hospital = await HospitalModel.findOne({ userId });
      if (hospital) {
        const convs = await ConversationModel.find({ hospitalId: hospital.id }, { id: 1 }).lean();
        const convIds = convs.map((c) => c.id);
        await Promise.all([
          VacancyModel.deleteMany({ hospitalId: hospital.id }),
          ApplicationModel.deleteMany({ hospitalId: hospital.id }),
          DisclosureConsentModel.deleteMany({ hospitalId: hospital.id }),
          convIds.length ? MessageModel.deleteMany({ conversationId: { $in: convIds } }) : Promise.resolve(),
          ConversationModel.deleteMany({ hospitalId: hospital.id }),
          HospitalModel.deleteMany({ userId }),
        ]);
      } else {
        await HospitalModel.deleteMany({ userId });
      }
    }

    await Promise.all([
      ConsentRecordModel.deleteMany({ userId }),
      NotificationModel.deleteMany({ targetUserId: userId }),
      UserModel.deleteOne({ id: userId }),
    ]);

    await AuditLogModel.create({
      id: `log-${Date.now()}`,
      actorRole: role,
      actorEmail: req.user.email,
      action: 'ACCOUNT_DELETION_COMPLETED',
      entityType: role === 'doctor' ? 'Doctor' : 'Hospital',
      entityId: userId,
      summary: `User ${req.user.email} executed self-service account deletion and profile removal.`,
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
    return res.json({ ok: true });
  } catch (err) {
    console.error('Delete account error:', err);
    return res.status(500).json({ error: 'Account deletion failed.' });
  }
});

export default router;
