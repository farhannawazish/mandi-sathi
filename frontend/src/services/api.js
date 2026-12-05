import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  BIHAR_PRESETS,
  MOISTURE_CONDITIONS,
} from '../data/biharMandiData.js';

function resolveApiBase() {
  const raw = import.meta.env?.VITE_API_BASE_URL?.trim();
  if (!raw) return '/api';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

const API_BASE = resolveApiBase();

function lookupContext(
  input,
  crops = BIHAR_CROPS,
  districts = BIHAR_DISTRICTS,
  conditions = MOISTURE_CONDITIONS
) {
  const crop = crops.find((item) => item.id === input.cropId) || crops[0];
  const district =
    districts.find((item) => item.id === input.districtId) || districts[0];
  const moisture =
    conditions.find((item) => item.id === input.moistureId) || conditions[0];
  const quantityQtl = Math.max(1, Number(input.quantityQtl) || 1);
  const offeredPrice = Math.max(0, Number(input.offeredPrice) || 0);
  return { crop, district, moisture, quantityQtl, offeredPrice };
}

export function calculateClientOfflineAdvice(input, catalog = {}) {
  const crops = catalog.crops || BIHAR_CROPS;
  const districts = catalog.districts || BIHAR_DISTRICTS;
  const conditions = catalog.moistureConditions || MOISTURE_CONDITIONS;

  const { crop, district, moisture, quantityQtl, offeredPrice } = lookupContext(
    input,
    crops,
    districts,
    conditions
  );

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
      riskReason = 'Fresh produce loses value quickly; lock in this fair rate today.';
      summary = `Your ₹${offeredPrice.toLocaleString('en-IN')}/qtl bid meets the ${district.name} fair floor.`;
      actionSteps = [
        'Dispatch early morning in ventilated crates to avoid heat.',
        'Confirm digital weighing and same-day UPI settlement first.',
        'Grade out bruised fruit to protect Grade-A rates.',
      ];
    } else {
      verdict = 'COLD STORAGE';
      channel = crop.primaryChannel;
      postHarvestCostPerQtl = crop.storageCostPerQtl || 180;
      riskReason = 'High spoilage risk within 24–48 hours without cooling.';
      summary = `Trader bid is below ${district.name} fair value (₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl).`;
      actionSteps = [
        'Shift stock to nearby cold storage within 6 hours.',
        'Contact FPO or list on eNAM for metro buyers.',
        'Pre-cool and grade into uniform boxes for better bids.',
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
    riskReason = 'Moisture above 17% fails PACS norms and brings steep cuts.';
    summary = `Sun-drying wet ${crop.name} recovers full ${district.name} MSP and mandi rates.`;
    actionSteps = [
      'Sun-dry on tarpaulin for 2 days below 14% moisture.',
      crop.pacsEligible
        ? 'Test moisture at PACS center (17% cutoff) for MSP.'
        : 'Verify <14% moisture and list on eNAM mandi.',
      'Store in dry, raised airtight bags away from walls.',
    ];
  } else if (moisture.id === 'medium' && offeredPrice < fairMin * 0.95) {
    verdict = 'DRY & HOLD';
    postHarvestCostPerQtl = crop.dryingCostPerQtl;
    riskLevel = 'Medium';
    riskScore = 50;
    channel = crop.primaryChannel;
    riskReason = '14–17% moisture invites deductions; brief drying protects price.';
    summary = `Brief sun-drying pushes your lot above the ₹${fairMin.toLocaleString('en-IN')}/qtl floor.`;
    actionSteps = [
      'Sun-dry 1 day until grains crack cleanly (<14%).',
      `Request ₹${fairMin.toLocaleString('en-IN')}–₹${fairMax.toLocaleString('en-IN')}/qtl at ${district.name}.`,
      'Keep Aadhaar, land receipt, and passbook ready for payment.',
    ];
  } else if (offeredPrice < fairMin * 0.92) {
    verdict = 'DRY & HOLD';
    postHarvestCostPerQtl = crop.storageCostPerQtl;
    riskLevel = 'Low';
    riskScore = 22;
    channel = crop.primaryChannel;
    riskReason = 'Dry stock stores safely; holding avoids selling below benchmark.';
    summary = `Bid trails ${district.name} fair rate by ₹${(fairMin - offeredPrice).toLocaleString('en-IN')}/qtl.`;
    actionSteps = [
      'Hold dry stock in raised bags, skip low bids.',
      'Compare active bids at district mandi or PACS.',
      'Factor ₹50/qtl transport before moving grain to mandi.',
    ];
  } else {
    verdict = 'SELL NOW';
    channel =
      offeredPrice >= fairMid ? 'Local Buyer / Direct Farm-Gate Sale' : crop.primaryChannel;
    riskLevel = moisture.id === 'dry' ? 'Low' : 'Medium';
    riskScore = moisture.id === 'dry' ? 18 : 42;
    riskReason =
      moisture.id === 'dry'
        ? 'Dry grain and competitive offer minimize storage risk.'
        : 'Competitive bid; sell promptly before moisture warms bags.';
    summary = `Offered ₹${offeredPrice.toLocaleString('en-IN')}/qtl aligns with ${district.name} mandi benchmarks.`;
    actionSteps = [
      'Weigh on electronic scales with zero arbitrary cuts.',
      'Verify PACS or eNAM rate before finalizing sale.',
      'Collect signed receipt and full UPI/bank payment upfront.',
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
    fairTarget: targetPrice,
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

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

export async function fetchMandiRates() {
  const localFallback = {
    season: '2026–27',
    aiConfigured: false,
    backendConnected: false,
    crops: BIHAR_CROPS,
    districts: BIHAR_DISTRICTS,
    moistureConditions: MOISTURE_CONDITIONS,
    presets: BIHAR_PRESETS,
  };

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return localFallback;
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE}/mandi-rates`, {}, 5000);
    if (!res.ok) return localFallback;
    const data = await res.json();
    return {
      ...localFallback,
      ...data,
      backendConnected: true,
    };
  } catch {
    return localFallback;
  }
}

export async function analyzeOffer(input, catalog = {}) {
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;

  if (isOnline) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE}/analyze`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        },
        9500
      );

      if (res.ok) {
        const data = await res.json();
        if (data?.advice) {
          return {
            advice: data.advice,
            entry: data.entry,
            backendConnected: true,
          };
        }
      }
    } catch {
      // Fall through cleanly to local deterministic engine.
    }
  }

  const crops = catalog.crops || BIHAR_CROPS;
  const districts = catalog.districts || BIHAR_DISTRICTS;
  const conditions = catalog.moistureConditions || MOISTURE_CONDITIONS;
  const { crop, district, quantityQtl, offeredPrice, moisture } = lookupContext(
    input,
    crops,
    districts,
    conditions
  );
  const advice = calculateClientOfflineAdvice(input, catalog);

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

  return { advice, entry, backendConnected: false };
}

export async function fetchRemoteHistory() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }
  try {
    const res = await fetchWithTimeout(`${API_BASE}/history`, {}, 3000);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data?.history) ? data.history : null;
  } catch {
    return null;
  }
}

export async function clearRemoteHistory() {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return;
  }
  try {
    await fetchWithTimeout(`${API_BASE}/history`, { method: 'DELETE' }, 3000);
  } catch {
    // Ignore offline clear failure; localStorage is still cleared.
  }
}
