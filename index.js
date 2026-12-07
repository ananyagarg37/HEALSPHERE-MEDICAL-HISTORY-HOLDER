import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase, getDbStatus } from './config/db.js';
import { ensureDemoData } from './utils/seedDemoData.js';
import authRoutes from './routes/authRoutes.js';
import entryRoutes from './routes/entryRoutes.js';
import shareRoutes from './routes/shareRoutes.js';

const app = express();
const PORT = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 60 * 1000, max: 180, standardHeaders: true, legacyHeaders: false }));

app.get('/api/health', (_req, res) => {
  res.json({
    service: 'HealSphere API',
    status: 'ok',
    encryption: 'AES-256-GCM',
    database: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/entries', entryRoutes);
app.use('/api/shares', shareRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Unhandled Server Error]', err);
  res.status(500).json({ error: 'Internal server error.' });
});

async function startServer() {
  try {
    await connectDatabase();
    await ensureDemoData();
    app.listen(PORT, () => {
      console.log(`[HealSphere API] Listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[HealSphere Startup Failed]', err);
    process.exit(1);
  }
}

startServer();