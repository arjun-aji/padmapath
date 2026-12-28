import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';

import authRoutes from './routes/auth.js';
import platformRoutes from './routes/platform.js';
import { ensureSeeded } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

let connectionPromise = null;
let seeded = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Missing MONGODB_URI environment variable.');
  }

  if (mongoose.connection.readyState === 1) {
    if (!seeded) {
      await ensureSeeded();
      seeded = true;
    }
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 10000 })
      .then(async () => {
        if (!seeded) {
          await ensureSeeded();
          seeded = true;
        }
      })
      .catch((err) => {
        connectionPromise = null;
        throw err;
      });
  }

  await connectionPromise;
}

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', async (_req, res) => {
  try {
    await connectDatabase();
    return res.json({
      ok: true,
      service: 'padmapath-backend',
      dbState: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      service: 'padmapath-backend',
      dbState: 'error',
      error: err instanceof Error ? err.message : 'Database connection failed.',
    });
  }
});

app.use('/api', async (_req, res, next) => {
  try {
    await connectDatabase();
    return next();
  } catch (err) {
    console.error('Database connection error:', err);
    return res.status(503).json({
      error: 'Database unavailable. Check MongoDB Atlas URI and IP Access List.',
    });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api', platformRoutes);

export default app;
