import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import advisorRoutes from './routes/advisorRoutes.js';

dotenv.config({ path: new URL('./.env', import.meta.url) });
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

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
      return callback(new Error('Origin not allowed by CORS'));
    },
  })
);
app.use(express.json());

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

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Mandi-Sathi backend listening on http://0.0.0.0:${PORT}`);
});
