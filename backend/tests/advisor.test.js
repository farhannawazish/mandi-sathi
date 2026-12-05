import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../app.js';
import { BIHAR_CROPS, BIHAR_DISTRICTS, BIHAR_PRESETS } from '../data/biharMandiData.js';
import { calculateOfflineAdvice, lookupContext } from '../utils/geminiService.js';

async function withServer(fn) {
  const app = createApp();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('lookupContext clamps quantities and falls back on unknown IDs', () => {
  const ctx = lookupContext({
    cropId: 'unknown-crop',
    districtId: 'unknown-district',
    moistureId: 'invalid',
    quantityQtl: -50,
    offeredPrice: 'not-a-number',
  });

  assert.equal(ctx.crop.id, BIHAR_CROPS[0].id);
  assert.equal(ctx.district.id, BIHAR_DISTRICTS[0].id);
  assert.equal(ctx.quantityQtl, 1);
  assert.equal(ctx.offeredPrice, 0);

  const clampedMax = lookupContext({ quantityQtl: 999999, offeredPrice: 500000 });
  assert.equal(clampedMax.quantityQtl, 5000);
  assert.equal(clampedMax.offeredPrice, 100000);
});

test('calculateOfflineAdvice enforces verdicts and <=10-word action steps for Bihar presets', () => {
  const expectedVerdicts = {
    'purnea-maize': 'DRY & HOLD',
    'patna-paddy': 'DRY & HOLD',
    'muzaffarpur-litchi': 'COLD STORAGE',
  };

  for (const preset of BIHAR_PRESETS) {
    const res = calculateOfflineAdvice(preset.values);
    assert.equal(res.verdict, expectedVerdicts[preset.id]);
    assert.ok(res.fairPriceMin > 0 && res.fairPriceMax >= res.fairPriceMin);
    assert.ok(res.estimatedNetGain > 0);
    assert.equal(res.actionSteps.length, 3);
    for (const step of res.actionSteps) {
      const words = step.trim().split(/\s+/).length;
      assert.ok(words <= 10, `Step exceeded 10 words (${words}): ${step}`);
    }
    assert.ok(res.buyerPitch.includes('quintals'));
  }

  const sellNow = calculateOfflineAdvice({
    cropId: 'wheat',
    districtId: 'arrah',
    quantityQtl: 30,
    moistureId: 'dry',
    offeredPrice: 2650,
  });
  assert.equal(sellNow.verdict, 'SELL NOW');
});

test('Express API serves security headers, health, rates, analyze, and history', async () => {
  await withServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
    assert.equal(healthRes.headers.get('x-powered-by'), null);

    const rates = await fetch(`${baseUrl}/api/mandi-rates`).then((r) => r.json());
    assert.equal(rates.crops.length, 5);
    assert.equal(rates.districts.length, 6);
    assert.equal(rates.presets.length, 3);

    const analyzeRes = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(BIHAR_PRESETS[0].values),
    });
    assert.equal(analyzeRes.status, 200);
    const analyzed = await analyzeRes.json();
    assert.equal(analyzed.advice.verdict, 'DRY & HOLD');

    const hist = await fetch(`${baseUrl}/api/history`).then((r) => r.json());
    assert.ok(hist.history.length >= 1);

    const cleared = await fetch(`${baseUrl}/api/history`, {
      method: 'DELETE',
    }).then((r) => r.json());
    assert.equal(cleared.cleared, true);
  });
});

test('Express API rejects malformed JSON with 400 and enforces CORS allowlist', async () => {
  const prevCors = process.env.CORS_ORIGIN;
  process.env.CORS_ORIGIN = 'https://mandi-sathi.vercel.app';

  try {
    await withServer(async (baseUrl) => {
      const badJsonRes = await fetch(`${baseUrl}/api/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{invalid-json',
      });
      assert.equal(badJsonRes.status, 400);
      const badJsonBody = await badJsonRes.json();
      assert.equal(badJsonBody.error, 'Invalid JSON request body');

      const blockedCors = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: 'https://evil.example.com' },
      });
      assert.equal(blockedCors.status, 403);
    });
  } finally {
    if (prevCors === undefined) {
      delete process.env.CORS_ORIGIN;
    } else {
      process.env.CORS_ORIGIN = prevCors;
    }
  }
});
