import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { validateTariffsData } from '../scripts/validate-tariffs.mjs';

const tariffsSource = readFileSync(
  new URL('../frontend/tariffs.js', import.meta.url),
  'utf8',
);
const tariffSandbox = { module: { exports: {} }, exports: {}, window: {} };
runInNewContext(tariffsSource, tariffSandbox, { filename: 'tariffs.js' });
const tariffs = tariffSandbox.module.exports;

const dataset = JSON.parse(
  readFileSync(new URL('../data/tariffs.json', import.meta.url), 'utf8'),
);

const sampleSlabs = [
  { fromKwh: 0, toKwh: 200, ratePerKwh: 3.0 },
  { fromKwh: 200, toKwh: 400, ratePerKwh: 4.5 },
  { fromKwh: 400, toKwh: null, ratePerKwh: 6.5 },
];

describe('telescopic vs whole billing', () => {
  const telescopicEntry = {
    billingMode: 'telescopic',
    slabs: sampleSlabs,
    fixedChargePerMonth: 0,
  };
  const wholeEntry = {
    billingMode: 'whole',
    slabs: sampleSlabs,
    fixedChargePerMonth: 0,
  };

  it('produces distinct hand-verified bills for 350 kWh/month', () => {
    // Telescopic: 200 × ₹3.00 + 150 × ₹4.50 = ₹600 + ₹675 = ₹1,275
    // Whole:      350 × ₹4.50 = ₹1,575
    expect(tariffs.calculateMonthlyTariffCost(350, telescopicEntry)).toBeCloseTo(1275);
    expect(tariffs.calculateMonthlyTariffCost(350, wholeEntry)).toBeCloseTo(1575);
    expect(tariffs.calculateAnnualTariffCost(350 * 12, telescopicEntry)).toBeCloseTo(1275 * 12);
    expect(tariffs.calculateAnnualTariffCost(350 * 12, wholeEntry)).toBeCloseTo(1575 * 12);
  });

  it('handles exact slab boundaries correctly', () => {
    expect(tariffs.calculateMonthlyTariffCost(0, telescopicEntry)).toBe(0);
    expect(tariffs.calculateMonthlyTariffCost(200, telescopicEntry)).toBeCloseTo(600);
    expect(tariffs.calculateMonthlyTariffCost(201, telescopicEntry)).toBeCloseTo(604.5);
    expect(tariffs.calculateMonthlyTariffCost(400, telescopicEntry)).toBeCloseTo(1500);
    expect(tariffs.calculateMonthlyTariffCost(401, telescopicEntry)).toBeCloseTo(1506.5);

    expect(tariffs.calculateMonthlyTariffCost(0, wholeEntry)).toBe(0);
    expect(tariffs.calculateMonthlyTariffCost(200, wholeEntry)).toBeCloseTo(600);
    expect(tariffs.calculateMonthlyTariffCost(201, wholeEntry)).toBeCloseTo(201 * 4.5);
    expect(tariffs.calculateMonthlyTariffCost(400, wholeEntry)).toBeCloseTo(1800);
    expect(tariffs.calculateMonthlyTariffCost(401, wholeEntry)).toBeCloseTo(401 * 6.5);
  });

  it('includes fixed monthly charges on non-zero consumption', () => {
    const withFixed = { ...telescopicEntry, fixedChargePerMonth: 130 };
    expect(tariffs.calculateMonthlyTariffCost(200, withFixed)).toBeCloseTo(730);
    expect(tariffs.calculateMonthlyTariffCost(0, withFixed)).toBe(0);
  });
});

describe('state detection and fallback', () => {
  it('matches supported states including Nominatim aliases', () => {
    const mh = tariffs.selectTariffForState(dataset.entries, 'Maharashtra');
    expect(mh.isFallback).toBe(false);
    expect(mh.entry.stateCode).toBe('MH');
    expect(mh.notice).toBe('');

    const dl = tariffs.selectTariffForState(dataset.entries, 'NCT of Delhi');
    expect(dl.isFallback).toBe(false);
    expect(dl.entry.stateCode).toBe('DL');

    const ka = tariffs.selectTariffForState(dataset.entries, 'Karnataka');
    expect(ka.isFallback).toBe(false);
    expect(ka.entry.billingMode).toBe('whole');
  });

  it('falls back to Delhi with a clear notice for unsupported states', () => {
    for (const state of ['Sikkim', 'Goa', '', null]) {
      const result = tariffs.selectTariffForState(dataset.entries, state);
      expect(result.isFallback).toBe(true);
      expect(result.entry.stateCode).toBe('DL');
      expect(result.notice).toBe('Using Delhi reference tariff. Your state is not yet supported.');
    }
  });

  it('changes blended rate, annual savings, and payback between states', () => {
    const delhi = tariffs.getTariffById(dataset.entries, 'in-dl-bses-residential');
    const maharashtra = tariffs.getTariffById(dataset.entries, 'in-mh-msedcl-residential');

    const annualUsage = 6000;
    const netCost = 240000;
    const selfConsumed = 4200;
    const exported = 1800;

    const dlSavings =
      selfConsumed * tariffs.calculateBlendedTariffRate(annualUsage, delhi) +
      exported * tariffs.getExportRatePerKwh(delhi);
    const mhSavings =
      selfConsumed * tariffs.calculateBlendedTariffRate(annualUsage, maharashtra) +
      exported * tariffs.getExportRatePerKwh(maharashtra);

    expect(mhSavings).not.toBeCloseTo(dlSavings);
    expect(netCost / mhSavings).not.toBeCloseTo(netCost / dlSavings);
  });
});

describe('validateTariffsData', () => {
  it('passes on the repository data/tariffs.json', () => {
    expect(validateTariffsData(dataset)).toEqual([]);
  });

  it('rejects slab gaps, overlaps, bad rates, invalid dates, and missing/placeholder URLs', () => {
    const broken = structuredClone(dataset);
    broken.entries[0].slabs = [
      { fromKwh: 0, toKwh: 200, ratePerKwh: 3.0 },
      { fromKwh: 250, toKwh: 400, ratePerKwh: -1 },
      { fromKwh: 350, toKwh: 800, ratePerKwh: 6.5 },
    ];
    broken.entries[0].source = 'https://example.invalid/tariff';
    broken.entries[0].effectiveFrom = '2026-02-31';

    const errors = validateTariffsData(broken);
    expect(errors.length).toBeGreaterThanOrEqual(5);
    expect(errors.some((e) => e.includes('contiguous'))).toBe(true);
    expect(errors.some((e) => e.includes('ratePerKwh'))).toBe(true);
    expect(errors.some((e) => e.includes('toKwh = null'))).toBe(true);
    expect(errors.some((e) => e.includes('source'))).toBe(true);
    expect(errors.some((e) => e.includes('effectiveFrom'))).toBe(true);
  });
});
