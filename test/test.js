"use strict";

const assert = require("assert");
const CM = require("../js/main.js");

const R = 200;
const EPS = 1e-9;
let failures = 0;

function test(name, fn) {
    try {
        fn();
        console.log("✓ " + name);
    } catch (err) {
        failures++;
        console.error("✗ " + name + "\n  " + err.message);
    }
}

function close(a, b, eps) {
    assert.ok(Math.abs(a - b) < (eps || EPS), a + " ≉ " + b);
}

function path(input) {
    const angle = CM.parseAngle(input);
    assert.ok(!angle.error, angle.error);
    return CM.analyze(angle);
}

test("parses valid angles exactly", () => {
    assert.deepStrictEqual(CM.parseAngle("45"), { value: 45, units: 45, scale: 1 });
    assert.deepStrictEqual(CM.parseAngle(" 22.5 "), { value: 22.5, units: 225, scale: 10 });
    assert.deepStrictEqual(CM.parseAngle("12,25°"), { value: 12.25, units: 1225, scale: 100 });
    assert.deepStrictEqual(CM.parseAngle("30.000"), { value: 30, units: 30, scale: 1 });
    assert.deepStrictEqual(CM.parseAngle(".5"), { value: 0.5, units: 5, scale: 10 });
    assert.deepStrictEqual(CM.parseAngle("0"), { value: 0, units: 0, scale: 1 });
    assert.deepStrictEqual(CM.parseAngle("89.999999"), { value: 89.999999, units: 89999999, scale: 1e6 });
});

test("rejects invalid angles", () => {
    const E = CM.ERROR_MESSAGES;
    assert.strictEqual(CM.parseAngle("").error, E.EMPTY);
    assert.strictEqual(CM.parseAngle("abc").error, E.NOT_A_NUMBER);
    assert.strictEqual(CM.parseAngle(".").error, E.NOT_A_NUMBER);
    assert.strictEqual(CM.parseAngle("1e3").error, E.NOT_A_NUMBER);
    assert.strictEqual(CM.parseAngle("-5").error, E.NEGATIVE_ANGLE);
    assert.strictEqual(CM.parseAngle("90").error, E.INVALID_ANGLE);
    assert.strictEqual(CM.parseAngle("120").error, E.INVALID_ANGLE);
    assert.strictEqual(CM.parseAngle("1.1234567").error, E.TOO_PRECISE);
});

test("regular polygons close after the expected number of chords", () => {
    // θ -> chords: 0 diameter, 30 triangle, 45 square, 54 pentagon, 60 hexagon, 18 pentagram, 36 {10/3} star
    [[0, 2, 1], [30, 3, 1], [45, 4, 1], [54, 5, 1], [60, 6, 1], [18, 5, 2], [36, 10, 3]]
        .forEach(([theta, segments, turns]) => {
            const p = path(String(theta));
            assert.strictEqual(p.segments, segments, "θ=" + theta);
            assert.strictEqual(p.reflections, segments - 1, "θ=" + theta);
            assert.strictEqual(p.turns, turns, "θ=" + theta);
        });
});

test("angles the old version refused or approximated are exact", () => {
    assert.strictEqual(path("1").segments, 180);       // Δ = 178°
    assert.strictEqual(path("3").segments, 60);        // Δ = 174°
    assert.strictEqual(path("75").segments, 12);       // Δ = 30°
    assert.strictEqual(path("80").segments, 18);       // Δ = 20°
    assert.strictEqual(path("81").segments, 20);       // Δ = 18°
    assert.strictEqual(path("89.9").segments, 1800);   // Δ = 0.2°
    assert.strictEqual(path("0.001").segments, 180000);
    assert.strictEqual(path("89.999999").segments, 180000000);
});

test("points lie on the mirror and chords have length 2R·cos θ", () => {
    ["0", "7", "22.5", "45", "63.123", "84.7", "89.9"].forEach((input) => {
        const p = path(input);
        const theta = parseFloat(input) * Math.PI / 180;
        const pts = CM.points(p, 1, R);
        pts.forEach((pt) => close(Math.hypot(pt.x, pt.y), R, 1e-9));
        for (let i = 1; i < pts.length; i++) {
            close(Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y), 2 * R * Math.cos(theta), 1e-9);
        }
    });
});

test("the path starts and ends in P(-R, 0)", () => {
    ["0", "7", "45", "51.3", "89.9"].forEach((input) => {
        const pts = CM.points(path(input), 1, R);
        close(pts[0].x, -R); close(pts[0].y, 0);
        close(pts[pts.length - 1].x, -R, 1e-9);
        close(pts[pts.length - 1].y, 0, 1e-9);
    });
});

test("the first chord follows the incoming direction (law of reflection)", () => {
    ["10", "45", "70.5"].forEach((input) => {
        const theta = parseFloat(input) * Math.PI / 180;
        [1, -1].forEach((dir) => {
            const pts = CM.points(path(input), dir, R);
            const angle = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
            close(angle, dir * theta, 1e-9);
        });
    });
});

test("each reflection keeps the angle of incidence equal to the angle of reflection", () => {
    const pts = CM.points(path("37"), 1, R);
    for (let i = 1; i < pts.length - 1; i++) {
        const n = { x: -pts[i].x / R, y: -pts[i].y / R }; // inward normal
        const inc = { x: pts[i].x - pts[i - 1].x, y: pts[i].y - pts[i - 1].y };
        const out = { x: pts[i + 1].x - pts[i].x, y: pts[i + 1].y - pts[i].y };
        const dot = inc.x * n.x + inc.y * n.y;
        // reflected = inc - 2 (inc·n) n
        close(inc.x - 2 * dot * n.x, out.x, 1e-9);
        close(inc.y - 2 * dot * n.y, out.y, 1e-9);
    }
});

test("the two rays are symmetric with respect to Ox", () => {
    const up = CM.points(path("33.3"), 1, R);
    const down = CM.points(path("33.3"), -1, R);
    up.forEach((pt, i) => { close(pt.x, down[i].x); close(pt.y, -down[i].y); });
});

test("long paths are capped at MAX_SEGMENTS without drifting", () => {
    const p = path("0.001");
    const pts = CM.points(p, 1, R);
    assert.strictEqual(pts.length, CM.MAX_SEGMENTS + 1);
    pts.forEach((pt) => close(Math.hypot(pt.x, pt.y), R, 1e-9));
});

if (failures) {
    console.error("\n" + failures + " test(s) failed.");
    process.exit(1);
}
console.log("\nAll tests passed.");
