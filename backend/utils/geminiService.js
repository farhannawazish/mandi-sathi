import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  MOISTURE_CONDITIONS,
} from '../data/biharMandiData.js';

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const ALLOWED_VERDICTS = new Set(['SELL NOW', 'DRY & HOLD', 'COLD STORAGE']);

export function lookupContext(input) {
  const crop =
    BIHAR_CROPS.find((item) => item.id === input.cropId) || BIHAR_CROPS[0];
  const district =
    BIHAR_DISTRICTS.find((item) => item.id === input.districtId) ||
    BIHAR_DISTRICTS[0];
  const moisture =
    MOISTURE_CONDITIONS.find((item) => item.id === input.moistureId) ||
    MOISTURE_CONDITIONS[0];

  const quantityQtl = Math.max(1, Number(input.quantityQtl) || 1);
  const offeredPrice = Math.max(0, Number(input.offeredPrice) || 0);

  return { crop, district, moisture, quantityQtl, offeredPrice };
}

export function calculateOfflineAdvice(input) {
  const { crop, district, moisture, quantityQtl, offeredPrice } =
    lookupContext(input);

  const districtAdj =
    crop.id === 'makhana' ? district.priceOffset * 3 : district.priceOffset;
  const fairMin = Math.round(crop.fairRange[0] + districtAdj * 0.5);
  const fairMax = Math.round(crop.fairRange[1] + districtAdj);
  const fairMid = Math.round((fairMin + fairMax) / 2);

  let verdict = 'SELL NOW';
  let channel = crop.primaryChannel;
  let postHarvestCostPerQtl = 0;
  let riskLevel = moisture.riskLevel;
  let riskScore = moisture.riskScore;
  let riskReason = '';
  let actionSteps = [];
  let summary = '';

  const isPerishableCase = crop.isPerishable || moisture.id === 'perishable';

  if (isPerishableCase) {
    riskLevel = 'High';
    riskScore = Math.max(82, moisture.riskScore);
    if (offeredPrice >= fairMin * 0.96) {
      verdict = 'SELL NOW';
      channel = crop.altChannel;
      riskReason =
        'Fresh produce loses weight and quality rapidly in Bihar heat; lock in this fair offer today.';
      summary = `Your offered price of ₹${offeredPrice.toLocaleString('en-IN')}/qtl meets the ${district.name} fair floor (₹${fairMin.toLocaleString('en-IN')}/qtl).`;
      actionSteps = [
        `Dispatch ${quantityQtl} qtl early morning in ventilated crates to avoid daytime heat loss.`,
        `Confirm digital weighing and same-day UPI/bank settlement before loading at ${district.name}.`,
        'Sort damaged or bruised fruit separately so Grade-A lots keep full price.',
      ];
    } else {
      verdict = 'COLD STORAGE';
      channel = crop.primaryChannel;
      postHarvestCostPerQtl = crop.storageCostPerQtl || 180;
      riskReason =
        'High spoilage risk within 24–48 hours. Precooling or cold storage prevents a distress sale.';
      summary = `Trader offer (₹${offeredPrice.toLocaleString('en-IN')}/qtl) is below ${district.name} fair value (₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl).`;
      actionSteps = [
        `Move ${quantityQtl} qtl to a nearby packhouse or cold storage within 6 hours of harvest.`,
        `Contact local FPO or register lot on eNAM for direct metro wholesale buyers in ${district.name}.`,
        'Pre-cool and grade into uniform boxes to capture ₹500–₹1,200/qtl higher buyer bids.',
      ];
    }
  } else if (moisture.id === 'high') {
    verdict = 'DRY & HOLD';
    postHarvestCostPerQtl = crop.dryingCostPerQtl;
    riskLevel = 'High';
    riskScore = 82;
    channel = crop.pacsEligible
      ? 'Dry to <17%, then PACS / BSFC MSP Center'
      : `Dry to <14%, then ${crop.primaryChannel}`;
    riskReason =
      'Moisture above 17% fails PACS norms and triggers 10–14% weight and price cuts from traders.';
    summary = `Do not sell wet ${crop.name} at ₹${offeredPrice.toLocaleString('en-IN')}/qtl. Sun-drying recovers full ${district.name} MSP/mandi rates.`;
    actionSteps = [
      `Spread ${quantityQtl} qtl thinly on clean tarpaulin sheets for 2 sunny days to bring moisture below 14%.`,
      crop.pacsEligible
        ? 'Get a moisture meter check at your nearest PACS center (17% cutoff) to qualify for ₹2,441–₹2,585 MSP.'
        : `Verify moisture below 14% and list your dried lot on ${crop.primaryChannel}.`,
      'Store temporarily in dry, off-floor PICS or airtight bags away from damp walls.',
    ];
  } else if (moisture.id === 'medium' && offeredPrice < fairMin * 0.95) {
    verdict = 'DRY & HOLD';
    postHarvestCostPerQtl = crop.dryingCostPerQtl;
    riskLevel = 'Medium';
    riskScore = 50;
    channel = crop.primaryChannel;
    riskReason =
      '14–17% moisture attracts trader deductions; 1 day of sun-drying secures Grade-A mandi pricing.';
    summary = `Trader offer is below the ₹${fairMin.toLocaleString('en-IN')}/qtl floor. Brief drying avoids moisture cuts.`;
    actionSteps = [
      `Sun-dry ${quantityQtl} qtl for 1 day until grains crack cleanly under teeth (<14% moisture).`,
      `Request a fair quote of ₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl from ${crop.primaryChannel}.`,
      'Keep your Aadhaar, land receipt, and bank passbook ready for PACS or eNAM e-payment.',
    ];
  } else if (offeredPrice < fairMin * 0.92) {
    verdict = 'DRY & HOLD';
    postHarvestCostPerQtl = crop.storageCostPerQtl;
    riskLevel = 'Low';
    riskScore = 22;
    channel = crop.primaryChannel;
    riskReason =
      'Dry stock stores safely with low spoilage risk; holding avoids selling below MSP/mandi benchmark.';
    summary = `Your grain is dry, but ₹${offeredPrice.toLocaleString('en-IN')}/qtl undercuts the ${district.name} benchmark by ₹${(fairMin - offeredPrice).toLocaleString('en-IN')}/qtl.`;
    actionSteps = [
      `Hold ${quantityQtl} qtl in dry, raised storage bags instead of accepting a low farm-gate bid.`,
      `Check active buyer bids at ${district.name} via ${crop.primaryChannel} or ${crop.altChannel}.`,
      'Compare transport cost (~₹40–₹70/qtl) against the higher mandi/PACS payout before moving stock.',
    ];
  } else {
    verdict = 'SELL NOW';
    channel =
      offeredPrice >= fairMid ? 'Local Buyer / Direct Farm-Gate Sale' : crop.primaryChannel;
    riskLevel = moisture.id === 'dry' ? 'Low' : 'Medium';
    riskScore = moisture.id === 'dry' ? 18 : 42;
    riskReason =
      moisture.id === 'dry'
        ? 'Dry condition and strong price offer minimize both storage and market risk.'
        : 'Price is competitive; sell quickly before 14–17% moisture causes heating in bags.';
    summary = `Offered ₹${offeredPrice.toLocaleString('en-IN')}/qtl aligns well with ${district.name} fair rates (₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl).`;
    actionSteps = [
      `Lock in the price for ${quantityQtl} qtl on electronic weighing scales with zero arbitrary weight cuts.`,
      crop.pacsEligible
        ? `Check if ${crop.primaryChannel} offers an extra ₹${Math.max(0, crop.msp2026 - offeredPrice)}/qtl before finalizing.`
        : `Also ask one ${crop.altChannel} buyer to match or beat ₹${fairMid.toLocaleString('en-IN')}/qtl.`,
      'Collect a signed receipt and confirm full bank/UPI payment before stock leaves your gate.',
    ];
  }

  const targetPrice =
    verdict === 'SELL NOW' && offeredPrice > fairMid ? offeredPrice : fairMid;
  const rawGainPerQtl = targetPrice - offeredPrice - postHarvestCostPerQtl;
  const estimatedNetGain = Math.max(0, Math.round(rawGainPerQtl * quantityQtl));

  const buyerPitch = `Hello Sir, I have ${quantityQtl} quintals of ${crop.name} (${moisture.label}) ready near ${district.name}. Current 2026–27 ${crop.pacsEligible ? 'MSP/PACS' : 'mandi'} benchmark is ₹${crop.msp2026.toLocaleString('en-IN')}/qtl and fair ${district.name} rates are ₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl. For clean, properly weighed stock, my target price is ₹${targetPrice.toLocaleString('en-IN')}/qtl with same-day payment. Please confirm your best rate.`;

  return {
    verdict,
    fairPriceMin: fairMin,
    fairPriceMax: fairMax,
    estimatedNetGain,
    spoilageRisk: {
      level: riskLevel,
      score: riskScore,
      reason: riskReason,
    },
    recommendedChannel: channel,
    summary,
    actionSteps,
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
    ? raw.actionSteps.filter((step) => typeof step === 'string' && step.trim()).slice(0, 3)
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
  const offlineFallback = calculateOfflineAdvice(input);
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return offlineFallback;
  }

  const { crop, district, moisture, quantityQtl, offeredPrice } =
    lookupContext(input);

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
    '- Keep actionSteps short, practical, and limited to 3 crisp English items.',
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
    return normalizeGeminiPayload(parsed, offlineFallback) || offlineFallback;
  } catch {
    return offlineFallback;
  } finally {
    clearTimeout(timeoutId);
  }
}
