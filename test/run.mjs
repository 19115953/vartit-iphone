// Tests for the Scriptable widget, run in Node:
//
//  1. svg-render vs librsvg: the clock and chip SVGs (from entry.js, for
//     each fixture) drawn by our renderer through a recording DrawContext
//     must look like librsvg's own rendering of the same SVG (sharp) —
//     per-pixel diff, small tolerance for anti-aliasing and font hinting.
//  2. dist/vartit.js end to end under a mocked Scriptable: each widget
//     family renders an image, prices are cached and not re-downloaded
//     needlessly, offline without a cache shows the error text, the
//     widget parameter picks the language.
//  3. Refresh rules (needsRefresh) and layout sanity.
//
// PNGs of every render go to test/out/ for looking at.
//
//   npm run build && npm test

import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import sharp from 'sharp';
import { buildOptions } from '../build.mjs';
import { createScriptable } from './scriptable-mock.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });

const FIXTURES = [
    { file: 'prices-2026-10-03.json', now: '2026-10-03T10:20:00Z' },  // tomorrow unknown -> hatched gap
    { file: 'prices-2026-10-05.json', now: '2026-10-05T22:20:00Z' },  // "<0,00" night
    { file: 'prices-2026-11-10.json', now: '2026-11-10T15:20:00Z' },  // expensive, long bars
    { file: 'prices-2026-11-26.json', now: '2026-11-26T05:30:00Z' },  // very expensive: hour marks, main rings
    { file: 'prices-2026-11-28.json', now: '2026-11-28T07:20:00Z' },  // normal day, all numbers
];
const fixture = (f) => readFileSync(join(here, 'fixtures', f), 'utf8');

// --- the modules, bundled for Node (same defines/aliases as the real build)
const { haloClasses, ...options } = buildOptions();
const modFile = join(outDir, 'modules.mjs');
await build({
    ...options,
    stdin: {
        contents: "export * from './src/entry.js'; export * from './src/svg-render.js'; export * from './src/widget.js';",
        resolveDir: join(here, '..'),
    },
    format: 'esm',
    platform: 'node',
    outfile: modFile,
    logLevel: 'warning',
});
const M = await import(pathToFileURL(modFile).href);

const withDate = (nowIso, fn) => {
    const RealDate = Date;
    const nowMs = RealDate.parse(nowIso);
    globalThis.Date = class extends RealDate {
        constructor(...a) { super(...(a.length ? a : [nowMs])); }
        static now() { return nowMs; }
    };
    try { return fn(); } finally { globalThis.Date = RealDate; }
};

// Our renderer -> SVG of plain filled/stroked paths (what DrawContext gets).
const recordSvg = (svg, width, height, scale) => {
    const els = [];
    const p = (rings, close) => rings.map(r => `M${r.map(([x, y]) => `${+x.toFixed(3)} ${+y.toFixed(3)}`).join('L')}${close ? 'Z' : ''}`).join('');
    const col = (c) => `rgb(${c.r},${c.g},${c.b})`;
    let fills = 0, strokes = 0, points = 0;
    M.renderSvg(svg, {
        fill(rings, c) { fills++; points += rings.reduce((n, r) => n + r.length, 0); els.push(`<path d="${p(rings, true)}" fill="${col(c)}" fill-opacity="${c.a}"/>`); },
        stroke(lines, w, c) {
            strokes++; points += lines.reduce((n, l) => n + l.pts.length, 0);
            els.push(`<path d="${lines.map(l => p([l.pts], l.closed)).join('')}" fill="none" stroke="${col(c)}" stroke-opacity="${c.a}" stroke-width="${w}" stroke-miterlimit="10"/>`);
        },
    }, { x: 0, y: 0, width, height }, { tolerance: 0.3 / scale });
    return {
        svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}">${els.join('')}</svg>`,
        fills, strokes, points,
    };
};

