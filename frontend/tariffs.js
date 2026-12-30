(function () {
    "use strict";

    /**
     * State-wise electricity tariff helpers for SolarPole.
     * Loaded by solar_advanced.html and unit-tested directly in Node/Vitest.
     */

const FALLBACK_NOTICE =
    "Using Delhi reference tariff. Your state is not yet supported.";

const DEFAULT_DELHI_TARIFF = {
    id: "in-dl-bses-residential",
    state: "Delhi",
    stateCode: "DL",
    discom: "BSES",
    category: "residential",
    billingMode: "telescopic",
    slabs: [
        { fromKwh: 0, toKwh: 200, ratePerKwh: 3.0 },
        { fromKwh: 200, toKwh: 400, ratePerKwh: 4.5 },
        { fromKwh: 400, toKwh: 800, ratePerKwh: 6.5 },
        { fromKwh: 800, toKwh: null, ratePerKwh: 8.0 },
    ],
    fixedChargePerMonth: 0,
    netMetering: {
        available: true,
        exportCreditPerKwh: 3.5,
        settlement: "annual",
    },
    source: "https://www.derc.gov.in/tariff-orders",
    effectiveFrom: "2024-04-01",
    lastVerified: "2026-12-30",
};

const STATE_NAME_TO_CODE = {
    "andhra pradesh": "AP",
    "arunachal pradesh": "AR",
    assam: "AS",
    bihar: "BR",
    chhattisgarh: "CG",
    goa: "GA",
    gujarat: "GJ",
    haryana: "HR",
    "himachal pradesh": "HP",
    jharkhand: "JH",
    karnataka: "KA",
    kerala: "KL",
    "madhya pradesh": "MP",
    maharashtra: "MH",
    manipur: "MN",
    meghalaya: "ML",
    mizoram: "MZ",
    nagaland: "NL",
    odisha: "OD",
    orissa: "OD",
    punjab: "PB",
    rajasthan: "RJ",
    sikkim: "SK",
    "tamil nadu": "TN",
    telangana: "TS",
    tripura: "TR",
    "uttar pradesh": "UP",
    uttarakhand: "UK",
    uttaranchal: "UK",
    "west bengal": "WB",
    "andaman and nicobar islands": "AN",
    "andaman and nicobar": "AN",
    chandigarh: "CH",
    "dadra and nagar haveli and daman and diu": "DN",
    "dadra and nagar haveli": "DN",
    "daman and diu": "DN",
    delhi: "DL",
    "nct of delhi": "DL",
    "national capital territory of delhi": "DL",
    "new delhi": "DL",
    "jammu and kashmir": "JK",
    ladakh: "LA",
    lakshadweep: "LD",
    puducherry: "PY",
    pondicherry: "PY",
};

function resolveStateCode(stateNameOrCode) {
    if (typeof stateNameOrCode !== "string") return null;
    const cleaned = stateNameOrCode.trim();
    if (!cleaned) return null;
    if (/^[A-Za-z]{2}$/.test(cleaned)) {
        return cleaned.toUpperCase();
    }
    const normalized = cleaned
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/\s+/g, " ");
    return STATE_NAME_TO_CODE[normalized] || null;
}

function getEffectiveTariff(tariffEntry) {
    if (
        tariffEntry &&
        Array.isArray(tariffEntry.slabs) &&
        tariffEntry.slabs.length > 0
    ) {
        return tariffEntry;
    }
    return DEFAULT_DELHI_TARIFF;
}

function calculateMonthlyTariffCost(monthlyKWh, tariffEntry) {
    if (typeof monthlyKWh !== "number" || !Number.isFinite(monthlyKWh) || monthlyKWh <= 0) {
        return 0;
    }
    const entry = getEffectiveTariff(tariffEntry);
    const slabs = entry.slabs;
    const fixedCharge =
        typeof entry.fixedChargePerMonth === "number" &&
        Number.isFinite(entry.fixedChargePerMonth) &&
        entry.fixedChargePerMonth > 0
            ? entry.fixedChargePerMonth
            : 0;

    let energyCost = 0;
    if (entry.billingMode === "whole") {
        let matched = slabs[slabs.length - 1];
        for (const slab of slabs) {
            const upper = slab.toKwh === null ? Infinity : slab.toKwh;
            if (monthlyKWh > slab.fromKwh && monthlyKWh <= upper) {
                matched = slab;
                break;
            }
        }
        energyCost = monthlyKWh * matched.ratePerKwh;
    } else {
        for (const slab of slabs) {
            if (monthlyKWh <= slab.fromKwh) break;
            const upper = slab.toKwh === null ? Infinity : slab.toKwh;
            const unitsInSlab = Math.min(monthlyKWh, upper) - slab.fromKwh;
            if (unitsInSlab > 0) {
                energyCost += unitsInSlab * slab.ratePerKwh;
            }
        }
    }

    return energyCost + fixedCharge;
}

function calculateAnnualTariffCost(annualKWh, tariffEntry) {
    if (typeof annualKWh !== "number" || !Number.isFinite(annualKWh) || annualKWh <= 0) {
        return 0;
    }
    return calculateMonthlyTariffCost(annualKWh / 12, tariffEntry) * 12;
}

function calculateBlendedTariffRate(annualKWh, tariffEntry) {
    if (typeof annualKWh !== "number" || !Number.isFinite(annualKWh) || annualKWh <= 0) {
        return 0;
    }
    return calculateAnnualTariffCost(annualKWh, tariffEntry) / annualKWh;
}

function getExportRatePerKwh(tariffEntry) {
    const entry = getEffectiveTariff(tariffEntry);
    const nm = entry.netMetering;
    if (!nm || !nm.available) return 0;
    const rate = nm.exportCreditPerKwh;
    return typeof rate === "number" && Number.isFinite(rate) && rate >= 0 ? rate : 0;
}

function getDelhiFallback(entries) {
    if (Array.isArray(entries)) {
        const found = entries.find((e) => e && e.stateCode === "DL");
        if (found) return found;
    }
    return DEFAULT_DELHI_TARIFF;
}

function selectTariffForState(entries, stateNameOrCode) {
    const matchedStateCode = resolveStateCode(stateNameOrCode);
    const list = Array.isArray(entries) ? entries : [];
    const match = matchedStateCode
        ? list.find((e) => e && e.stateCode === matchedStateCode)
        : null;

    if (match) {
        return {
            entry: match,
            isFallback: false,
            notice: "",
            matchedStateCode,
        };
    }

    return {
        entry: getDelhiFallback(list),
        isFallback: true,
        notice: FALLBACK_NOTICE,
        matchedStateCode,
    };
}

function getTariffById(entries, id) {
    const list = Array.isArray(entries) ? entries : [];
    const match = list.find((e) => e && e.id === id);
    return match || getDelhiFallback(list);
}

const SolarPoleTariffs = {
    FALLBACK_NOTICE,
    DEFAULT_DELHI_TARIFF,
    STATE_NAME_TO_CODE,
    resolveStateCode,
    calculateMonthlyTariffCost,
    calculateAnnualTariffCost,
    calculateBlendedTariffRate,
    getExportRatePerKwh,
    selectTariffForState,
    getTariffById,
};

if (typeof module !== "undefined" && module.exports) {
    module.exports = SolarPoleTariffs;
}
if (typeof window !== "undefined") {
    window.SolarPoleTariffs = SolarPoleTariffs;
}
})();
