import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import advisorRoutes from './routes/advisorRoutes.js';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'mandi-sathi-backend',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  });
});

app.use('/api', advisorRoutes);

app.listen(PORT, () => {
  console.log(`Mandi-Sathi backend listening on http://localhost:${PORT}`);
});
