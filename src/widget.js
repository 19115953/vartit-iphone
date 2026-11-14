// The Scriptable script itself: fetch + cache prices, lay out the widget for
// its size family, draw the SVGs from entry.js with svg-render.js into one
// DrawContext image.
//
// Scriptable globals used: config, args, Script, ListWidget, DrawContext,
// Path, Point, Size, Color, Font, Request, FileManager, Device.
/* global config, args, Script, ListWidget, DrawContext, Path, Point, Size, Color, Font, Request, FileManager, Device, VERSION */

import {
    renderWidgetSvg, renderWidgetHeaderSvg, renderWidgetGridSvg, languageOf, nowText,
    HEADER_WIDTH, HEADER_HEIGHT, GRID_WIDTH, GRID_HEIGHT,
} from './entry.js';
import { renderSvg } from './svg-render.js';
import { helsinkiParts, helsinkiDateKey } from '@site/shared/localtime.js';

const URL_PRICES = 'https://vartit.fi/api/prices';
const URL_SITE = 'https://vartit.fi';
const CACHE_FILE = 'vartit-prices.json';

// ------------------------------------------------------------- prices ----

// Same rules as the Android widget (PriceRepository.kt, Schedule): one
// download per Helsinki day, and from 14:00 (Nord Pool publishes tomorrow's
// prices ~13:00 CET) retries every 25 minutes until tomorrow is in.
const PUBLISH_HOUR = 14;
const RETRY_MINUTES = 25;

export const hasTomorrow = (json) => !/"next"\s*:\s*null/.test(json);

export const needsRefresh = (json, cachedAtMs, nowMs) => {
    if (json == null || cachedAtMs == null) return true;
    if (helsinkiDateKey(cachedAtMs) < helsinkiDateKey(nowMs)) return true;
    if (helsinkiParts(nowMs).hour >= PUBLISH_HOUR && !hasTomorrow(json)) {
        return cachedAtMs + RETRY_MINUTES * 60000 < nowMs;
    }
    return false;
};

const cache = () => {
    const fm = FileManager.local();
    const path = fm.joinPath(fm.cacheDirectory(), CACHE_FILE);
    return {
        read: () => (fm.fileExists(path) ? fm.readString(path) : null),
        cachedAt: () => (fm.fileExists(path) ? fm.modificationDate(path).getTime() : null),
        write: (s) => fm.writeString(path, s),
    };
};

const download = async () => {
    const req = new Request(URL_PRICES);
    req.timeoutInterval = 15;
    req.headers = { 'User-Agent': `vartit-iphone/${VERSION}` };
    const body = await req.loadString();
    const status = req.response?.statusCode;
    if (status !== 200) throw new Error(`HTTP ${status}`);
    if (!body.includes('"current"')) throw new Error('unexpected response');
    return body;
};

/** Cached prices, refreshed when due; stale cache beats no clock when offline. */
export const loadPrices = async (nowMs = Date.now()) => {
    const c = cache();
    let json = c.read();
    if (needsRefresh(json, c.cachedAt(), nowMs)) {
        try {
            json = await download();
            c.write(json);
        } catch (e) {
            console.error(`vartit: price download failed: ${e}`);
        }
    }
    return json;
};

// -------------------------------------------------------------- sizes ----

// Widget sizes in points by screen size (portrait width x height). iOS
// doesn't tell a widget its size, so this is the usual table; an unknown
// screen gets sizes scaled from the nearest width.
const SIZES = {
    '440x956': { small: [170, 170], medium: [364, 170], large: [364, 382] },
    '430x932': { small: [170, 170], medium: [364, 170], large: [364, 382] },
    '428x926': { small: [170, 170], medium: [364, 170], large: [364, 382] },
    '414x896': { small: [169, 169], medium: [360, 169], large: [360, 379] },
    '414x736': { small: [159, 159], medium: [348, 157], large: [348, 357] },
    '402x874': { small: [162, 162], medium: [345, 162], large: [345, 363] },
    '393x852': { small: [158, 158], medium: [338, 158], large: [338, 354] },
    '390x844': { small: [158, 158], medium: [338, 158], large: [338, 354] },
    '375x812': { small: [155, 155], medium: [329, 155], large: [329, 345] },
    '375x667': { small: [148, 148], medium: [321, 148], large: [321, 324] },
    '360x780': { small: [155, 155], medium: [329, 155], large: [329, 345] },
    '320x568': { small: [141, 141], medium: [292, 141], large: [292, 311] },
};

