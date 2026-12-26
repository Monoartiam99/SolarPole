"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Same loading trick as azimuth.test.cjs: classic browser script + ESM root.
const projectModule = { exports: {} };
vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, "project-state.js"), "utf8"),
    { module: projectModule, console, TextEncoder, TextDecoder, Blob, Response,
      CompressionStream, DecompressionStream, btoa, atob, Buffer },
);
const P = projectModule.exports;

const sample = () => P.buildProject({
    location: { lat: 28.61394, lng: 77.20901 },
    roof: [[28.614, 77.209], [28.614, 77.2092], [28.6138, 77.2092], [28.6138, 77.209]],
    roofSections: [{ polygon: [[28.614, 77.209], [28.614, 77.2092], [28.6138, 77.2092]], tiltDeg: 20, azimuthDeg: 135 }],
    obstacles: [{ lat: 28.6139, lng: 77.2091, radius: 1.5, type: "AC Unit" }],
    settings: { tiltDeg: 28, azimuthDeg: 180, panelCount: 12, manualRoofArea: null },
});

test("round trip through JSON text is identical", () => {
    const project = sample();
    assert.equal(JSON.stringify(P.parseProjectText(JSON.stringify(project))), JSON.stringify(project));
});

test("share payload round trips and stays fragment-safe", async () => {
    const project = sample();
    const payload = await P.encodeSharePayload(project);
    assert.match(payload, /^[zj][A-Za-z0-9_-]+$/);
    assert.equal(JSON.stringify(await P.decodeSharePayload(payload)), JSON.stringify(project));
});

test("coordinates are rounded to 5 decimals", () => {
    assert.equal(sample().location.lat, 28.61394);
    const p = P.buildProject({ location: { lat: 28.613949, lng: 77.209014 } });
    assert.equal(p.location.lat, 28.61395);
});

test("corrupt JSON, wrong app and wrong version get clear errors", () => {
    assert.throws(() => P.parseProjectText("{nope"), /not valid JSON/);
    assert.throws(() => P.parseProjectText('{"app":"Other","schemaVersion":1}'), /not a SolarPole/);
    const v2 = { ...sample(), schemaVersion: 2 };
    assert.throws(() => P.validateProject(v2), /Unsupported project version 2/);
});

test("out-of-India and non-finite coordinates are rejected", () => {
    assert.throws(
        () => P.buildProject({ location: { lat: 51.5, lng: -0.12 } }), /outside India/);
    assert.throws(
        () => P.validateProject({ ...sample(), location: { lat: NaN, lng: 77 } }),
        /non-numeric/);
});

test("oversized polygon and oversized file are rejected", () => {
    const big = Array.from({ length: 501 }, (_, i) => [28.6 + i * 1e-5, 77.2]);
    assert.throws(
        () => P.buildProject({ location: { lat: 28.6, lng: 77.2 }, roof: big }),
        /limit is 500/);
    assert.throws(() => P.parseProjectText(" ".repeat(P.MAX_PROJECT_BYTES + 1)), /too large/);
});

test("unknown fields are ignored, never carried through", () => {
    const dirty = { ...sample(), evil: "<script>", settings: { tiltDeg: 10, hack: 1 } };
    const clean = P.validateProject(dirty);
    assert.equal("evil" in clean, false);
    assert.equal("hack" in clean.settings, false);
    assert.equal(clean.settings.tiltDeg, 10);
});

test("damaged share payloads fail with a clear error, not a crash", async () => {
    await assert.rejects(() => P.decodeSharePayload("z!!!"), /damaged/);
    await assert.rejects(() => P.decodeSharePayload("xabc"), /not a SolarPole link/);
});
