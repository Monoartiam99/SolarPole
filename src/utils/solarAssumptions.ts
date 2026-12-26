export const DEFAULTS = {
  costPerWatt: 48,
  annualUsageKwh: 6000,
  tariffSlabs: [3.0, 4.5, 6.5, 8.0],
  exportCredit: 3.5,
  discountRate: 8,
  tariffInflation: 3,
  maintenancePerKw: 800,
  maintenanceEscalation: 2,
  systemEfficiency: 92,
  degradationYear1: 2,
  degradationAnnual: 0.5,
  emissionFactor: 0.79
} as const;

export type Assumptions = {
  -readonly [K in keyof typeof DEFAULTS]: (typeof DEFAULTS)[K] extends readonly any[]
    ? number[]
    : number;
};

export type ScalarAssumptionKey = Exclude<keyof Assumptions, "tariffSlabs">;

export interface AssumptionMeta {
  key: ScalarAssumptionKey;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export const ASSUMPTION_FIELDS: AssumptionMeta[] = [
  { key: "costPerWatt", label: "System Cost per Watt", unit: "₹/W", min: 20, max: 120, step: 0.5 },
  { key: "annualUsageKwh", label: "Annual Usage", unit: "kWh/year", min: 0, max: 100000, step: 100 },
  { key: "exportCredit", label: "Export Credit", unit: "₹/kWh", min: 0, max: 15, step: 0.1 },
  { key: "discountRate", label: "Discount Rate", unit: "%", min: 0, max: 25, step: 0.5 },
  { key: "tariffInflation", label: "Tariff Inflation", unit: "%", min: 0, max: 15, step: 0.5 },
  { key: "maintenancePerKw", label: "Annual Maintenance", unit: "₹/kW/year", min: 0, max: 5000, step: 50 },
  { key: "maintenanceEscalation", label: "Maintenance Escalation", unit: "%", min: 0, max: 10, step: 0.5 },
  { key: "systemEfficiency", label: "System Efficiency", unit: "%", min: 70, max: 100, step: 0.5 },
  { key: "degradationYear1", label: "Year 1 Degradation", unit: "%", min: 0, max: 10, step: 0.1 },
  { key: "degradationAnnual", label: "Annual Degradation", unit: "%", min: 0, max: 10, step: 0.1 },
  { key: "emissionFactor", label: "Grid Emission Factor", unit: "kg CO₂/kWh", min: 0.1, max: 1.5, step: 0.01 }
];

export const ASSUMPTIONS_STORAGE_KEY = "solarpole.assumptions.v1";

export function cloneDefaultAssumptions(): Assumptions {
  return {
    ...DEFAULTS,
    tariffSlabs: [...DEFAULTS.tariffSlabs]
  };
}

export function validateScalarAssumption(
  key: ScalarAssumptionKey,
  rawValue: string
): { valid: true; value: number } | { valid: false; error: string } {
  const meta = ASSUMPTION_FIELDS.find((f) => f.key === key);
  if (!meta) return { valid: false, error: "Unknown assumption field." };

  const trimmed = rawValue.trim();
  if (trimmed === "") {
    return { valid: false, error: `Enter a numeric value (${meta.unit}).` };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return { valid: false, error: `Must be a valid number (${meta.unit}).` };
  }
  if (parsed < 0) {
    return { valid: false, error: `Negative values are not allowed (${meta.unit}).` };
  }
  if (parsed < meta.min || parsed > meta.max) {
    return {
      valid: false,
      error: `Expected between ${meta.min} and ${meta.max} ${meta.unit}.`
    };
  }

  return { valid: true, value: parsed };
}

export function parseTariffSlabs(rawInput: string): { valid: true; slabs: number[] } | { valid: false; error: string } {
  const parts = rawInput
    .split(/[,/]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return { valid: false, error: "Provide at least one tariff slab (₹/unit)." };
  }

  const slabs: number[] = [];
  for (const part of parts) {
    const num = Number(part);
    if (!Number.isFinite(num) || num < 0 || num > 30) {
      return { valid: false, error: "Each slab must be a number between 0 and 30 ₹/unit." };
    }
    slabs.push(num);
  }

  return { valid: true, slabs };
}

export function loadSavedAssumptions(): Assumptions {
  const fallback = cloneDefaultAssumptions();
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(ASSUMPTIONS_STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw) as Partial<Assumptions>;
    if (!parsed || typeof parsed !== "object") return fallback;

    const merged = cloneDefaultAssumptions();
    for (const field of ASSUMPTION_FIELDS) {
      const candidate = parsed[field.key];
      if (typeof candidate === "number" && Number.isFinite(candidate) && candidate >= 0) {
        (merged[field.key] as number) = candidate;
      }
    }

    if (Array.isArray(parsed.tariffSlabs) && parsed.tariffSlabs.length > 0) {
      const validSlabs = parsed.tariffSlabs.filter(
        (n): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0
      );
      if (validSlabs.length > 0) {
        merged.tariffSlabs = validSlabs;
      }
    }

    return merged;
  } catch {
    return fallback;
  }
}

