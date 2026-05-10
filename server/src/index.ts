import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import { config, configStatus, UPLOAD_DIR } from './config.js';
import { envGuard } from './middleware/env-guard.js';
import { errorHandler } from './middleware/error.js';
import healthRouter from './routes/health.js';
import uploadRouter from './routes/upload.js';
import templatesRouter from './routes/templates.js';
import historyRouter from './routes/history.js';
import generateRouter from './routes/generate.js';

const app = express();

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Ensure upload dir exists
await fs.mkdir(UPLOAD_DIR, { recursive: true });

// Health route (before env-guard so it works even when misconfigured)
app.use('/api/health', healthRouter);

// Env guard for all other /api routes
app.use('/api', envGuard);

// API routes (after env-guard, before static serve)
app.use('/api/upload', uploadRouter);
app.use('/api/templates', templatesRouter);
app.use('/api/history', historyRouter);
app.use('/api/generate', generateRouter);

// Static file serving for uploads with 3-day cache
app.use(
  '/api/upload/serve',
  express.static(UPLOAD_DIR, {
    maxAge: 3 * 24 * 60 * 60 * 1000, // 3 days in ms
  }),
);

// Error handler
app.use(errorHandler);

// Warn if misconfigured
if (!configStatus.valid) {
  console.warn('[server] WARNING: Server is misconfigured. Missing env vars:');
  configStatus.errors.forEach((e) => console.warn(' -', e));
  console.warn('[server] Visit /api/health for details.');
}

app.listen(config.port, () => {
  console.log(`[server] Listening on http://localhost:${config.port}`);
  if (configStatus.valid) {
    console.log(`[server] AI provider: ${config.aiProvider}`);
  }
});

export default app;
