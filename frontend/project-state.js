"use strict";

/**
 * Save / load / share a SolarPole analysis (issue #39).
 *
 * The project file stores inputs only — location, roof polygon(s),
 * obstacles and settings — never computed results, so results are
 * recomputed on load and model improvements apply to old files.
 *
 * Files and share links are untrusted input: everything is validated
 * (app tag, schema version, India bounding box, finite numbers, vertex
 * and size caps) and unknown fields are ignored, never evaluated.
 * Nothing here touches the DOM or the network; solar_advanced.html
 * wires it to the map. The share payload lives in the URL fragment,
 * which browsers never send to a server.
 */

const PROJECT_APP = "SolarPole";
const PROJECT_SCHEMA_VERSION = 1;
const AUTOSAVE_KEY = "solarpole.autosave.v1";
const MAX_PROJECT_BYTES = 256 * 1024;
const MAX_POLYGON_VERTICES = 500;
const MAX_ROOF_SECTIONS = 20;
const MAX_OBSTACLES = 200;
const MAX_SHARE_URL_LENGTH = 2000;
// Generous India bounding box (mainland + islands).
const PROJECT_INDIA_BOUNDS = { minLat: 6, maxLat: 38, minLng: 68, maxLng: 98 };

class ProjectStateError extends Error {}

function round5(value) {
    // 5 decimals is about 1 m — plenty for a roof, keeps links short.
    return Math.round(value * 1e5) / 1e5;
}

function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
}

function checkLatLng(lat, lng, what) {
    if (!isFiniteNumber(lat) || !isFiniteNumber(lng)) {
        throw new ProjectStateError(`${what} has a non-numeric coordinate.`);
    }
    if (
        lat < PROJECT_INDIA_BOUNDS.minLat || lat > PROJECT_INDIA_BOUNDS.maxLat ||
        lng < PROJECT_INDIA_BOUNDS.minLng || lng > PROJECT_INDIA_BOUNDS.maxLng
    ) {
        throw new ProjectStateError(
            `${what} is outside India (${lat}, ${lng}); SolarPole only covers India.`,
        );
    }
    return [round5(lat), round5(lng)];
}

function cleanPolygon(polygon, what) {
    if (!Array.isArray(polygon)) {
        throw new ProjectStateError(`${what} is missing its polygon.`);
    }
    if (polygon.length > MAX_POLYGON_VERTICES) {
        throw new ProjectStateError(
            `${what} has ${polygon.length} points; the limit is ${MAX_POLYGON_VERTICES}.`,
        );
    }
    const points = polygon.map((point, i) => {
        if (!Array.isArray(point) || point.length !== 2) {
            throw new ProjectStateError(`${what} point ${i + 1} is not a [lat, lng] pair.`);
        }
        return checkLatLng(point[0], point[1], `${what} point ${i + 1}`);
    });
    // Drop a duplicated closing point; the app re-closes rings itself.
    if (points.length > 1) {
        const [first, last] = [points[0], points[points.length - 1]];
        if (first[0] === last[0] && first[1] === last[1]) points.pop();
    }
    if (points.length < 3) {
        throw new ProjectStateError(`${what} needs at least 3 points.`);
    }
    return points;
}

function cleanAngle(value, fallback, min, max, what) {
    if (value === undefined || value === null) return fallback;
    if (!isFiniteNumber(value) || value < min || value > max) {
        throw new ProjectStateError(`${what} must be between ${min} and ${max}.`);
    }
    return Math.round(value);
}

/** Slot for future schema changes: migrate older payloads up to current. */
function migrateProject(project) {
    // v1 is current; when v2 lands, convert v1 -> v2 here and bump
    // PROJECT_SCHEMA_VERSION. Unknown versions are rejected by caller.
    return project;
}

/**
 * Validate untrusted parsed JSON and return a clean project containing
 * only known fields. Throws ProjectStateError with a user-facing message.
 */
