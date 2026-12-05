import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeOffer,
  calculateClientOfflineAdvice,
  resolveApiBase,
} from '../src/services/api.js';
import {
  BIHAR_CROPS,
  BIHAR_DISTRICTS,
  BIHAR_PRESETS,
  MOISTURE_CONDITIONS,
} from '../src/data/biharMandiData.js';
import { calculateOfflineAdvice } from '../../backend/utils/geminiService.js';

test('resolveApiBase normalizes local and production URLs', () => {
  assert.equal(resolveApiBase(undefined), '/api');
  assert.equal(resolveApiBase(''), '/api');
  assert.equal(
    resolveApiBase('https://mandi-sathi-backend.onrender.com'),
    'https://mandi-sathi-backend.onrender.com/api'
  );
  assert.equal(
    resolveApiBase('https://mandi-sathi-backend.onrender.com/'),
    'https://mandi-sathi-backend.onrender.com/api'
  );
  assert.equal(
    resolveApiBase('https://mandi-sathi-backend.onrender.com/api/'),
    'https://mandi-sathi-backend.onrender.com/api'
  );
});

test('client offline advisor matches backend engine across all crops and moisture levels', () => {
  for (const crop of BIHAR_CROPS) {
    for (const district of BIHAR_DISTRICTS) {
      for (const moisture of MOISTURE_CONDITIONS) {
        const input = {
          cropId: crop.id,
          districtId: district.id,
          quantityQtl: 20,
          moistureId: moisture.id,
          offeredPrice: Math.round(crop.msp2026 * 0.9),
        };
        const clientRes = calculateClientOfflineAdvice(input);
        const backendRes = calculateOfflineAdvice(input);
        assert.deepEqual(clientRes, backendRes);
      }
    }
  }
});

test('analyzeOffer falls back cleanly when browser is offline', async () => {
  const originalNavigator = globalThis.navigator;
  Object.defineProperty(globalThis, 'navigator', {
    value: { onLine: false },
    configurable: true,
  });

  try {
    const res = await analyzeOffer(BIHAR_PRESETS[0].values);
    assert.equal(res.backendConnected, false);
    assert.equal(res.advice.engineSource, 'offline');
    assert.equal(res.advice.verdict, 'DRY & HOLD');
    assert.equal(res.advice.actionSteps.length, 3);
  } finally {
    Object.defineProperty(globalThis, 'navigator', {
      value: originalNavigator,
      configurable: true,
    });
  }
});