const raster = async (svg, w, h) => sharp(Buffer.from(svg)).resize(w, h).flatten({ background: '#ffffff' }).raw().toBuffer({ resolveWithObject: true });

// Reference: the same SVG at the same pixel size, via librsvg, with the
// site's font family swapped for Liberation Sans (what our glyphs are).
const reference = (svg, w, h) => svg
    .replace(/^<svg /, `<svg width="${w}" height="${h}" `)
    .replace(/font-family:sans-serif/g, "font-family:'Liberation Sans'");

const compare = async (name, svg, width, height, scale = 3) => {
    const w = Math.round(width * scale), h = Math.round(height * scale);
    const ours = recordSvg(svg, width, height, scale);
    const a = await raster(ours.svg, w, h);
    const b = await raster(reference(svg, w, h), w, h);
    let bad = 0, sum = 0;
    for (let i = 0; i < a.data.length; i += 3) {
        const d = Math.max(Math.abs(a.data[i] - b.data[i]), Math.abs(a.data[i + 1] - b.data[i + 1]), Math.abs(a.data[i + 2] - b.data[i + 2]));
        sum += d;
        if (d > 64) bad++;
    }
    const px = a.data.length / 3;
    await sharp(a.data, { raw: { width: w, height: h, channels: 3 } }).png().toFile(join(outDir, `${name}-ours.png`));
    await sharp(b.data, { raw: { width: w, height: h, channels: 3 } }).png().toFile(join(outDir, `${name}-librsvg.png`));
    const result = { name, badPct: (100 * bad) / px, meanDiff: sum / px, fills: ours.fills, strokes: ours.strokes, points: ours.points };
    console.log(`  ${name}: ${result.badPct.toFixed(2)}% px differ >64, mean ${result.meanDiff.toFixed(2)}, ${ours.fills} fills + ${ours.strokes} strokes, ${ours.points} points`);
    return result;
};

let failures = 0;
const test = async (name, fn) => {
    try {
        await fn();
        console.log(`ok   ${name}`);
    } catch (e) {
        failures++;
        console.log(`FAIL ${name}\n     ${e.stack.split('\n').slice(0, 3).join('\n     ')}`);
    }
};

// ------------------------------------------------------------------ 1 ----
console.log('renderer vs librsvg:');
for (const fx of FIXTURES) {
    const json = fixture(fx.file);
    const tag = fx.file.replace(/^prices-|\.json$/g, '');
    const nowMs = Date.parse(fx.now);
    await test(`clock square ${tag}`, async () => {
        const svg = withDate(fx.now, () => M.renderWidgetSvg(json, 'fi', 'square', nowMs));
        const r = await compare(`clock-square-${tag}`, svg, 160, 160);
        assert.ok(r.badPct < 1.5, `${r.badPct.toFixed(2)}% pixels differ`);
    });
    await test(`clock tall ${tag}`, async () => {
        const svg = withDate(fx.now, () => M.renderWidgetSvg(json, 'en', 'tall', nowMs));
        const r = await compare(`clock-tall-${tag}`, svg, 300, 300);
        assert.ok(r.badPct < 1.5, `${r.badPct.toFixed(2)}% pixels differ`);
    });
    await test(`header ${tag}`, async () => {
        const svg = withDate(fx.now, () => M.renderWidgetHeaderSvg(json, 'fi'));
        const r = await compare(`header-${tag}`, svg, 300, 300 * M.HEADER_HEIGHT / M.HEADER_WIDTH);
        assert.ok(r.badPct < 2, `${r.badPct.toFixed(2)}% pixels differ`);
    });
    await test(`grid ${tag}`, async () => {
        const svg = withDate(fx.now, () => M.renderWidgetGridSvg(json, 'et'));
        const r = await compare(`grid-${tag}`, svg, 180, 180 * M.GRID_HEIGHT / M.GRID_WIDTH);
        assert.ok(r.badPct < 2, `${r.badPct.toFixed(2)}% pixels differ`);
    });
}

