import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  MOISTURE_CONDITIONS,
} from '../data/biharMandiData.js';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const ALLOWED_VERDICTS = new Set(['SELL NOW', 'DRY & HOLD', 'COLD STORAGE']);
const CACHE_TTL_MS = 5 * 60_000;
const CACHE_MAX_ENTRIES = 100;
const responseCache = new Map();

function clampNumber(value, min, max, fallback) {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function lookupContext(input = {}) {
  const crop =
    BIHAR_CROPS.find((item) => item.id === input.cropId) || BIHAR_CROPS[0];
  const district =
    BIHAR_DISTRICTS.find((item) => item.id === input.districtId) ||
    BIHAR_DISTRICTS[0];
  const moisture =
    MOISTURE_CONDITIONS.find((item) => item.id === input.moistureId) ||
    MOISTURE_CONDITIONS[0];

  const quantityQtl = clampNumber(input.quantityQtl, 1, 5000, 1);
  const offeredPrice = clampNumber(input.offeredPrice, 0, 100000, 0);

  return { crop, district, moisture, quantityQtl, offeredPrice };
}

function computeFairRange(crop, district) {
  const districtAdj =
    crop.id === 'makhana' ? district.priceOffset * 3 : district.priceOffset;
  const fairMin = Math.round(crop.fairRange[0] + districtAdj * 0.5);
  const fairMax = Math.round(crop.fairRange[1] + districtAdj);
  const fairMid = Math.round((fairMin + fairMax) / 2);
  return { fairMin, fairMax, fairMid };
}

function evaluateDecision({ crop, district, moisture, offeredPrice, fairMin, fairMax, fairMid }) {
  const isPerishableCase = crop.isPerishable || moisture.id === 'perishable';

  if (isPerishableCase) {
    if (offeredPrice >= fairMin * 0.96) {
      return {
        verdict: 'SELL NOW',
        channel: crop.altChannel,
        postHarvestCostPerQtl: 0,
        riskLevel: 'High',
        riskScore: Math.max(82, moisture.riskScore),
        riskReason: 'Fresh produce loses value quickly; lock in this fair rate today.',
        summary: `Your ₹${offeredPrice.toLocaleString('en-IN')}/qtl bid meets the ${district.name} fair floor.`,
        actionSteps: [
          'Dispatch early morning in ventilated crates to avoid heat.',
          'Confirm digital weighing and same-day UPI settlement first.',
          'Grade out bruised fruit to protect Grade-A rates.',
        ],
      };
    }

    return {
      verdict: 'COLD STORAGE',
      channel: crop.primaryChannel,
      postHarvestCostPerQtl: crop.storageCostPerQtl || 180,
      riskLevel: 'High',
      riskScore: Math.max(82, moisture.riskScore),
      riskReason: 'High spoilage risk within 24–48 hours without cooling.',
      summary: `Trader bid is below ${district.name} fair value (₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl).`,
      actionSteps: [
        'Shift stock to nearby cold storage within 6 hours.',
        'Contact FPO or list on eNAM for metro buyers.',
        'Pre-cool and grade into uniform boxes for better bids.',
      ],
    };
  }

  if (moisture.id === 'high') {
    return {
      verdict: 'DRY & HOLD',
      channel: crop.pacsEligible
        ? 'Dry to <17%, then PACS / BSFC MSP Center'
        : `Dry to <14%, then ${crop.primaryChannel}`,
      postHarvestCostPerQtl: crop.dryingCostPerQtl,
      riskLevel: 'High',
      riskScore: 82,
      riskReason: 'Moisture above 17% fails PACS norms and brings steep cuts.',
      summary: `Sun-drying wet ${crop.name} recovers full ${district.name} MSP and mandi rates.`,
      actionSteps: [
        'Sun-dry on tarpaulin for 2 days below 14% moisture.',
        crop.pacsEligible
          ? 'Test moisture at PACS center (17% cutoff) for MSP.'
          : 'Verify <14% moisture and list on eNAM mandi.',
        'Store in dry, raised airtight bags away from walls.',
      ],
    };
  }

  if (moisture.id === 'medium' && offeredPrice < fairMin * 0.95) {
    return {
      verdict: 'DRY & HOLD',
      channel: crop.primaryChannel,
      postHarvestCostPerQtl: crop.dryingCostPerQtl,
      riskLevel: 'Medium',
      riskScore: 50,
      riskReason: '14–17% moisture invites deductions; brief drying protects price.',
      summary: `Brief sun-drying pushes your lot above the ₹${fairMin.toLocaleString('en-IN')}/qtl floor.`,
      actionSteps: [
        'Sun-dry 1 day until grains crack cleanly (<14%).',
        `Request ₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl at ${district.name}.`,
        'Keep Aadhaar, land receipt, and passbook ready for payment.',
      ],
    };
  }

  if (offeredPrice < fairMin * 0.92) {
    return {
      verdict: 'DRY & HOLD',
      channel: crop.primaryChannel,
      postHarvestCostPerQtl: crop.storageCostPerQtl,
      riskLevel: 'Low',
      riskScore: 22,
      riskReason: 'Dry stock stores safely; holding avoids selling below benchmark.',
      summary: `Bid trails ${district.name} fair rate by ₹${(fairMin - offeredPrice).toLocaleString('en-IN')}/qtl.`,
      actionSteps: [
        'Hold dry stock in raised bags, skip low bids.',
        'Compare active bids at district mandi or PACS.',
        'Factor ₹50/qtl transport before moving grain to mandi.',
      ],
    };
  }

  return {
    verdict: 'SELL NOW',
    channel:
      offeredPrice >= fairMid ? 'Local Buyer / Direct Farm-Gate Sale' : crop.primaryChannel,
    postHarvestCostPerQtl: 0,
    riskLevel: moisture.id === 'dry' ? 'Low' : 'Medium',
    riskScore: moisture.id === 'dry' ? 18 : 42,
    riskReason:
      moisture.id === 'dry'
        ? 'Dry grain and competitive offer minimize storage risk.'
        : 'Competitive bid; sell promptly before moisture warms bags.',
    summary: `Offered ₹${offeredPrice.toLocaleString('en-IN')}/qtl aligns with ${district.name} mandi benchmarks.`,
    actionSteps: [
      'Weigh on electronic scales with zero arbitrary cuts.',
      'Verify PACS or eNAM rate before finalizing sale.',
      'Collect signed receipt and full UPI/bank payment upfront.',
    ],
  };
}

export function calculateOfflineAdvice(input) {
  const { crop, district, moisture, quantityQtl, offeredPrice } =
    lookupContext(input);
  const { fairMin, fairMax, fairMid } = computeFairRange(crop, district);
  const decision = evaluateDecision({
    crop,
    district,
    moisture,
    offeredPrice,
    fairMin,
    fairMax,
    fairMid,
  });

  const targetPrice =
    decision.verdict === 'SELL NOW' && offeredPrice > fairMid ? offeredPrice : fairMid;
  const rawGainPerQtl = targetPrice - offeredPrice - decision.postHarvestCostPerQtl;
  const estimatedNetGain = Math.max(0, Math.round(rawGainPerQtl * quantityQtl));

  const buyerPitch = `Hello Sir, I have ${quantityQtl} quintals of ${crop.name} (${moisture.label}) ready near ${district.name}. Current 2026–27 ${crop.pacsEligible ? 'MSP/PACS' : 'mandi'} benchmark is ₹${crop.msp2026.toLocaleString('en-IN')}/qtl and fair ${district.name} rates are ₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl. For clean, properly weighed stock, my target price is ₹${targetPrice.toLocaleString('en-IN')}/qtl with same-day payment. Please confirm your best rate.`;

  return {
    verdict: decision.verdict,
    fairPriceMin: fairMin,
    fairPriceMax: fairMax,
    fairTarget: targetPrice,
    estimatedNetGain,
    spoilageRisk: {
      level: decision.riskLevel,
      score: decision.riskScore,
      reason: decision.riskReason,
    },
    recommendedChannel: decision.channel,
    summary: decision.summary,
    actionSteps: decision.actionSteps,
    buyerPitch,
    engineSource: 'offline',
  };
}

function normalizeGeminiPayload(raw, fallback) {
  if (!raw || typeof raw !== 'object') return null;

  const verdict = ALLOWED_VERDICTS.has(raw.verdict) ? raw.verdict : fallback.verdict;
  const fairPriceMin = Number(raw.fairPriceMin);
  const fairPriceMax = Number(raw.fairPriceMax);
  const estimatedNetGain = Number(raw.estimatedNetGain);
  const riskScore = Number(raw?.spoilageRisk?.score);
  const riskLevel = ['Low', 'Medium', 'High'].includes(raw?.spoilageRisk?.level)
    ? raw.spoilageRisk.level
    : fallback.spoilageRisk.level;

  const actionSteps = Array.isArray(raw.actionSteps)
    ? raw.actionSteps
        .filter((step) => typeof step === 'string' && step.trim())
        .map((step) => step.trim())
        .slice(0, 3)
    : [];

  if (
    !Number.isFinite(fairPriceMin) ||
    !Number.isFinite(fairPriceMax) ||
    fairPriceMin <= 0 ||
    fairPriceMax < fairPriceMin ||
    actionSteps.length < 3 ||
    typeof raw.buyerPitch !== 'string' ||
    !raw.buyerPitch.trim()
  ) {
    return null;
  }

  return {
    verdict,
    fairPriceMin: Math.round(fairPriceMin),
    fairPriceMax: Math.round(fairPriceMax),
    fairTarget: Math.round((fairPriceMin + fairPriceMax) / 2),
    estimatedNetGain: Number.isFinite(estimatedNetGain)
      ? Math.max(0, Math.round(estimatedNetGain))
      : fallback.estimatedNetGain,
    spoilageRisk: {
      level: riskLevel,
      score: Number.isFinite(riskScore)
        ? Math.min(100, Math.max(5, Math.round(riskScore)))
        : fallback.spoilageRisk.score,
      reason:
        typeof raw?.spoilageRisk?.reason === 'string' && raw.spoilageRisk.reason.trim()
          ? raw.spoilageRisk.reason.trim()
          : fallback.spoilageRisk.reason,
    },
    recommendedChannel:
      typeof raw.recommendedChannel === 'string' && raw.recommendedChannel.trim()
        ? raw.recommendedChannel.trim()
        : fallback.recommendedChannel,
    summary:
      typeof raw.summary === 'string' && raw.summary.trim()
        ? raw.summary.trim()
        : fallback.summary,
    actionSteps,
    buyerPitch: raw.buyerPitch.trim(),
    engineSource: 'gemini',
  };
}

export async function analyzeOfferWithGeminiOrFallback(input) {
  const context = lookupContext(input);
  const { crop, district, moisture, quantityQtl, offeredPrice } = context;
  const offlineFallback = calculateOfflineAdvice(input);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return offlineFallback;
  }

  const cacheKey = `${crop.id}:${district.id}:${moisture.id}:${quantityQtl}:${offeredPrice}`;
  const cached = responseCache.get(cacheKey);
  if (cached && Date.now() - cached.createdAt < CACHE_TTL_MS) {
    return cached.value;
  }

  const prompt = [
    'You are Mandi-Sathi, an expert Bihar post-harvest agriculture and mandi pricing advisor.',
    'Respond ONLY with valid JSON in strict English matching this exact schema:',
    '{',
    '  "verdict": "SELL NOW" | "DRY & HOLD" | "COLD STORAGE",',
    '  "fairPriceMin": number,',
    '  "fairPriceMax": number,',
    '  "estimatedNetGain": number,',
    '  "spoilageRisk": { "level": "Low" | "Medium" | "High", "score": number, "reason": string },',
    '  "recommendedChannel": string,',
    '  "summary": string,',
    '  "actionSteps": [string, string, string],',
    '  "buyerPitch": string',
    '}',
    '',
    'Farmer input:',
    `- Crop: ${crop.name} (${crop.badgeLabel})`,
    `- Bihar District/Mandi: ${district.name} (${district.hubNote})`,
    `- Quantity: ${quantityQtl} quintals`,
    `- Moisture/Condition: ${moisture.label}`,
    `- Local Trader Offered Price: ₹${offeredPrice}/quintal`,
    '',
    'Bihar Rules:',
    '- PACS procurement rejects Paddy/Wheat above 17% moisture.',
    '- summary must be 1 short crisp sentence (max 15 words).',
    '- Each item in actionSteps must be concise and at most 10 words.',
    '- buyerPitch must be a polite, confident English message ready to copy-paste to a buyer.',
  ].join('\n');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  try {
    const response = await fetch(`${GEMINI_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      return offlineFallback;
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return offlineFallback;
    }

    const cleaned = rawText.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);
    const normalized = normalizeGeminiPayload(parsed, offlineFallback);
    if (!normalized) {
      return offlineFallback;
    }

    if (responseCache.size >= CACHE_MAX_ENTRIES) {
      const oldestKey = responseCache.keys().next().value;
      responseCache.delete(oldestKey);
    }
    responseCache.set(cacheKey, { value: normalized, createdAt: Date.now() });
    return normalized;
  } catch {
    return offlineFallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
