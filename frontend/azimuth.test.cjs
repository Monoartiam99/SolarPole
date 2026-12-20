"use strict";

// Run with: node --test frontend/azimuth.test.cjs
// No dependencies — uses Node's built-in test runner.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// azimuth.js is a classic browser script (loaded by solar_advanced.html),
// and the root package.json is ESM, so load it in a vm context with a
// CommonJS-style `module` instead of require()-ing it directly.
const azimuthModule = { exports: {} };
vm.runInNewContext(
    fs.readFileSync(path.join(__dirname, "azimuth.js"), "utf8"),
    { module: azimuthModule, console },
);
const {
    normalizeAzimuthDeg,
    azimuthDeviationDeg,
    compassLabel,
    azimuthFactor,
    weightedAzimuthFactor,
    azimuthPercentVsSouth,
    suggestAzimuthFromPolygon,
} = azimuthModule.exports;

test("south-facing default gives factor exactly 1 (today's numbers)", () => {
    for (const tilt of [0, 10, 20, 28, 40]) {
        assert.equal(azimuthFactor(180, tilt), 1);
    }
    assert.equal(azimuthPercentVsSouth(180, 28), 0);
});

test("east and west are lower than south but nowhere near zero", () => {
    const east = azimuthFactor(90, 28);
    const west = azimuthFactor(270, 28);
    assert.ok(east < 1 && east > 0.7, `east factor ${east}`);
    assert.equal(east, west); // symmetric in this model
});

test("north is the lowest factor", () => {
    const north = azimuthFactor(0, 28);
    assert.ok(north < azimuthFactor(90, 28));
    assert.ok(north < azimuthFactor(135, 28));
    assert.ok(north > 0.4 && north < 0.75, `north factor ${north}`);
    assert.equal(azimuthFactor(360, 28), north); // 360 wraps to north
});

test("factor never increases as deviation from south grows", () => {
    for (const tilt of [5, 15, 28, 45]) {
        let previous = Infinity;
        for (let deviation = 0; deviation <= 180; deviation += 5) {
            const factor = azimuthFactor(180 - deviation, tilt);
            assert.ok(
                factor <= previous + 1e-12,
                `tilt ${tilt}, deviation ${deviation}: ${factor} > ${previous}`,
            );
            previous = factor;
        }
    }
});

test("azimuth penalty grows with tilt and vanishes when flat", () => {
    assert.equal(azimuthFactor(90, 0), 1);
    assert.equal(azimuthFactor(0, 0), 1);
    assert.ok(azimuthFactor(90, 10) > azimuthFactor(90, 25));
    assert.ok(azimuthFactor(90, 25) > azimuthFactor(90, 40));
    assert.ok(azimuthFactor(0, 10) > azimuthFactor(0, 40));
});

test("SE/SW lose only a few percent at typical Indian tilts", () => {
    const se = azimuthFactor(135, 25);
    assert.ok(se > 0.92 && se < 0.98, `SE factor ${se}`);
    assert.equal(se, azimuthFactor(225, 25));
});

test("normalisation wraps and bad input falls back to south", () => {
    assert.equal(normalizeAzimuthDeg(540), 180);
    assert.equal(normalizeAzimuthDeg(-90), 270);
    assert.equal(normalizeAzimuthDeg("east"), 180);
    assert.equal(normalizeAzimuthDeg(undefined), 180);
    // null / "" / booleans must not become 0 (due north) via Number().
    assert.equal(normalizeAzimuthDeg(null), 180);
    assert.equal(normalizeAzimuthDeg(""), 180);
    assert.equal(normalizeAzimuthDeg(true), 180);
    assert.equal(normalizeAzimuthDeg("90"), 90);
    // A missing tilt falls back to the default tilt, not flat (which
    // would erase the azimuth penalty entirely).
    assert.equal(azimuthFactor(90, null), azimuthFactor(90, 28));
    assert.equal(azimuthFactor(90, ""), azimuthFactor(90, 28));
    assert.equal(azimuthDeviationDeg(90), 90);
    assert.equal(azimuthDeviationDeg(270), 90);
    assert.equal(azimuthFactor("junk", 28), 1);
});

test("compass labels", () => {
    assert.equal(compassLabel(0), "N");
    assert.equal(compassLabel(90), "E");
    assert.equal(compassLabel(135), "SE");
    assert.equal(compassLabel(180), "S");
    assert.equal(compassLabel(225), "SW");
    assert.equal(compassLabel(270), "W");
    assert.equal(compassLabel(315), "NW");
    assert.equal(compassLabel(359), "N");
});

test("per-section factor is area-weighted", () => {
    const sections = [
        { area: 60, azimuthDeg: 180, tiltDeg: 25 },
        { area: 40, azimuthDeg: 90, tiltDeg: 25 },
    ];
    const expected = 0.6 * 1 + 0.4 * azimuthFactor(90, 25);
    assert.ok(Math.abs(weightedAzimuthFactor(sections, 28) - expected) < 1e-12);

    // A single south section matches today's behaviour exactly.
    assert.equal(
        weightedAzimuthFactor([{ area: 50, azimuthDeg: 180 }], 28),
        1,
    );
    // No sections / unusable areas fall back to 1, never NaN.
    assert.equal(weightedAzimuthFactor([], 28), 1);
    assert.equal(weightedAzimuthFactor([{ area: 0, azimuthDeg: 0 }], 28), 1);
    assert.equal(weightedAzimuthFactor(undefined, 28), 1);
    assert.equal(
        weightedAzimuthFactor([{ area: true, azimuthDeg: 0 }], 28),
        1,
    );
});

test("suggests the southerly perpendicular of the longest edge", () => {
    // Wide east-west rectangle: longest edge runs E-W, so panels face
    // north or south; the suggestion must be south (180).
    const wide = [
        { lat: 28.61, lng: 77.2 },
        { lat: 28.61, lng: 77.202 },
        { lat: 28.6105, lng: 77.202 },
        { lat: 28.6105, lng: 77.2 },
    ];
    assert.equal(suggestAzimuthFromPolygon(wide), 180);

    // Tall north-south rectangle: longest edge runs N-S, suggestion is
    // east or west (both equally far from south).
    const tall = [
        { lat: 28.61, lng: 77.2 },
        { lat: 28.612, lng: 77.2 },
        { lat: 28.612, lng: 77.2005 },
        { lat: 28.61, lng: 77.2005 },
    ];
    const suggestion = suggestAzimuthFromPolygon(tall);
    assert.ok(suggestion === 90 || suggestion === 270, `got ${suggestion}`);

    assert.equal(suggestAzimuthFromPolygon([]), null);
    assert.equal(suggestAzimuthFromPolygon([{ lat: 1, lng: 2 }]), null);
    // Missing coordinates are not 0,0 — no suggestion from garbage.
    assert.equal(
        suggestAzimuthFromPolygon([
            { lat: null, lng: null },
            { lat: 1, lng: 2 },
            { lat: 2, lng: 2 },
        ]),
        null,
    );
    // Degenerate polygon (all points the same) has no longest edge.
    assert.equal(
        suggestAzimuthFromPolygon([
            { lat: 1, lng: 2 },
            { lat: 1, lng: 2 },
            { lat: 1, lng: 2 },
        ]),
        null,
    );
});