export const widgetSize = (family, screen) => {
    const w = Math.round(Math.min(screen.width, screen.height));
    const h = Math.round(Math.max(screen.width, screen.height));
    let entry = SIZES[`${w}x${h}`];
    if (!entry) {
        const ref = SIZES['390x844'];
        const k = w / 390;
        entry = Object.fromEntries(Object.entries(ref).map(([f, [a, b]]) => [f, [Math.round(a * k), Math.round(b * k)]]));
    }
    const [width, height] = entry[family] ?? entry.large;
    return { width, height };
};

// ------------------------------------------------------------- layout ----

const PAD = 8;   // inset from the widget's rounded corners
const GAP = 6;   // between chips and clock (Android: 6 dp)

/**
 * Where each drawing goes, in points.
 * small: the square clock (current price in the centre disc).
 * medium: clock on the left, chips 2 x 2 on the right.
 * large: one row of chips above the clock, the two as one centred block.
 */
export const layoutFor = (family, { width, height }) => {
    if (family === 'small') {
        const s = Math.min(width, height) - 2 * 4;
        return { clock: { x: (width - s) / 2, y: (height - s) / 2, width: s, height: s }, layout: 'square' };
    }
    if (family === 'medium') {
        const s = height - 2 * PAD;
        const gw = Math.min(width - 2 * PAD - s - 2 * GAP, (s * GRID_WIDTH) / GRID_HEIGHT);
        const gh = (gw * GRID_HEIGHT) / GRID_WIDTH;
        const x0 = (width - (s + 2 * GAP + gw)) / 2;
        return {
            clock: { x: x0, y: PAD, width: s, height: s },
            grid: { x: x0 + s + 2 * GAP, y: (height - gh) / 2, width: gw, height: gh },
            layout: 'tall',
        };
    }
    // large (and anything bigger)
    const ratio = HEADER_HEIGHT / HEADER_WIDTH;
    const s = Math.min(width - 2 * PAD, (height - 2 * PAD - GAP) / (1 + ratio));
    const hh = s * ratio;
    const y0 = (height - (hh + GAP + s)) / 2;
    return {
        header: { x: (width - s) / 2, y: y0, width: s, height: hh },
        clock: { x: (width - s) / 2, y: y0 + hh + GAP, width: s, height: s },
        layout: 'tall',
    };
};

// ------------------------------------------------------------ drawing ----

const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
const toColor = (c) => new Color(`#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`, c.a);

/** svg-render backend on a Scriptable DrawContext. */
export const drawContextBackend = (ctx) => ({
    fill(rings, color) {
        const path = new Path();
        for (const ring of rings) {
            path.move(new Point(ring[0][0], ring[0][1]));
            for (let i = 1; i < ring.length; i++) path.addLine(new Point(ring[i][0], ring[i][1]));
            path.closeSubpath();
        }
        ctx.addPath(path);
        ctx.setFillColor(toColor(color));
        ctx.fillPath();
    },
    stroke(lines, width, color) {
        const path = new Path();
        for (const l of lines) {
            path.move(new Point(l.pts[0][0], l.pts[0][1]));
            for (let i = 1; i < l.pts.length; i++) path.addLine(new Point(l.pts[i][0], l.pts[i][1]));
            if (l.closed) path.closeSubpath();
        }
        ctx.addPath(path);
        ctx.setStrokeColor(toColor(color));
        ctx.setLineWidth(width);
        ctx.strokePath();
    },
});

const MESSAGES = {
    fi: { error: 'Hintoja ei saatu', retry: 'Yritetään pian uudelleen' },
    en: { error: 'Couldn’t load prices', retry: 'Retrying soon' },
    sv: { error: 'Kunde inte hämta priser', retry: 'Försöker igen snart' },
    et: { error: 'Hindu ei saadud', retry: 'Proovin varsti uuesti' },
};

