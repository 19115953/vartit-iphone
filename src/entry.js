// The widget's drawings, as SVG: the website's own clock pipeline
// (processPrices -> renderClock, imported from the vartit site repo at build
// time, see build.mjs) trimmed to a standalone SVG — the same edits as the
// Android widget (vartit repo, android/widget-entry.js), so both widgets show
// the same clock:
//
//  - only the <svg> is kept; <title> tooltips, hit targets, the draggable
//    "now" arrow + its ping ring and the seam's end-hour label are dropped
//  - the current quarter's own printed price is dropped (it's in the "now"
//    chip / centre disc)
//  - 'tall' (chips shown elsewhere) keeps the site's price-trend arrow in the
//    centre; 'square' swaps it for a disc with the current price
//  - the clock's CSS (resolved from public/css/style.css at build time) is
//    inlined; halo labels (CSS paint-order) are split in two copies
//  - the viewBox is cropped to the dial (EXTENT), growing up to MAX_EXTENT
//    for long bars, everything clipped to a circle at the edge
//
// iPhone differences: there's no launcher-ticked AnalogClock to overlay, so
// the "now" arrowhead (Android's clock_hand_now*.xml: white outline, current
// price colour fill) is drawn into the SVG itself at the render time; and the
// medium widget gets the four price chips as a 2 x 2 grid.

import { processPrices } from '@site/shared/prices.js';
import { escapeText } from '@site/shared/format.js';
import { helsinkiParts } from '@site/shared/localtime.js';
import { renderClock } from '@site/render/clock.js';
import { get as getLocale, SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '@site/locales/index.js';

/* global WIDGET_CSS, HALO_CLASSES */

export { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE };

export const EXTENT = 145;
export const MAX_EXTENT = 175;

export const extentFor = (sectors) => {
    const longest = Math.max(0, ...sectors.map(s => s.outerRadius));
    return Math.min(MAX_EXTENT, Math.max(EXTENT, Math.ceil(longest + 2)));
};

const NOW_DISC_RADIUS = 21;

const EXTRA_CSS =
    'text{font-family:sans-serif}' +
    '.clock-now-disc{stroke:#fff;stroke-width:1.5}' +
    '.clock-now-price{font-size:11.5px;font-weight:700;fill:#fff;text-anchor:middle}' +
    '.clock-hand-outline{fill:none;stroke:#fff;stroke-width:3;stroke-linejoin:round}';

const DROP_PATTERNS = [
    /<title>[^<]*<\/title>/g,
    /<circle class="clock-(?:center-hit|arrow-hit|arrow-ping)"[^>]*><\/circle>/g,
    /<polygon class="clock-arrow"[^>]*><\/polygon>/g,
    /<text class="clock-seam-label"[^>]*>[^<]*<\/text>/g,
];
const CENTER_TREND = /<g class="clock-trend"[^>]*>[\s\S]*?<\/g>/;

const nowDisc = (current, center) => current
    ? `<circle class="clock-now-disc clock-${current.class}" cx="${center}" cy="${center}" r="${NOW_DISC_RADIUS}"></circle>` +
      `<text class="clock-now-price" x="${center}" y="${center}" dy=".35em">${escapeText(current.display)}</text>`
    : '';

/** The current quarter's price colour (its .clock-<class> fill), or null. */
export const nowColor = (current) => {
    if (!current) return null;
    const m = WIDGET_CSS.match(new RegExp(`\\.clock-${current.class}\\{fill:(#[0-9a-fA-F]{6})`));
    return m ? m[1] : null;
};

// Arrowhead at the rim pointing at "now" on the 12-hour dial: the Android
// widget's clock_hand_now.xml (viewport 290, centre 145: tip at radius 140,
// base 14 units further in, 11 wide), outline under the fill.
const HAND_TIP = 140;
const HAND_BASE = 126;
const HAND_HALF_WIDTH = 5.5;

/** Hour-hand angle in degrees (0 = 12 o'clock) for a UTC instant, Helsinki time. */
export const handAngle = (nowMs) => {
    const { hour, minute } = helsinkiParts(nowMs);
    return ((hour % 12) + minute / 60) * 30;
};

const hand = (center, angle, color) => {
    const d = `M ${center} ${center - HAND_TIP} L ${center - HAND_HALF_WIDTH} ${center - HAND_BASE} L ${center + HAND_HALF_WIDTH} ${center - HAND_BASE} Z`;
    const t = `rotate(${angle.toFixed(2)} ${center} ${center})`;
    return `<path class="clock-hand-outline" d="${d}" transform="${t}"></path>` +
        `<path class="clock-hand" d="${d}" transform="${t}" style="fill:${color ?? '#1a1a1a'}"></path>`;
};

const splitHalos = (svg) => svg.replace(
    /<text class="([^"]+)"([^>]*)>([^<]*)<\/text>/g,
    (whole, cls, attrs, text) => HALO_CLASSES.includes(cls)
        ? `<text class="${cls}"${attrs} style="fill:none">${text}</text>` +
          `<text class="${cls}"${attrs} style="stroke:none">${text}</text>`
        : whole
);

export const svgFromHtml = (html) => {
    const start = html.indexOf('<svg');
    const end = html.lastIndexOf('</svg>');
    if (start < 0 || end < 0) throw new Error('renderClock output has no <svg>');
    return html.slice(start, end + '</svg>'.length);
};

export const languageOf = (language) => (SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE);

const prepare = (rangeJson, language) => {
    const lang = languageOf(language);
    return { lang, prices: processPrices(JSON.parse(rangeJson), lang), t: getLocale(lang) };
};

