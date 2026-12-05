import { Router } from 'express';
import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  BIHAR_PRESETS,
  MOISTURE_CONDITIONS,
} from '../data/biharMandiData.js';
import {
  analyzeOfferWithGeminiOrFallback,
  lookupContext,
} from '../utils/geminiService.js';

const router = Router();

// In-memory recent evaluations store (mirrored in client localStorage for dead-zone resilience)
const recentHistory = [];

router.get('/mandi-rates', (_req, res) => {
  res.json({
    season: '2026–27',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    crops: BIHAR_CROPS,
    districts: BIHAR_DISTRICTS,
    moistureConditions: MOISTURE_CONDITIONS,
    presets: BIHAR_PRESETS,
  });
});

router.get('/history', (_req, res) => {
  res.json({ history: recentHistory });
});

router.delete('/history', (_req, res) => {
  recentHistory.length = 0;
  res.json({ cleared: true });
});

router.post('/analyze', async (req, res) => {
  const input = {
    cropId: req.body?.cropId,
    districtId: req.body?.districtId,
    quantityQtl: req.body?.quantityQtl,
    moistureId: req.body?.moistureId,
    offeredPrice: req.body?.offeredPrice,
  };

  const { crop, district, quantityQtl, offeredPrice, moisture } =
    lookupContext(input);
  const advice = await analyzeOfferWithGeminiOrFallback(input);

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    cropName: crop.name,
    districtName: district.name,
    savedAtLabel: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    input: {
      cropId: crop.id,
      districtId: district.id,
      quantityQtl,
      moistureId: moisture.id,
      offeredPrice,
    },
    advice,
  };

  recentHistory.unshift(entry);
  if (recentHistory.length > 20) {
    recentHistory.length = 20;
  }

  res.json({ entry, advice });
});

export default router;