// ------------------------------------------------------------------ 2 ----
const dist = readFileSync(join(here, '../dist/vartit.js'), 'utf8');
const widgetPng = async (out, name) => {
    const img = out.widget.items.find(i => i.type === 'image').image;
    await sharp(Buffer.from(img.svg)).flatten({ background: '#ffffff' }).png().toFile(join(outDir, `${name}.png`));
    return img;
};

console.log('dist/vartit.js under mocked Scriptable:');
for (const family of ['small', 'medium', 'large']) {
    for (const fx of FIXTURES) {
        const tag = fx.file.replace(/^prices-|\.json$/g, '');
        await test(`widget ${family} ${tag}`, async () => {
            const sc = createScriptable({ fixtureJson: fixture(fx.file), family, nowIso: fx.now });
            const t0 = performance.now();
            const out = await sc.run(dist);
            const ms = performance.now() - t0;
            assert.ok(out.widget, 'Script.setWidget called');
            assert.equal(out.widget.url, 'https://vartit.fi');
            const img = await widgetPng(out, `widget-${family}-${tag}`);
            const size = M.widgetSize(family, { width: 390, height: 844 });
            assert.deepEqual([img.size.width, img.size.height], [size.width, size.height]);
            assert.ok(out.widget.refreshAfterDate > new Date(fx.now));
            assert.match(out.lastRequest.headers['User-Agent'], /^vartit-iphone\/\d+\.\d+\.\d+$/);
            console.log(`     ${img.calls} draw calls, ${img.points} points, ${ms.toFixed(0)} ms in Node`);
        });
    }
}

await test('prices cached: second run makes no request', async () => {
    const fx = FIXTURES[2];
    const files = new Map();
    const a = createScriptable({ fixtureJson: fixture(fx.file), family: 'small', nowIso: fx.now, files });
    await a.run(dist);
    assert.equal(a.out.requests, 1);
    const b = createScriptable({ fixtureJson: fixture(fx.file), family: 'small', nowIso: '2026-11-10T15:50:00Z', files });
    await b.run(dist);
    assert.equal(b.out.requests, 0);
    // next Helsinki day (22:30Z = 00:30 local) -> fresh download
    const c = createScriptable({ fixtureJson: fixture(fx.file), family: 'small', nowIso: '2026-11-10T22:30:00Z', files });
    await c.run(dist);
    assert.equal(c.out.requests, 1);
});

await test('offline with a cache: draws the cached prices', async () => {
    const fx = FIXTURES[2];
    const files = new Map([['/cache/vartit-prices.json', { text: fixture(fx.file), mtime: Date.parse('2026-11-09T08:00:00Z') }]]);
    const sc = createScriptable({ fixtureJson: null, family: 'large', nowIso: fx.now, files, fetchFails: true });
    const out = await sc.run(dist);
    assert.ok(out.widget.items.some(i => i.type === 'image'));
    assert.ok(out.logs.some(l => /download failed/.test(l)));
});

await test('offline without a cache: error text, retry in 10 min', async () => {
    const sc = createScriptable({ fixtureJson: null, family: 'small', nowIso: FIXTURES[0].now, fetchFails: true, language: 'en' });
    const out = await sc.run(dist);
    assert.deepEqual(out.widget.items.filter(i => i.type === 'text').map(i => i.text), ['Couldn’t load prices', 'Retrying soon']);
    assert.equal(+out.widget.refreshAfterDate, Date.parse(FIXTURES[0].now) + 600000);
});

await test('lock-screen widgets: price text, no image', async () => {
    const fx = FIXTURES[2];
    for (const [family, expected] of [
        ['accessoryInline', ['Nyt 31,84 c/kWh']],
        ['accessoryCircular', ['Nyt', '31,84']],
        ['accessoryRectangular', ['Nyt  31,84', '17.30  43,92', '17.45  47,62']],
    ]) {
        const sc = createScriptable({ fixtureJson: fixture(fx.file), family, nowIso: fx.now });
        const out = await sc.run(dist);
        assert.deepEqual(out.widget.items.filter(i => i.type === 'text').map(i => i.text), expected, family);
        assert.ok(!out.widget.items.some(i => i.type === 'image'));
    }
});