/**
 * @param {string} rangeJson - the raw body of GET /api/prices
 * @param {string} language - 'fi' | 'en' | 'sv' | 'et' (anything else -> fi)
 * @param {'square'|'tall'} layout
 * @param {number} [nowMs] - draw the "now" arrowhead for this instant (omit: none)
 * @returns {string} standalone SVG
 */
export const renderWidgetSvg = (rangeJson, language, layout = 'square', nowMs) => {
    const { lang, prices, t } = prepare(rangeJson, language);

    for (const sector of prices.clock.faces[0].sectors) {
        if (sector.isCurrent) sector.label = null;
    }

    let svg = svgFromHtml(renderClock(prices, t, lang, 0));
    for (const pattern of DROP_PATTERNS) svg = svg.replace(pattern, '');
    svg = splitHalos(svg);
    const c = prices.clock.center;
    if (layout !== 'tall') {
        svg = svg.replace(CENTER_TREND, '');
        svg = svg.replace(/<\/svg>$/, `${nowDisc(prices.summary.current, c)}</svg>`);
    }
    const color = nowColor(prices.summary.current);
    if (nowMs != null) svg = svg.replace(/<\/svg>$/, `${hand(c, handAngle(nowMs), color)}</svg>`);

    const extent = extentFor(prices.clock.faces[0].sectors);
    const viewBox = `${c - extent} ${c - extent} ${2 * extent} ${2 * extent}`;

    return svg
        .replace(
            /^<svg[^>]*>/,
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${color ? ` data-now-color="${color}"` : ''}><style>${WIDGET_CSS}${EXTRA_CSS}</style>` +
            `<defs><clipPath id="widget-rim"><circle cx="${c}" cy="${c}" r="${extent - 1}"></circle></clipPath></defs>` +
            '<g clip-path="url(#widget-rim)">'
        )
        .replace(/<\/svg>$/, '</g></svg>');
};

// Price chips: "now" + the next three quarters (Android's
// renderWidgetHeaderSvg, unchanged), as one row (large widget) or 2 x 2
// (medium widget).
export const HEADER_WIDTH = 328;
export const HEADER_HEIGHT = 66;
const CHIP_GAP = 6;
const CHIP_RADIUS = 9;
const CHIP_COUNT = 4;
const CHIP_WIDTH = (HEADER_WIDTH - (CHIP_COUNT - 1) * CHIP_GAP) / CHIP_COUNT;
export const GRID_WIDTH = 2 * CHIP_WIDTH + CHIP_GAP;
export const GRID_HEIGHT = 2 * HEADER_HEIGHT + CHIP_GAP;

const HEADER_CSS =
    'text{font-family:sans-serif;fill:#1a1a1a;text-anchor:middle}' +
    '.chip-time{font-size:16px}' +
    '.chip-now .chip-time{font-weight:700}' +
    '.chip-price{font-weight:700}' +
    '.chip-now rect{stroke:#1a1a1a;stroke-width:2.5}';

const chipsMarkup = (rangeJson, language) => {
    const { prices, t } = prepare(rangeJson, language);
    const sectors = prices.clock.faces[0].sectors;
    const start = sectors.findIndex(s => s.isCurrent);
    const quarters = start < 0 ? [] : sectors.slice(start, start + CHIP_COUNT);
    const inset = 1.5;
    const longest = Math.max(...quarters.map(q => q.display.length));
    const priceSize = Math.min(26, Math.floor((CHIP_WIDTH - 8) / (longest * 0.6)));
    return quarters.map((q, i) => {
        const cx = CHIP_WIDTH / 2;
        const label = i === 0 ? t.clock.pages.now : q.time;
        return `<g class="chip${i === 0 ? ' chip-now' : ''}">` +
            `<rect class="clock-${q.class}" x="${inset}" y="${inset}" width="${CHIP_WIDTH - 2 * inset}" height="${HEADER_HEIGHT - 2 * inset}" rx="${CHIP_RADIUS}"></rect>` +
            `<text class="chip-time" x="${cx}" y="22">${escapeText(label)}</text>` +
            `<text class="chip-price" x="${cx}" y="55" style="font-size:${priceSize}px">${escapeText(q.display)}</text>` +
            '</g>';
    });
};

const chipsSvg = (chips, width, height, place) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">` +
    `<style>${WIDGET_CSS}${HEADER_CSS}</style>` +
    chips.map((chip, i) => {
        const [x, y] = place(i);
        return `<g transform="translate(${x} ${y})">${chip}</g>`;
    }).join('') +
    '</svg>';

/** One row of 4 chips, HEADER_WIDTH x HEADER_HEIGHT (fewer when less is known). */
export const renderWidgetHeaderSvg = (rangeJson, language) =>
    chipsSvg(chipsMarkup(rangeJson, language), HEADER_WIDTH, HEADER_HEIGHT, i => [i * (CHIP_WIDTH + CHIP_GAP), 0]);

/** The same chips 2 x 2, GRID_WIDTH x GRID_HEIGHT. */
export const renderWidgetGridSvg = (rangeJson, language) =>
    chipsSvg(chipsMarkup(rangeJson, language), GRID_WIDTH, GRID_HEIGHT,
        i => [(i % 2) * (CHIP_WIDTH + CHIP_GAP), Math.floor(i / 2) * (HEADER_HEIGHT + CHIP_GAP)]);

/** "Now" and the next quarters as text (lock-screen widgets): [{ label, price }]. */
export const nowText = (rangeJson, language, count = 3) => {
    const { prices, t } = prepare(rangeJson, language);
    const sectors = prices.clock.faces[0].sectors;
    const start = sectors.findIndex(s => s.isCurrent);
    if (start < 0) return [];
    return sectors.slice(start, start + count).map((q, i) => ({ label: i === 0 ? t.clock.pages.now : q.time, price: q.display }));
};
