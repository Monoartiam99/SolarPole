export const GRID_EMISSION_FACTOR_KG_PER_KWH = 0.79;
export const KG_PER_TREE_YEAR = 21.77;

export interface SolarCalculationInput {
  annualEnergyKwh: number;
  systemSizeKw: number;
  netSystemCostInr: number;
  paybackYears: number;
  roiPercent: number;
  npvInr: number;
  irrPercent: number;
  lcoePerKwhInr: number;
  investmentRating: string;
}

export interface SharedReportValues {
  annualEnergy: string;
  systemSize: string;
  netSystemCost: string;
  paybackYears: string;
  roiPercent: string;
  npv: string;
  irr: string;
  lcoe: string;
  co2Avoided: string;
  treeEquivalent: string;
  investmentRating: string;
  emissionFactor: string;
}

export function formatINR(amount: number, decimals = 0): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(safe);
}

export function formatKwh(kwh: number, decimals = 0): string {
  const safe = Number.isFinite(kwh) ? kwh : 0;
  return `${safe.toFixed(decimals)} kWh`;
}

export function formatCO2(kg: number): string {
  const safe = Number.isFinite(kg) ? kg : 0;
  if (Math.abs(safe) >= 1000) {
    return `${(safe / 1000).toFixed(2)} tonnes CO₂`;
  }
  return `${safe.toFixed(1)} kg CO₂`;
}

export function createImmutableResults(input: SolarCalculationInput): Readonly<{
  raw: Readonly<SolarCalculationInput>;
  co2AvoidedKg: number;
  treeEquivalentCount: number;
  emissionFactorKgPerKwh: number;
}> {
  const co2AvoidedKg = input.annualEnergyKwh * GRID_EMISSION_FACTOR_KG_PER_KWH;
  const treeEquivalentCount = Math.round(co2AvoidedKg / KG_PER_TREE_YEAR);

  return Object.freeze({
    raw: Object.freeze({ ...input }),
    co2AvoidedKg,
    treeEquivalentCount,
    emissionFactorKgPerKwh: GRID_EMISSION_FACTOR_KG_PER_KWH
  });
}

function buildSharedView(
  results: ReturnType<typeof createImmutableResults>
): SharedReportValues {
  const { raw, co2AvoidedKg, treeEquivalentCount, emissionFactorKgPerKwh } = results;
  return {
    annualEnergy: formatKwh(raw.annualEnergyKwh, 0),
    systemSize: `${raw.systemSizeKw.toFixed(2)} kW`,
    netSystemCost: formatINR(raw.netSystemCostInr, 0),
    paybackYears: `${raw.paybackYears.toFixed(1)} years`,
    roiPercent: `${raw.roiPercent.toFixed(1)}%`,
    npv: formatINR(raw.npvInr, 0),
    irr: `${raw.irrPercent.toFixed(1)}%`,
    lcoe: `${formatINR(raw.lcoePerKwhInr, 2)}/kWh`,
    co2Avoided: formatCO2(co2AvoidedKg),
    treeEquivalent: `${treeEquivalentCount} trees`,
    investmentRating: raw.investmentRating,
    emissionFactor: `${emissionFactorKgPerKwh.toFixed(2)} kg CO₂/kWh`
  };
}

export function dashboardModel(
  results: ReturnType<typeof createImmutableResults>
): SharedReportValues {
  return buildSharedView(results);
}

export function pdfModel(
  results: ReturnType<typeof createImmutableResults>
): SharedReportValues {
  return buildSharedView(results);
}