await test('install.js writes the script as Vartit.js', async () => {
    const files = new Map();
    const sc = createScriptable({ fixtureJson: dist, family: 'large', nowIso: FIXTURES[0].now, files, runsInWidget: false });
    const out = await sc.run(readFileSync(join(here, '../install.js'), 'utf8'));
    assert.equal(files.get('/docs/Vartit.js').text, dist);
    assert.match(out.alert.title, /^Vartit \d+\.\d+\.\d+ asennettu$/);
    assert.match(out.lastRequest.url, /raw\.githubusercontent\.com\/19115953\/vartit-iphone\/main\/dist\/vartit\.js$/);
});

await test('run in the app: presents a preview', async () => {
    const sc = createScriptable({ fixtureJson: fixture(FIXTURES[0].file), family: 'large', nowIso: FIXTURES[0].now, runsInWidget: false });
    const out = await sc.run(dist);
    assert.equal(out.presented, 'large');
    assert.equal(out.widget, null);
});

// ------------------------------------------------------------------ 3 ----
await test('language: parameter > device > fi', () => {
    assert.equal(M.pickLanguage('sv', 'fi'), 'sv');
    assert.equal(M.pickLanguage(' EN ', 'fi'), 'en');
    assert.equal(M.pickLanguage(null, 'et'), 'et');
    assert.equal(M.pickLanguage('', 'de'), 'fi');
    assert.equal(M.pickLanguage(null, undefined), 'fi');
});

await test('needsRefresh mirrors the Android rules', () => {
    const j = '{"current":1,"next":null}', jt = '{"current":1,"next":{}}';
    const at = (s) => Date.parse(s);
    assert.equal(M.needsRefresh(null, null, at('2026-11-10T10:00:00Z')), true);
    assert.equal(M.needsRefresh(j, at('2026-11-10T09:00:00Z'), at('2026-11-10T10:00:00Z')), false); // 12:00 local
    assert.equal(M.needsRefresh(j, at('2026-11-10T12:00:00Z'), at('2026-11-10T12:20:00Z')), false); // 14:20, <25 min
    assert.equal(M.needsRefresh(j, at('2026-11-10T12:00:00Z'), at('2026-11-10T12:26:00Z')), true);  // 14:26
    assert.equal(M.needsRefresh(jt, at('2026-11-10T12:00:00Z'), at('2026-11-10T20:00:00Z')), false);
    assert.equal(M.needsRefresh(jt, at('2026-11-10T20:00:00Z'), at('2026-11-10T22:01:00Z')), true);  // 00:01 next day
});

await test('hand angle: Helsinki 12-hour dial', () => {
    assert.equal(M.handAngle(Date.parse('2026-11-10T15:20:00Z')), (5 + 20 / 60) * 30); // 17:20 EET
    assert.equal(M.handAngle(Date.parse('2026-07-01T09:00:00Z')), 0);                 // 12:00 EEST
});

await test('layouts stay inside the widget', () => {
    for (const screen of [{ width: 375, height: 667 }, { width: 390, height: 844 }, { width: 430, height: 932 }, { width: 400, height: 900 }]) {
        for (const family of ['small', 'medium', 'large']) {
            const size = M.widgetSize(family, screen);
            const L = M.layoutFor(family, size);
            for (const r of [L.clock, L.header, L.grid].filter(Boolean)) {
                assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= size.width + 1e-9 && r.y + r.height <= size.height + 1e-9,
                    `${family} ${JSON.stringify(screen)} ${JSON.stringify(r)}`);
            }
        }
    }
});

console.log(failures ? `\n${failures} FAILED` : '\nall passed');
process.exit(failures ? 1 : 0);
