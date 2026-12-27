import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';

const html = readFileSync(new URL('../frontend/solar_advanced.html', import.meta.url), 'utf8');
const source = html.match(/\/\/ BEGIN SOLAR MATH\r?\n([\s\S]*?)\/\/ END SOLAR MATH/);
if (!source) throw new Error('Solar calculation helpers not found');

// Execute only the calculator's pure helpers, without browser or network APIs.
const math = {};
runInNewContext(source[1], math, { filename: 'solar_advanced.html' });

describe('tilt derating', () => {
  it('has no loss at the 28° optimum', () => {
    // Calculator rule: 1 - 0.004 × 0.
    expect(math.calculateTiltDerating(28)).toBe(1);
  });

  it('loses 0.4% per degree in either direction', () => {
    // Calculator rule: 1 - 0.004 × 10 = 0.96.
    expect(math.calculateTiltDerating(18)).toBeCloseTo(0.96);
    expect(math.calculateTiltDerating(38)).toBeCloseTo(0.96);
  });

  it('uses the calculator’s 87% floor for extreme tilt', () => {
    // 90° would give 1 - 0.004 × 62 = 0.752 before applying the floor.
    expect(math.calculateTiltDerating(90)).toBe(0.87);
  });
});

describe('tiered tariffs', () => {
  it.each([
    [0, 0, 0], // No usage means no charges or blended rate.
    [200, 600, 3], // 200 × ₹3.
    [400, 1500, 3.75], // ₹600 + 200 × ₹4.50.
    [800, 4100, 5.125], // ₹1,500 + 400 × ₹6.50.
    [801, 4108, 4108 / 801], // ₹4,100 + one unit at ₹8.
  ])('calculates annual cost and blended rate for %i kWh/month', (monthlyUnits, monthlyCost, rate) => {
    // Slabs are monthly in the calculator. Annual cost is 12 identical bills.
    expect(math.calculateAnnualTariffCost(monthlyUnits * 12)).toBe(monthlyCost * 12);
    expect(math.calculateBlendedTariffRate(monthlyUnits * 12)).toBeCloseTo(rate);
  });
});

describe('NPV and IRR', () => {
  it('matches a two-year spreadsheet cash-flow example', () => {
    // Year 0 / 1 / 2: -1000, +550, +605.
    // At 10% the discounted flows are -1000, +500, +500, so NPV = 0 and IRR = 10%.
    expect(math.calculateNPV([-1000, 550, 605], 0.1)).toBeCloseTo(0);
    expect(math.calcIRR([-1000, 550, 605])).toBeCloseTo(0.1, 7);
  });

  it('accepts a negative return', () => {
    // NPV at 0% is -100 + 80 = -20. IRR solves 80 / (1 + r) = 100.
    expect(math.calculateNPV([-100, 80], 0)).toBe(-20);
    expect(math.calcIRR([-100, 80])).toBeCloseTo(-0.2, 7);
  });

  it('rejects a finite rate that does not satisfy the NPV equation', () => {
    expect(math.calcIRR([609, 722, 609, -140])).toBe(0);
  });

  it('handles all-negative cash flows', () => {
    // At 10%, -100 - 11 / 1.1 = -110. With no inflow, IRR has no root.
    expect(math.calculateNPV([-100, -11], 0.1)).toBeCloseTo(-110);
    expect(math.calcIRR([-100, -11])).toBe(0);
  });
});

describe('LCOE', () => {
  it('divides total discounted cost by total discounted energy', () => {
    // Hand-calculated present values: ₹1,000 initially + ₹110/1.1; 242 kWh/1.1.
    expect(math.calculateLCOE(1100, 220)).toBe(5);
  });

  it('supports fractional cost per unit', () => {
    // Hand-calculated ₹900 / 400 kWh = ₹2.25/kWh.
    expect(math.calculateLCOE(900, 400)).toBe(2.25);
  });

  it('uses the calculator’s zero-generation fallback', () => {
    // The calculator reports 0 when discounted energy is 0.
    expect(math.calculateLCOE(900, 0)).toBe(0);
  });
});

describe('25-year degradation', () => {
  it('applies 2% loss in year 1', () => {
    // 1,000 × 0.98 = 980 kWh.
    expect(math.calculateDegradedProduction(1000, 1)).toBe(980);
  });

  it('compounds 0.5% after year 1', () => {
    // 980 × 0.995 = 975.1 kWh, including when production is already derated.
    expect(math.calculateDegradedProduction(1000, 2)).toBeCloseTo(975.1);
    expect(math.calculateDegradedProduction(980, 2, 1)).toBeCloseTo(975.1);
  });

  it('compounds 24 subsequent losses by year 25', () => {
    // Spreadsheet formula: =1000*0.98*0.995^24.
    expect(math.calculateDegradedProduction(1000, 25)).toBeCloseTo(868.9204403, 6);
  });

  it('keeps generation at zero with zero panels', () => {
    // Zero panels give zero initial production, and each year's factor multiplies zero.
    expect(math.calculateDegradedProduction(0, 25)).toBe(0);
  });
});