export function saveAssumptions(assumptions: Assumptions): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(ASSUMPTIONS_STORAGE_KEY, JSON.stringify(assumptions));
  } catch {
    // Ignore storage quota / privacy-mode errors so the app never breaks
  }
}

export function isAssumptionEdited<K extends keyof Assumptions>(
  key: K,
  current: Assumptions
): boolean {
  if (key === "tariffSlabs") {
    return JSON.stringify(current.tariffSlabs) !== JSON.stringify(DEFAULTS.tariffSlabs);
  }
  return current[key] !== DEFAULTS[key];
}

export interface SolarCalculatorInputs {
  systemWatts: number;
  annualGenerationKwh?: number;
  subsidyInr?: number;
  years?: number;
}

export interface SolarCalculationResult {
  systemWatts: number;
  systemKw: number;
  grossCostInr: number;
  netCostInr: number;
  annualGenerationKwh: number;
  annualSavingsInr: number;
  paybackYears: number;
  roiPercent: number;
  co2AvoidedKgYear1: number;
  assumptionsUsed: Assumptions;
}

/**
 * Pure calculation function: reads only `inputs` and `assumptions` (never globals).
 */
export function calculateSolar(
  inputs: SolarCalculatorInputs,
  assumptions: Assumptions = DEFAULTS
): SolarCalculationResult {
  const effectiveAssumptions: Assumptions = {
    ...DEFAULTS,
    ...assumptions,
    tariffSlabs: Array.isArray(assumptions?.tariffSlabs) && assumptions.tariffSlabs.length > 0
      ? [...assumptions.tariffSlabs]
      : [...DEFAULTS.tariffSlabs]
  };

  const systemWatts = Math.max(0, inputs.systemWatts);
  const systemKw = systemWatts / 1000;
  const grossCostInr = systemWatts * effectiveAssumptions.costPerWatt;
  const subsidyInr = Math.max(0, inputs.subsidyInr ?? 0);
  const netCostInr = Math.max(0, grossCostInr - subsidyInr);

  const efficiencyFactor = effectiveAssumptions.systemEfficiency / 100;
  const yr1Retention = 1 - effectiveAssumptions.degradationYear1 / 100;
  const annualGenerationKwh = Math.round(
    (inputs.annualGenerationKwh ?? effectiveAssumptions.annualUsageKwh) *
      efficiencyFactor *
      yr1Retention
  );

  const avgTariff =
    effectiveAssumptions.tariffSlabs.reduce((sum, v) => sum + v, 0) /
    effectiveAssumptions.tariffSlabs.length;
  const blendedRate = avgTariff * 0.75 + effectiveAssumptions.exportCredit * 0.25;

  const yr1Maintenance = systemKw * effectiveAssumptions.maintenancePerKw;
  const annualSavingsInr = Math.round(annualGenerationKwh * blendedRate - yr1Maintenance);

  const paybackYears =
    annualSavingsInr > 0
      ? Number((netCostInr / annualSavingsInr).toFixed(1))
      : Number.POSITIVE_INFINITY;

  const horizonYears = inputs.years ?? 25;
  const totalNetBenefit = annualSavingsInr * horizonYears - netCostInr;
  const roiPercent =
    netCostInr > 0 ? Number(((totalNetBenefit / netCostInr) * 100).toFixed(1)) : 0;

  const co2AvoidedKgYear1 = Number(
    (annualGenerationKwh * effectiveAssumptions.emissionFactor).toFixed(1)
  );

  return {
    systemWatts,
    systemKw,
    grossCostInr,
    netCostInr,
    annualGenerationKwh,
    annualSavingsInr,
    paybackYears,
    roiPercent,
    co2AvoidedKgYear1,
    assumptionsUsed: {
      ...effectiveAssumptions,
      tariffSlabs: [...effectiveAssumptions.tariffSlabs]
    }
  };
}

export function formatAssumptionsForPdf(assumptions: Assumptions): string[] {
  const lines = ASSUMPTION_FIELDS.map(
    (f) => `${f.label} (${f.key}): ${assumptions[f.key]} ${f.unit}`
  );
  lines.push(`Tariff Slabs (tariffSlabs): ${assumptions.tariffSlabs.join(" / ")} ₹/unit`);
  return lines;
}