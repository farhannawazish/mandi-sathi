import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import advisorRoutes from './routes/advisorRoutes.js';

dotenv.config({ path: new URL('./.env', import.meta.url) });
dotenv.config();

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  // Security headers for API responses
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        const err = new Error('Origin not allowed by CORS');
        err.status = 403;
        return callback(err);
      },
    })
  );

  app.use(express.json({ limit: '16kb' }));

  app.get('/', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'mandi-sathi-backend',
      endpoints: ['/api/health', '/api/mandi-rates', '/api/analyze', '/api/history'],
    });
  });

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'mandi-sathi-backend',
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.use('/api', advisorRoutes);

  // Global error handler — never expose stack traces
  app.use((err, _req, res, _next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body' });
    }
    const status = Number.isInteger(err?.status) ? err.status : 500;
    const message = status < 500 ? err.message : 'Internal server error';
    return res.status(status).json({ error: message });
  });

  return app;
}