/** The device language if the site has it, else Finnish; widget parameter overrides. */
export const pickLanguage = (parameter, deviceLanguage) => {
    const p = (parameter ?? '').trim().toLowerCase();
    return languageOf(p || (deviceLanguage ?? '').slice(0, 2).toLowerCase());
};

/** Next quarter-hour boundary (+30 s so the new quarter's data is "now"). */
export const nextQuarter = (nowMs) => Math.floor(nowMs / 900000) * 900000 + 900000 + 30000;

/**
 * Draws the widget image.
 * @returns {Image}
 */
export const drawWidget = (json, lang, family, size, nowMs, scale) => {
    const ctx = new DrawContext();
    ctx.size = new Size(size.width, size.height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    const backend = drawContextBackend(ctx);
    const tolerance = 0.3 / (scale || 3);
    const L = layoutFor(family, size);
    if (L.header) renderSvg(renderWidgetHeaderSvg(json, lang), backend, L.header, { tolerance });
    if (L.grid) renderSvg(renderWidgetGridSvg(json, lang), backend, L.grid, { tolerance });
    renderSvg(renderWidgetSvg(json, lang, L.layout, nowMs), backend, L.clock, { tolerance });
    return ctx.getImage();
};

export const main = async () => {
    const nowMs = Date.now();
    const lang = pickLanguage(args.widgetParameter, Device.language());
    const family = config.widgetFamily ?? 'large';
    const widget = new ListWidget();
    widget.url = URL_SITE;
    widget.backgroundColor = Color.dynamic(new Color('#ffffff'), new Color('#1c1c1e'));
    widget.setPadding(0, 0, 0, 0);

    const json = await loadPrices(nowMs);
    if (json && family.startsWith('accessory')) {
        // Lock screen: iOS shows these monochrome, so no clock, just prices.
        const rows = nowText(json, lang, family === 'accessoryRectangular' ? 3 : 1);
        if (family === 'accessoryInline') {
            widget.addText(rows[0] ? `${rows[0].label} ${rows[0].price} c/kWh` : '–');
        } else if (family === 'accessoryCircular') {
            widget.addSpacer();
            const label = widget.addText(rows[0]?.label ?? '');
            label.font = Font.systemFont(10);
            label.centerAlignText();
            const price = widget.addText(rows[0]?.price ?? '–');
            price.font = Font.boldSystemFont(15);
            price.minimumScaleFactor = 0.5;
            price.centerAlignText();
            widget.addSpacer();
        } else {
            for (const [i, r] of rows.entries()) {
                const line = widget.addText(`${r.label}  ${r.price}`);
                line.font = i === 0 ? Font.boldSystemFont(15) : Font.systemFont(13);
            }
        }
        widget.refreshAfterDate = new Date(nextQuarter(nowMs));
    } else if (json) {
        const size = widgetSize(family, Device.screenSize());
        const image = drawWidget(json, lang, family, size, nowMs, Device.screenScale());
        const img = widget.addImage(image);
        img.imageSize = new Size(size.width, size.height);
        img.centerAlignImage();
        widget.refreshAfterDate = new Date(nextQuarter(nowMs));
    } else {
        const m = MESSAGES[lang] ?? MESSAGES.fi;
        widget.addSpacer();
        const title = widget.addText(m.error);
        title.font = Font.boldSystemFont(14);
        title.textColor = Color.dynamic(new Color('#1a1a1a'), new Color('#f1f2f6'));
        title.centerAlignText();
        const sub = widget.addText(m.retry);
        sub.font = Font.systemFont(11);
        sub.textColor = Color.gray();
        sub.centerAlignText();
        widget.addSpacer();
        widget.refreshAfterDate = new Date(nowMs + 10 * 60000);
    }

    if (config.runsInWidget) {
        Script.setWidget(widget);
    } else if (family === 'small') {
        await widget.presentSmall();
    } else if (family === 'medium') {
        await widget.presentMedium();
    } else {
        await widget.presentLarge();
    }
    Script.complete();
};
