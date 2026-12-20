"use strict";

/**
 * Roof azimuth (panel facing direction) model for SolarPole.
 *
 * Convention (same as NREL PVWatts): azimuth is the compass direction the
 * panels face, measured clockwise from true north —
 * 0° = north, 90° = east, 180° = south, 270° = west. Default is 180°
 * (true south), which is optimal in the northern hemisphere, so existing
 * results are unchanged until a user picks a different direction.
 *
 * Sources for the loss table below:
 * - NREL PVWatts Calculator v8 / PVWatts Version 5 Manual
 *   (https://pvwatts.nlr.gov/downloads/pvwattsv5.pdf): azimuth convention
 *   and the angle-of-incidence model behind orientation losses.
 * - European Commission JRC PVGIS (https://re.jrc.ec.europa.eu/pvg_tools/en/):
 *   published PVGIS runs for northern-hemisphere sites show, relative to a
 *   south-facing array at the same tilt, roughly: SE/SW ≈ 95% at ~25-30°
 *   tilt, E/W ≈ 82-86%, NE/NW ≈ 65-69%, north ≈ 59-62%; losses shrink a
 *   lot at low tilt (E/W ≈ 92% and north ≈ 83% at 10° tilt) and grow at
 *   steep tilt. India-specific PVGIS summaries (Delhi/Ahmedabad/Bengaluru,
 *   latitude tilt) report E/W about 4-18% below south and north about
 *   10-40% below, with the larger losses in north India — consistent with
 *   the tilt dependence used here, since optimal tilt ≈ latitude.
 *
 * The table is therefore a small lookup of "annual yield relative to due
 * south at the same tilt", bilinearly interpolated over deviation from
 * south and tilt. It is an approximation for a preliminary estimate, not
 * a substitute for an hourly PVGIS/PVWatts run for a specific site:
 * latitude, diffuse fraction and local morning/afternoon weather (which
 * make east and west slightly unequal in reality) are not modelled, so
 * east and west are treated symmetrically.
 *
 * Tilt interaction: the existing tilt derating in calculateSolar() models
 * deviation from the optimal tilt assuming a south-facing array. This
 * factor is defined relative to south *at the same tilt*, so multiplying
 * the two is a reasonable first-order approximation; it will drift for
 * steep, far-from-south roofs, which is exactly where the table's tilt
 * axis already makes the azimuth penalty larger.
 */

// Rows: tilt in degrees. Columns: deviation from south in degrees.
// Values: annual yield relative to due south at that tilt (1 = south).
const AZIMUTH_TILT_KNOTS = [0, 10, 25, 40];
const AZIMUTH_DEVIATION_KNOTS = [0, 45, 90, 135, 180];
const AZIMUTH_FACTOR_TABLE = [
    // Flat panels have no facing direction, so azimuth cannot matter.
    [1.0, 1.0, 1.0, 1.0, 1.0], // tilt 0°
    [1.0, 0.98, 0.92, 0.86, 0.83], // tilt 10° (south India latitudes)
    [1.0, 0.95, 0.83, 0.69, 0.62], // tilt 25° (central/north India)
    [1.0, 0.94, 0.78, 0.57, 0.47], // tilt 40° (steep roof)
];

const DEFAULT_AZIMUTH_DEG = 180;
const DEFAULT_TILT_DEG = 28;

const COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

/**
 * Strict numeric parse: numbers and numeric strings only. null, "" and
 * booleans are not numbers here — Number(null) === 0 would silently turn
 * a missing azimuth into due north, the worst direction, instead of the
 * south default.
 */
function toFiniteNumber(value) {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : null;
    }
    if (typeof value === "string" && value.trim() !== "") {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : null;
    }
    return null;
}

/**
 * Wrap any azimuth input into [0, 360). Non-numeric input falls back to
 * the south default so a bad UI value can never poison the calculation.
 */
function normalizeAzimuthDeg(azimuthDeg) {
    const value = toFiniteNumber(azimuthDeg);
    if (value === null) return DEFAULT_AZIMUTH_DEG;
    return ((value % 360) + 360) % 360;
}

/** Absolute deviation from due south, in [0, 180]. */
function azimuthDeviationDeg(azimuthDeg) {
    return Math.abs(normalizeAzimuthDeg(azimuthDeg) - 180);
}

/** Nearest 8-point compass label, e.g. 135 -> "SE". */
function compassLabel(azimuthDeg) {
    const index =
        Math.round(normalizeAzimuthDeg(azimuthDeg) / 45) % COMPASS_POINTS.length;
    return COMPASS_POINTS[index];
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}

/** Linear interpolation over a knot axis; clamps outside the table. */
function interpolateAxis(knots, value) {
    const clamped = clamp(value, knots[0], knots[knots.length - 1]);
    for (let i = 1; i < knots.length; i++) {
        if (clamped <= knots[i]) {
            const span = knots[i] - knots[i - 1];
            const fraction = span === 0 ? 0 : (clamped - knots[i - 1]) / span;
            return { lower: i - 1, upper: i, fraction };
        }
    }
    const last = knots.length - 1;
    return { lower: last, upper: last, fraction: 0 };
}

