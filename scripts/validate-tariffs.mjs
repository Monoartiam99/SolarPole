import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const STATE_CODE_RE = /^[A-Z]{2}$/;
const VALID_BILLING_MODES = new Set(["telescopic", "whole"]);
const PLACEHOLDER_HOSTS = new Set(["example.invalid", "example.com", "www.example.com"]);

function isValidIsoDate(value) {
    if (typeof value !== "string") return false;
    const match = ISO_DATE_RE.exec(value);
    if (!match) return false;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

function isValidSourceUrl(value) {
    if (typeof value !== "string" || !value.trim()) return false;
    try {
        const url = new URL(value);
        if (url.protocol !== "https:" && url.protocol !== "http:") return false;
        if (PLACEHOLDER_HOSTS.has(url.hostname.toLowerCase())) return false;
        return true;
    } catch {
        return false;
    }
}

export function validateTariffsData(data) {
    const errors = [];

    if (!data || typeof data !== "object" || Array.isArray(data)) {
        return ["Top-level value must be a JSON object."];
    }

    if (data.schemaVersion !== 1) {
        errors.push(`Expected schemaVersion 1, got ${JSON.stringify(data.schemaVersion)}.`);
    }

    if (!Array.isArray(data.entries) || data.entries.length === 0) {
        errors.push("entries must be a non-empty array.");
        return errors;
    }

    const seenIds = new Set();

    data.entries.forEach((entry, index) => {
        const prefix = `entries[${index}]`;
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
            errors.push(`${prefix}: entry must be an object.`);
            return;
        }

        const label = typeof entry.id === "string" && entry.id.trim() ? `${prefix} (${entry.id})` : prefix;

        if (typeof entry.id !== "string" || !entry.id.trim()) {
            errors.push(`${label}: id must be a non-empty string.`);
        } else if (seenIds.has(entry.id)) {
            errors.push(`${label}: duplicate id "${entry.id}".`);
        } else {
            seenIds.add(entry.id);
        }

        for (const field of ["state", "discom", "category"]) {
            if (typeof entry[field] !== "string" || !entry[field].trim()) {
                errors.push(`${label}: ${field} must be a non-empty string.`);
            }
        }

        if (typeof entry.stateCode !== "string" || !STATE_CODE_RE.test(entry.stateCode)) {
            errors.push(`${label}: stateCode must be a 2-letter uppercase code.`);
        }

        if (!VALID_BILLING_MODES.has(entry.billingMode)) {
            errors.push(`${label}: billingMode must be "telescopic" or "whole".`);
        }

        if (typeof entry.fixedChargePerMonth !== "number" || !Number.isFinite(entry.fixedChargePerMonth) || entry.fixedChargePerMonth < 0) {
            errors.push(`${label}: fixedChargePerMonth must be a finite number >= 0.`);
        }

        const nm = entry.netMetering;
        if (!nm || typeof nm !== "object" || Array.isArray(nm)) {
            errors.push(`${label}: netMetering must be an object.`);
        } else {
            if (typeof nm.available !== "boolean") {
                errors.push(`${label}: netMetering.available must be a boolean.`);
            }
            if (typeof nm.exportCreditPerKwh !== "number" || !Number.isFinite(nm.exportCreditPerKwh) || nm.exportCreditPerKwh < 0) {
                errors.push(`${label}: netMetering.exportCreditPerKwh must be a finite number >= 0.`);
            }
            if (typeof nm.settlement !== "string" || !nm.settlement.trim()) {
                errors.push(`${label}: netMetering.settlement must be a non-empty string.`);
            }
        }

        if (!isValidSourceUrl(entry.source)) {
            errors.push(`${label}: source must be a valid non-placeholder http(s) URL.`);
        }

        if (!isValidIsoDate(entry.effectiveFrom)) {
            errors.push(`${label}: effectiveFrom must be a valid ISO date (YYYY-MM-DD).`);
        }
        if (!isValidIsoDate(entry.lastVerified)) {
            errors.push(`${label}: lastVerified must be a valid ISO date (YYYY-MM-DD).`);
        }

        if (!Array.isArray(entry.slabs) || entry.slabs.length === 0) {
            errors.push(`${label}: slabs must be a non-empty array.`);
        } else {
            entry.slabs.forEach((slab, sIdx) => {
                const sLabel = `${label}.slabs[${sIdx}]`;
                if (!slab || typeof slab !== "object" || Array.isArray(slab)) {
                    errors.push(`${sLabel}: slab must be an object.`);
                    return;
                }

                const { fromKwh, toKwh, ratePerKwh } = slab;
                if (typeof fromKwh !== "number" || !Number.isFinite(fromKwh) || fromKwh < 0) {
                    errors.push(`${sLabel}: fromKwh must be a finite number >= 0.`);
                }
                if (typeof ratePerKwh !== "number" || !Number.isFinite(ratePerKwh) || ratePerKwh <= 0) {
                    errors.push(`${sLabel}: ratePerKwh must be a finite number > 0.`);
                }

                if (sIdx === 0 && fromKwh !== 0) {
                    errors.push(`${sLabel}: first slab must start at fromKwh = 0.`);
                }

                const isLast = sIdx === entry.slabs.length - 1;
                if (isLast) {
                    if (toKwh !== null) {
                        errors.push(`${sLabel}: last slab must have toKwh = null.`);
                    }
                } else {
                    if (typeof toKwh !== "number" || !Number.isFinite(toKwh) || toKwh <= fromKwh) {
                        errors.push(`${sLabel}: non-last slab must have finite toKwh > fromKwh.`);
                    }
                }

                if (sIdx > 0) {
                    const prev = entry.slabs[sIdx - 1];
                    if (typeof prev.toKwh === "number" && fromKwh !== prev.toKwh) {
                        errors.push(`${sLabel}: slabs must be contiguous (expected fromKwh ${prev.toKwh}, got ${fromKwh}).`);
                    }
                }
            });
        }
    });

    return errors;
}

const isDirectRun =
    process.argv[1] &&
    import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectRun) {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const targetPath = process.argv[2]
        ? path.resolve(process.argv[2])
        : path.resolve(__dirname, "../data/tariffs.json");

    let parsed;
    try {
        parsed = JSON.parse(readFileSync(targetPath, "utf8"));
    } catch (err) {
        console.error(`Failed to read or parse ${targetPath}: ${err.message}`);
        process.exit(1);
    }

    const errors = validateTariffsData(parsed);
    if (errors.length > 0) {
        console.error(`Tariff validation failed (${errors.length} issue${errors.length === 1 ? "" : "s"}):`);
        for (const err of errors) {
            console.error(`  - ${err}`);
        }
        process.exit(1);
    }

    const stateList = parsed.entries.map((e) => e.stateCode).join(", ");
    console.log(`Validated ${parsed.entries.length} tariff entries in ${targetPath} (${stateList}).`);
}
