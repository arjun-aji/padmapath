import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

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
} from './models/index.js';
import { ensureSeeded } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function reset() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Missing MONGODB_URI in server/.env');
    process.exit(1);
  }
  await mongoose.connect(uri);
  await Promise.all([
    UserModel.deleteMany({ role: { $ne: 'admin' } }),
    DoctorModel.deleteMany({}),
    HospitalModel.deleteMany({}),
    VacancyModel.deleteMany({}),
    ApplicationModel.deleteMany({}),
    ConversationModel.deleteMany({}),
    MessageModel.deleteMany({}),
    CallRecordModel.deleteMany({}),
    DisclosureConsentModel.deleteMany({}),
    RecruitmentModel.deleteMany({}),
    CommissionModel.deleteMany({}),
    PaymentModel.deleteMany({}),
    ConsentRecordModel.deleteMany({}),
    NotificationModel.deleteMany({}),
    AuditLogModel.deleteMany({}),
    PlatformSettingsModel.updateMany({}, { $set: { savedVacancyIdsByUser: {} } }),
  ]);
  await ensureSeeded();
  console.log('Cleared all default hospitals, doctors, and demo records. Only Super Admin remains.');
  await mongoose.disconnect();
}

reset().catch((err) => {
  console.error('Reset failed:', err.message);
  process.exit(1);
});