/**
 * Annual yield factor relative to a south-facing array at the same tilt.
 * 1.0 facing south, lower for east/west, lowest facing north, and
 * monotonically non-increasing as the deviation from south grows.
 */
function azimuthFactor(azimuthDeg, tiltDeg) {
    const deviation = azimuthDeviationDeg(azimuthDeg);
    const parsedTilt = toFiniteNumber(tiltDeg);
    const tilt =
        parsedTilt === null ? DEFAULT_TILT_DEG : clamp(parsedTilt, 0, 90);

    const devAxis = interpolateAxis(AZIMUTH_DEVIATION_KNOTS, deviation);
    const tiltAxis = interpolateAxis(AZIMUTH_TILT_KNOTS, tilt);

    const at = (tiltIndex, devIndex) =>
        AZIMUTH_FACTOR_TABLE[tiltIndex][devIndex];
    const lowerRow =
        at(tiltAxis.lower, devAxis.lower) * (1 - devAxis.fraction) +
        at(tiltAxis.lower, devAxis.upper) * devAxis.fraction;
    const upperRow =
        at(tiltAxis.upper, devAxis.lower) * (1 - devAxis.fraction) +
        at(tiltAxis.upper, devAxis.upper) * devAxis.fraction;
    return lowerRow * (1 - tiltAxis.fraction) + upperRow * tiltAxis.fraction;
}

/**
 * Area-weighted azimuth factor for multiple roof sections, each shaped
 * like { area, azimuthDeg, tiltDeg? }. Sections without a usable area are
 * ignored; with no usable sections this falls back to a single south
 * section, i.e. a factor of exactly 1.
 */
function weightedAzimuthFactor(sections, fallbackTiltDeg) {
    if (!Array.isArray(sections) || sections.length === 0) return 1;
    let weightedSum = 0;
    let totalArea = 0;
    for (const section of sections) {
        const area = toFiniteNumber(section && section.area);
        if (area === null || area <= 0) continue;
        const tilt =
            section.tiltDeg !== undefined ? section.tiltDeg : fallbackTiltDeg;
        weightedSum += area * azimuthFactor(section.azimuthDeg, tilt);
        totalArea += area;
    }
    if (totalArea === 0) return 1;
    return weightedSum / totalArea;
}

/** Signed percentage vs due south, e.g. -17 for an east roof at 25° tilt. */
function azimuthPercentVsSouth(azimuthDeg, tiltDeg) {
    return Math.round((azimuthFactor(azimuthDeg, tiltDeg) - 1) * 100);
}

/**
 * Suggest an azimuth from a drawn roof polygon: panels usually face
 * perpendicular to the roof's longest edge. Returns the southerly of the
 * two perpendicular directions (rounded to whole degrees), or null when
 * the polygon is too small/degenerate to guess from. This is only ever a
 * suggestion for the user to accept — never applied silently.
 *
 * Points are { lat, lng } (Leaflet LatLng shape); a duplicated closing
 * point is fine.
 */
function suggestAzimuthFromPolygon(points) {
    if (!Array.isArray(points) || points.length < 3) return null;

    // Local flat-earth projection around the first point is plenty for
    // picking the longest edge of a single roof.
    const coords = points.map((point) => ({
        lat: toFiniteNumber(point && point.lat),
        lng: toFiniteNumber(point && point.lng),
    }));
    if (coords.some((p) => p.lat === null || p.lng === null)) return null;
    const origin = coords[0];
    const latRad = (origin.lat * Math.PI) / 180;
    const projected = coords.map((point) => ({
        x: (point.lng - origin.lng) * Math.cos(latRad),
        y: point.lat - origin.lat,
    }));

    let longest = null;
    for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        const b = projected[(i + 1) % projected.length];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy);
        if (length > 0 && (!longest || length > longest.length)) {
            longest = { dx, dy, length };
        }
    }
    if (!longest) return null;

    // Bearing of the longest edge, then rotate 90° either way and keep
    // whichever perpendicular direction is closer to south.
    const edgeBearing =
        (Math.atan2(longest.dx, longest.dy) * 180) / Math.PI;
    const candidates = [
        normalizeAzimuthDeg(edgeBearing + 90),
        normalizeAzimuthDeg(edgeBearing - 90),
    ];
    candidates.sort(
        (a, b) => azimuthDeviationDeg(a) - azimuthDeviationDeg(b),
    );
    return Math.round(candidates[0]) % 360;
}

const SolarPoleAzimuth = {
    DEFAULT_AZIMUTH_DEG,
    DEFAULT_TILT_DEG,
    normalizeAzimuthDeg,
    azimuthDeviationDeg,
    compassLabel,
    azimuthFactor,
    weightedAzimuthFactor,
    azimuthPercentVsSouth,
    suggestAzimuthFromPolygon,
};

if (typeof module !== "undefined" && module.exports) {
    module.exports = SolarPoleAzimuth;
}
if (typeof window !== "undefined") {
    window.SolarPoleAzimuth = SolarPoleAzimuth;
}
