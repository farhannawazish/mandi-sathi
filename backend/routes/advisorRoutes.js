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

const MAX_HISTORY = 20;
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 60;
const rateBuckets = new Map();

// In-memory recent evaluations store (mirrored in client localStorage for dead-zone resilience)
const recentHistory = [];

function analyzeRateLimiter(req, res, next) {
  const ip = req.ip || req.socket?.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateBuckets.get(ip);

  if (!bucket || now - bucket.windowStart >= RATE_WINDOW_MS) {
    rateBuckets.set(ip, { count: 1, windowStart: now });
    if (rateBuckets.size > 500) {
      for (const [key, value] of rateBuckets.entries()) {
        if (now - value.windowStart >= RATE_WINDOW_MS) {
          rateBuckets.delete(key);
        }
      }
    }
    return next();
  }

  if (bucket.count >= RATE_MAX_REQUESTS) {
    return res
      .status(429)
      .json({ error: 'Too many analysis requests. Please retry shortly.' });
  }

  bucket.count += 1;
  return next();
}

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

router.post('/analyze', analyzeRateLimiter, async (req, res, next) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const input = {
      cropId: typeof body.cropId === 'string' ? body.cropId.trim() : undefined,
      districtId:
        typeof body.districtId === 'string' ? body.districtId.trim() : undefined,
      quantityQtl: body.quantityQtl,
      moistureId:
        typeof body.moistureId === 'string' ? body.moistureId.trim() : undefined,
      offeredPrice: body.offeredPrice,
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
    if (recentHistory.length > MAX_HISTORY) {
      recentHistory.length = MAX_HISTORY;
    }

    res.json({ entry, advice });
  } catch (err) {
    next(err);
  }
});

export default router;
