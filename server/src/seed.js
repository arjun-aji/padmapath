import bcrypt from 'bcryptjs';

import {
  AuditLogModel,
  PlatformSettingsModel,
  UserModel,
} from './models/index.js';

export async function ensureSeeded() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@padmapath.demo').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';

  const existingAdmin = await UserModel.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await UserModel.create({
      id: 'user-admin-demo',
      email: adminEmail,
      passwordHash,
      role: 'admin',
      displayName: 'PadmaPath Super Admin',
      status: 'Active',
      createdAt: new Date().toISOString().slice(0, 10),
    });
  }

  const settingsExists = await PlatformSettingsModel.findOne({ id: 'global-settings' });
  if (!settingsExists) {
    await PlatformSettingsModel.create({
      id: 'global-settings',
      specializations: [
        'Cardiology',
        'General Medicine',
        'Neurology',
        'Pediatrics',
        'Orthopedics',
        'Radiology',
        'Anesthesiology',
        'Dermatology',
      ],
      locations: [
        'Bengaluru, Karnataka',
        'Hyderabad, Telangana',
        'Kochi, Kerala',
        'Chennai, Tamil Nadu',
        'Pune, Maharashtra',
        'Mumbai, Maharashtra',
      ],
      commissionConfig: {
        ratePercent: 1,
        formulaLabel: '1% × MAX(Original Maximum Salary, Final Agreed Salary)',
        payerPolicyLabel: 'Pending Final Legal & Commercial Confirmation (Configurable)',
        eligibleRevenueRule:
          'Calculated strictly on the higher of posted maximum salary or final agreed compensation.',
        subAdminSplitSuperAdmin: 60,
        subAdminSplitAgent: 40,
      },
      savedVacancyIdsByUser: {},
    });
  }

  const auditCount = await AuditLogModel.countDocuments();
  if (auditCount === 0) {
    await AuditLogModel.create({
      id: 'log-seed-1',
      actorRole: 'System',
      actorEmail: 'system@padmapath.in',
      action: 'ATLAS_DB_INITIALIZED',
      entityType: 'SubAdmin',
      entityId: 'global-settings',
      summary: 'Initialized PadmaPath MongoDB Atlas with Super Admin governance account only.',
      timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
  }
}