function validateProject(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        throw new ProjectStateError("That file is not a SolarPole project.");
    }
    if (raw.app !== PROJECT_APP) {
        throw new ProjectStateError("That file is not a SolarPole project.");
    }
    if (raw.schemaVersion !== PROJECT_SCHEMA_VERSION) {
        throw new ProjectStateError(
            `Unsupported project version ${JSON.stringify(raw.schemaVersion)}; ` +
            `this SolarPole understands version ${PROJECT_SCHEMA_VERSION}.`,
        );
    }
    const project = migrateProject(raw);
    if (!project.location || typeof project.location !== "object") {
        throw new ProjectStateError("Project is missing its location.");
    }
    const [lat, lng] = checkLatLng(project.location.lat, project.location.lng, "Location");

    const roofSections = project.roofSections === undefined ? [] : project.roofSections;
    if (!Array.isArray(roofSections) || roofSections.length > MAX_ROOF_SECTIONS) {
        throw new ProjectStateError(`Project has too many roof sections (limit ${MAX_ROOF_SECTIONS}).`);
    }
    const obstacles = project.obstacles === undefined ? [] : project.obstacles;
    if (!Array.isArray(obstacles) || obstacles.length > MAX_OBSTACLES) {
        throw new ProjectStateError(`Project has too many obstacles (limit ${MAX_OBSTACLES}).`);
    }

    const settings = project.settings && typeof project.settings === "object"
        ? project.settings : {};
    const manualRoofArea = settings.manualRoofArea;
    if (manualRoofArea !== undefined && manualRoofArea !== null &&
        (!isFiniteNumber(manualRoofArea) || manualRoofArea < 10 || manualRoofArea > 100000)) {
        throw new ProjectStateError("Manual roof area must be between 10 and 100,000 m².");
    }
    const panelCount = settings.panelCount;
    if (panelCount !== undefined && panelCount !== null &&
        (!isFiniteNumber(panelCount) || panelCount < 1 || panelCount > 10000)) {
        throw new ProjectStateError("Panel count is out of range.");
    }

    return {
        app: PROJECT_APP,
        schemaVersion: PROJECT_SCHEMA_VERSION,
        savedAt: typeof project.savedAt === "string" ? project.savedAt : null,
        location: { lat, lng },
        roof: project.roof ? cleanPolygon(project.roof, "Roof") : null,
        roofSections: roofSections.map((section, i) => ({
            polygon: cleanPolygon(section && section.polygon, `Roof section ${i + 1}`),
            tiltDeg: cleanAngle(section.tiltDeg, 28, 0, 60, `Roof section ${i + 1} tilt`),
            azimuthDeg: cleanAngle(section.azimuthDeg, 180, 0, 359, `Roof section ${i + 1} azimuth`),
        })),
        obstacles: obstacles.map((obstacle, i) => {
            const [oLat, oLng] = checkLatLng(
                obstacle && obstacle.lat, obstacle && obstacle.lng, `Obstacle ${i + 1}`);
            const radius = obstacle.radius === undefined ? 1.5 : obstacle.radius;
            if (!isFiniteNumber(radius) || radius <= 0 || radius > 50) {
                throw new ProjectStateError(`Obstacle ${i + 1} radius is out of range.`);
            }
            return {
                lat: oLat, lng: oLng, radius,
                type: typeof obstacle.type === "string" ? obstacle.type.slice(0, 40) : "Obstacle",
            };
        }),
        settings: {
            tiltDeg: cleanAngle(settings.tiltDeg, 28, 0, 60, "Tilt"),
            azimuthDeg: cleanAngle(settings.azimuthDeg, 180, 0, 359, "Azimuth"),
            panelCount: panelCount == null ? null : Math.round(panelCount),
            manualRoofArea: manualRoofArea == null ? null : manualRoofArea,
        },
    };
}

/** Build a project object from plain app state (already-trusted values). */
function buildProject(state) {
    return validateProject({
        app: PROJECT_APP,
        schemaVersion: PROJECT_SCHEMA_VERSION,
        savedAt: new Date().toISOString(),
        location: state.location,
        roof: state.roof || null,
        roofSections: state.roofSections || [],
        obstacles: state.obstacles || [],
        settings: state.settings || {},
    });
}

function parseProjectText(text) {
    if (typeof text !== "string" || text.length > MAX_PROJECT_BYTES) {
        throw new ProjectStateError("That project file is too large (limit 256 KB).");
    }
    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        throw new ProjectStateError("That file is not valid JSON, so it can't be a SolarPole project.");
    }
    return validateProject(parsed);
}

// --- Share-link encoding: deflate + base64url in the URL fragment ---

function bytesToBase64Url(bytes) {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    const base64 = typeof btoa === "function"
        ? btoa(binary)
        : Buffer.from(bytes).toString("base64");
    return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(text) {
    const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    if (typeof atob === "function") {
        const binary = atob(padded);
        return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
    }
    return new Uint8Array(Buffer.from(padded, "base64"));
}

async function streamThrough(bytes, transform) {
    const stream = new Blob([bytes]).stream().pipeThrough(transform);
    return new Uint8Array(await new Response(stream).arrayBuffer());
}

/**
 * Encode a project for `#p=...`. Prefixed `z` when deflated, `j` for
 * plain JSON (older browsers without CompressionStream).
 */
async function encodeSharePayload(project) {
    const json = new TextEncoder().encode(JSON.stringify(project));
    if (typeof CompressionStream === "function") {
        try {
            const deflated = await streamThrough(json, new CompressionStream("deflate"));
            return "z" + bytesToBase64Url(deflated);
        } catch { /* fall through to plain */ }
    }
    return "j" + bytesToBase64Url(json);
}

async function decodeSharePayload(payload) {
    if (typeof payload !== "string" || payload.length < 2 ||
        payload.length > MAX_PROJECT_BYTES) {
        throw new ProjectStateError("That share link is damaged or too large.");
    }
    const [kind, body] = [payload[0], payload.slice(1)];
    let bytes;
    try {
        bytes = base64UrlToBytes(body);
        if (kind === "z") {
            if (typeof DecompressionStream !== "function") {
                throw new ProjectStateError("This browser can't open compressed share links; ask for the project file instead.");
            }
            bytes = await streamThrough(bytes, new DecompressionStream("deflate"));
        } else if (kind !== "j") {
            throw new ProjectStateError("That share link is not a SolarPole link.");
        }
    } catch (error) {
        if (error instanceof ProjectStateError) throw error;
        throw new ProjectStateError("That share link is damaged and couldn't be read.");
    }
    if (bytes.length > MAX_PROJECT_BYTES) {
        throw new ProjectStateError("That share link expands to something too large.");
    }
    return parseProjectText(new TextDecoder().decode(bytes));
}

const SolarPoleProject = {
    PROJECT_APP,
    PROJECT_SCHEMA_VERSION,
    AUTOSAVE_KEY,
    MAX_PROJECT_BYTES,
    MAX_POLYGON_VERTICES,
    MAX_SHARE_URL_LENGTH,
    INDIA_BOUNDS: PROJECT_INDIA_BOUNDS,
    ProjectStateError,
    buildProject,
    validateProject,
    parseProjectText,
    migrateProject,
    encodeSharePayload,
    decodeSharePayload,
};

if (typeof module !== "undefined" && module.exports) {
    module.exports = SolarPoleProject;
}
if (typeof window !== "undefined") {
    window.SolarPoleProject = SolarPoleProject;
}
