// A small SVG renderer for Scriptable's DrawContext.
//
// Scriptable can draw filled/stroked paths and that's about it: no SVG, no
// clipping, no transforms, no rotated or outlined text, no dashes, no
// patterns. The widget's SVG (the website's own clock, see entry.js) needs
// all of those, so this module does them in plain JS and hands the result to
// a tiny backend as polygons:
//
//   backend.fill(rings, color)          rings: [[x, y], ...][], nonzero fill
//   backend.stroke(lines, width, color) lines: { pts, closed }[], butt caps,
//                                       miter joins (CoreGraphics' defaults)
//
// in output coordinates (Scriptable points). Everything is flattened to
// straight segments at a tolerance chosen for the output resolution.
//
// What it understands is exactly what the widget's SVG uses (anything else
// is ignored rather than guessed at):
//  - elements: svg (viewBox), g, path, circle, rect (rx), line, polygon,
//    polyline, text; defs/clipPath/pattern/style are read, not drawn
//  - path data: M L H V C S Q T A Z, absolute and relative
//  - transform: matrix, translate, scale, rotate (with centre)
//  - <style>: rules with tag/class compound selectors and descendant
//    combinators, by specificity then order; presentation attributes;
//    inline style; the usual inherited properties
//  - fill: colours (#rgb, #rrggbb, rgb(), rgba(), a few names), none,
//    url(#pattern) for userSpaceOnUse tiles of convex shapes (the clock's
//    hatch); fill-opacity, stroke-opacity, opacity
//  - stroke: width, dasharray, linecap/linejoin round (as polygons, so a
//    translucent halo stays one even layer)
//  - clip-path: url(#id) of convex shapes (circles), nested ones intersected
//  - text: x, y, dx, dy (px/em), text-anchor, font-size, font-weight, from
//    the glyph outlines in glyphs.js

import { GLYPHS } from './glyphs.js';

// ---------------------------------------------------------------- XML ----

const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, e) =>
    e[0] === '#'
        ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
        : ENTITIES[e] ?? whole);

export const parseXml = (src) => {
    const root = { tag: '#root', attrs: {}, children: [], parent: null };
    const stack = [root];
    const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<\/([\w:-]+)\s*>|<([\w:-]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
    let m;
    while ((m = re.exec(src))) {
        const top = stack[stack.length - 1];
        if (m[1]) {
            if (stack.length > 1) stack.pop();
        } else if (m[2]) {
            const attrs = {};
            for (const [, name, dq, sq] of m[3].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
                attrs[name] = decode(dq ?? sq);
            }
            const el = { tag: m[2], attrs, children: [], parent: top };
            top.children.push(el);
            if (!m[4]) stack.push(el);
        } else if (m[5] && top.tag !== '#root') {
            top.children.push({ tag: '#text', text: top.tag === 'style' ? m[5] : decode(m[5]), parent: top });
        }
    }
    return root;
};

const textOf = (el) => el.children.filter(c => c.tag === '#text').map(c => c.text).join('');

const walk = (el, fn) => {
    fn(el);
    for (const c of el.children ?? []) walk(c, fn);
};

// ---------------------------------------------------------------- CSS ----

const parseDecls = (body) => {
    const out = {};
    for (const decl of body.split(';')) {
        const i = decl.indexOf(':');
        if (i > 0) out[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
    }
    return out;
};

const parseCompound = (s) => {
    const m = s.match(/^([a-zA-Z][\w-]*|\*)?((?:\.[\w-]+)*)$/);
    if (!m) return null;
    return { tag: m[1] && m[1] !== '*' ? m[1] : null, classes: m[2] ? m[2].slice(1).split('.') : [] };
};

export const parseCss = (css) => {
    const rules = [];
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    let order = 0;
    for (const [, selectors, body] of css.matchAll(/([^{}]+){([^{}]*)}/g)) {
        const decls = parseDecls(body);
        for (const sel of selectors.split(',')) {
            const parts = sel.trim().split(/\s+/).map(parseCompound);
            if (parts.some(p => !p)) continue; // unsupported selector syntax
            const spec = parts.reduce((s, p) => s + p.classes.length * 100 + (p.tag ? 1 : 0), 0);
            rules.push({ parts, decls, spec, order: order++ });
        }
    }
    return rules.sort((a, b) => a.spec - b.spec || a.order - b.order);
};

const classesOf = (el) => (el.attrs?.class ?? '').split(/\s+/).filter(Boolean);

const compoundMatches = (p, el) => {
    if (p.tag && p.tag !== el.tag) return false;
    if (!p.classes.length) return true;
    const cls = classesOf(el);
    return p.classes.every(c => cls.includes(c));
};

const selectorMatches = (parts, el) => {
    if (!compoundMatches(parts[parts.length - 1], el)) return false;
    let i = parts.length - 2;
    for (let a = el.parent; i >= 0 && a; a = a.parent) {
        if (a.tag !== '#root' && compoundMatches(parts[i], a)) i--;
    }
    return i < 0;
};

const INHERITED = ['fill', 'fill-opacity', 'stroke', 'stroke-opacity', 'stroke-width', 'stroke-dasharray',
    'stroke-linecap', 'stroke-linejoin', 'font-size', 'font-weight', 'text-anchor', 'font-family'];
const PRESENTATION = [...INHERITED, 'opacity'];
const DEFAULT_STYLE = {
    fill: '#000', 'fill-opacity': '1', stroke: 'none', 'stroke-opacity': '1', 'stroke-width': '1',
    'stroke-dasharray': 'none', 'stroke-linecap': 'butt', 'stroke-linejoin': 'miter',
    'font-size': '16', 'font-weight': '400', 'text-anchor': 'start', 'font-family': 'sans-serif',
};

const computeStyle = (el, parentStyle, rules) => {
    const style = {};
    for (const k of INHERITED) style[k] = parentStyle[k];
    style.opacity = '1';
    for (const k of PRESENTATION) if (el.attrs[k] != null) style[k] = el.attrs[k];
    for (const r of rules) if (selectorMatches(r.parts, el)) Object.assign(style, r.decls);
    if (el.attrs.style) Object.assign(style, parseDecls(el.attrs.style));
    return style;
};

const styleChain = (el, rules) => {
    const chain = [];
    for (let a = el; a && a.tag !== '#root'; a = a.parent) chain.unshift(a);
    return chain.reduce((s, e) => computeStyle(e, s, rules), DEFAULT_STYLE);
};

const NAMED = { white: '#ffffff', black: '#000000', red: '#ff0000', transparent: 'rgba(0,0,0,0)' };

/** @returns {{r:number,g:number,b:number,a:number}|null} */
export const parseColor = (s) => {
    if (!s || s === 'none') return null;
    s = NAMED[s.trim().toLowerCase()] ?? s.trim();
    let m = s.match(/^#([0-9a-f]{3})$/i);
    if (m) return { r: parseInt(m[1][0] + m[1][0], 16), g: parseInt(m[1][1] + m[1][1], 16), b: parseInt(m[1][2] + m[1][2], 16), a: 1 };
    m = s.match(/^#([0-9a-f]{6})$/i);
    if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4, 6), 16), a: 1 };
    m = s.match(/^rgba?\(([^)]*)\)$/i);
    if (m) {
        const [r, g, b, a = 1] = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
        return { r, g, b, a };
    }
    return null;
};

const withAlpha = (c, a) => c && { ...c, a: c.a * a };

const num = (v, fallback = 0) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
};

// --------------------------------------------------------- transforms ----

const IDENTITY = [1, 0, 0, 1, 0, 0];
const mul = (m, n) => [
    m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const invert = (m) => {
    const det = m[0] * m[3] - m[1] * m[2];
    return [m[3] / det, -m[1] / det, -m[2] / det, m[0] / det,
        (m[2] * m[5] - m[3] * m[4]) / det, (m[1] * m[4] - m[0] * m[5]) / det];
};
const scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));

export const parseTransform = (s) => {
    let m = IDENTITY;
    for (const [, fn, argStr] of (s ?? '').matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
        const a = argStr.split(/[\s,]+/).filter(Boolean).map(Number);
        let t = IDENTITY;
        if (fn === 'matrix') t = a;
        else if (fn === 'translate') t = [1, 0, 0, 1, a[0], a[1] ?? 0];
        else if (fn === 'scale') t = [a[0], 0, 0, a[1] ?? a[0], 0, 0];
        else if (fn === 'rotate') {
            const r = (a[0] * Math.PI) / 180, c = Math.cos(r), sn = Math.sin(r);
            t = [c, sn, -sn, c, 0, 0];
            if (a.length >= 3) t = mul(mul([1, 0, 0, 1, a[1], a[2]], t), [1, 0, 0, 1, -a[1], -a[2]]);
        }
        m = mul(m, t);
    }
    return m;
};

// ----------------------------------------------------------- geometry ----

// A subpath is { pts: [[x, y], ...], closed }.

const arcSteps = (r, sweep, tol) => {
    if (r <= tol) return Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2)));
    const step = 2 * Math.acos(Math.max(-1, 1 - tol / r));
    return Math.max(1, Math.ceil(Math.abs(sweep) / Math.max(step, 1e-3)));
};

const ellipsePts = (cx, cy, rx, ry, tol) => {
    const n = Math.max(8, arcSteps(Math.max(rx, ry), 2 * Math.PI, tol));
    const pts = [];
    for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
    }
    return pts;
};

// SVG arc (endpoint form) -> points after the start point.
const arcPts = (x1, y1, rx, ry, phiDeg, large, sweep, x2, y2, tol) => {
    if (rx === 0 || ry === 0 || (x1 === x2 && y1 === y2)) return [[x2, y2]];
    rx = Math.abs(rx); ry = Math.abs(ry);
    const phi = (phiDeg * Math.PI) / 180, cos = Math.cos(phi), sin = Math.sin(phi);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
    const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
    const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
    if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); }
    const num_ = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
    const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
    let coef = Math.sqrt(Math.max(0, num_ / den));
    if (large === sweep) coef = -coef;
    const cxp = (coef * rx * y1p) / ry, cyp = (-coef * ry * x1p) / rx;
    const cx = cos * cxp - sin * cyp + (x1 + x2) / 2, cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => {
        const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
        return a;
    };
    const t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!sweep && dt > 0) dt -= 2 * Math.PI;
    else if (sweep && dt < 0) dt += 2 * Math.PI;
    const n = arcSteps(Math.max(rx, ry), dt, tol);
    const pts = [];
    for (let i = 1; i <= n; i++) {
        const t = t1 + (dt * i) / n;
        const ex = rx * Math.cos(t), ey = ry * Math.sin(t);
        pts.push([cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]);
    }
    pts[pts.length - 1] = [x2, y2];
    return pts;
};

const curveSteps = (pts, tol) => {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return Math.max(1, Math.min(64, Math.ceil(Math.sqrt(len / (tol * 8)) * 2)));
};

const cubicPts = (p0, p1, p2, p3, tol) => {
    const n = curveSteps([p0, p1, p2, p3], tol);
    const pts = [];
    for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        pts.push([
            u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
            u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
        ]);
    }
    return pts;
};

const quadPts = (p0, p1, p2, tol) => {
    const n = curveSteps([p0, p1, p2], tol);
    const pts = [];
    for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return pts;
};

const PARAMS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };

/** Path data -> flattened subpaths (in the path's own coordinates). */
export const flattenPath = (d, tol) => {
    const tokens = d.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) ?? [];
    const subpaths = [];
    let cur = null, x = 0, y = 0, sx = 0, sy = 0, cmd = null, lastCtrl = null, lastCmd = null;
    let i = 0;
    const startSub = (px, py) => {
        cur = { pts: [[px, py]], closed: false };
        subpaths.push(cur);
    };
    const add = (pts) => {
        if (!cur) startSub(x, y);
        cur.pts.push(...pts);
    };
    while (i < tokens.length) {
        if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++];
        else if (!cmd) { i++; continue; }
        const up = cmd.toUpperCase(), rel = cmd !== up;
        const n = PARAMS[up];
        if (up === 'Z') {
            if (cur) { cur.closed = true; x = sx; y = sy; cur = null; }
            lastCmd = 'Z'; lastCtrl = null;
            continue;
        }
        if (i + n > tokens.length) break;
        const a = tokens.slice(i, i + n).map(Number);
        i += n;
        const ox = rel ? x : 0, oy = rel ? y : 0;
        switch (up) {
            case 'M':
                x = a[0] + ox; y = a[1] + oy; sx = x; sy = y;
                startSub(x, y);
                cmd = rel ? 'l' : 'L'; // implicit lineto for further pairs
                lastCtrl = null;
                break;
            case 'L': x = a[0] + ox; y = a[1] + oy; add([[x, y]]); lastCtrl = null; break;
            case 'H': x = a[0] + ox; add([[x, y]]); lastCtrl = null; break;
            case 'V': y = a[0] + oy; add([[x, y]]); lastCtrl = null; break;
            case 'C': case 'S': {
                let c1;
                let c2, end;
                if (up === 'C') {
                    c1 = [a[0] + ox, a[1] + oy]; c2 = [a[2] + ox, a[3] + oy]; end = [a[4] + ox, a[5] + oy];
                } else {
                    c1 = lastCtrl && /[CS]/i.test(lastCmd) ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
                    c2 = [a[0] + ox, a[1] + oy]; end = [a[2] + ox, a[3] + oy];
                }
                add(cubicPts([x, y], c1, c2, end, tol));
                lastCtrl = c2; x = end[0]; y = end[1];
                break;
            }
            case 'Q': case 'T': {
                let c1, end;
                if (up === 'Q') { c1 = [a[0] + ox, a[1] + oy]; end = [a[2] + ox, a[3] + oy]; } else {
                    c1 = lastCtrl && /[QT]/i.test(lastCmd) ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
                    end = [a[0] + ox, a[1] + oy];
                }
                add(quadPts([x, y], c1, end, tol));
                lastCtrl = c1; x = end[0]; y = end[1];
                break;
            }
            case 'A': {
                const ex = a[5] + ox, ey = a[6] + oy;
                add(arcPts(x, y, a[0], a[1], a[2], a[3] !== 0, a[4] !== 0, ex, ey, tol));
                x = ex; y = ey; lastCtrl = null;
                break;
            }
        }
        lastCmd = up;
    }
    return subpaths;
};

const pointsAttr = (s) => {
    const n = (s ?? '').split(/[\s,]+/).filter(Boolean).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    return pts;
};

const roundRectPts = (x, y, w, h, rx, ry, tol) => {
    rx = Math.min(rx, w / 2); ry = Math.min(ry, h / 2);
    if (rx <= 0 || ry <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const corner = (cx, cy, a0) => {
        const n = Math.max(2, arcSteps(Math.max(rx, ry), Math.PI / 2, tol));
        const pts = [];
        for (let i = 0; i <= n; i++) {
            const t = a0 + (Math.PI / 2) * (i / n);
            pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
        }
        return pts;
    };
    return [
        ...corner(x + w - rx, y + ry, -Math.PI / 2),
        ...corner(x + w - rx, y + h - ry, 0),
        ...corner(x + rx, y + h - ry, Math.PI / 2),
        ...corner(x + rx, y + ry, Math.PI),
    ];
};

/** Geometry of a shape element in its own user space, or null. */
const shapeSubpaths = (el, tol) => {
    const A = el.attrs;
    switch (el.tag) {
        case 'path': return flattenPath(A.d ?? '', tol);
        case 'circle': {
            const r = num(A.r);
            return r > 0 ? [{ pts: ellipsePts(num(A.cx), num(A.cy), r, r, tol), closed: true }] : [];
        }
        case 'ellipse': {
            const rx = num(A.rx), ry = num(A.ry);
            return rx > 0 && ry > 0 ? [{ pts: ellipsePts(num(A.cx), num(A.cy), rx, ry, tol), closed: true }] : [];
        }
        case 'rect': {
            const w = num(A.width), h = num(A.height);
            if (w <= 0 || h <= 0) return [];
            const rx = num(A.rx ?? A.ry), ry = num(A.ry ?? A.rx);
            return [{ pts: roundRectPts(num(A.x), num(A.y), w, h, rx, ry, tol), closed: true }];
        }
        case 'line': return [{ pts: [[num(A.x1), num(A.y1)], [num(A.x2), num(A.y2)]], closed: false }];
        case 'polygon': return [{ pts: pointsAttr(A.points), closed: true }];
        case 'polyline': return [{ pts: pointsAttr(A.points), closed: false }];
        default: return null;
    }
};

const transformSubpaths = (subs, m) => subs.map(s => ({ pts: s.pts.map(p => apply(m, p)), closed: s.closed }));

const signedArea = (pts) => {
    let a = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] - pts[i][0]) * (pts[j][1] + pts[i][1]);
    return a / 2;
};

const positive = (pts) => (signedArea(pts) < 0 ? pts.slice().reverse() : pts);

// ------------------------------------------------------------ clipping ----

// Clip windows are convex polygons in output coordinates, positively oriented.

/** Sutherland–Hodgman: any polygon (`subject`) clipped by a convex `clip`. */
export const clipPolygon = (subject, clip) => {
    let out = subject;
    const area = signedArea(clip);
    const sign = area >= 0 ? 1 : -1;
    for (let i = 0; i < clip.length && out.length; i++) {
        const a = clip[i], b = clip[(i + 1) % clip.length];
        // signedArea > 0 = counter-clockwise in y-up terms: inside is to the
        // left of each edge (positive cross product); `sign` handles the other
        // orientation.
        const inside = (p) => sign * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) >= -1e-9;
        const cross = (p, q) => {
            const d1 = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
            const d2 = (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
            const t = d1 / (d1 - d2);
            return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        };
        const input = out;
        out = [];
        for (let j = 0; j < input.length; j++) {
            const p = input[j], q = input[(j + 1) % input.length];
            const pin = inside(p), qin = inside(q);
            if (pin) out.push(p);
            if (pin !== qin) out.push(cross(p, q));
        }
    }
    return out;
};

/** Cyrus–Beck: an open polyline clipped by a convex window -> polylines. */
const clipPolyline = (pts, clip) => {
    const sign = signedArea(clip) >= 0 ? 1 : -1;
    const runs = [];
    let run = null;
    for (let i = 0; i + 1 < pts.length; i++) {
        const p = pts[i], q = pts[i + 1];
        let t0 = 0, t1 = 1;
        for (let k = 0; k < clip.length && t0 <= t1; k++) {
            const a = clip[k], b = clip[(k + 1) % clip.length];
            // outside > 0 (the opposite of clipPolygon's inside test)
            const f = (pt) => -sign * ((b[0] - a[0]) * (pt[1] - a[1]) - (b[1] - a[1]) * (pt[0] - a[0]));
            const fp = f(p), fq = f(q);
            if (fp > 0 && fq > 0) { t0 = 2; break; }
            if (fp > 0) t0 = Math.max(t0, fp / (fp - fq));
            else if (fq > 0) t1 = Math.min(t1, fp / (fp - fq));
        }
        if (t0 > t1) { run = null; continue; }
        const a = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0];
        const b = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
        if (!run || t0 > 0) { run = [a]; runs.push(run); }
        run.push(b);
        if (t1 < 1) run = null;
    }
    return runs;
};

// ------------------------------------------------------------- strokes ----

const dashSubpaths = (subs, dashes, scale) => {
    if (!dashes) return subs;
    const pattern = dashes.map(d => d * scale);
    const total = pattern.reduce((a, b) => a + b, 0);
    if (total <= 0) return subs;
    const out = [];
    for (const s of subs) {
        const pts = s.closed ? [...s.pts, s.pts[0]] : s.pts;
        let k = 0, left = pattern[0], on = true, cur = on ? [pts[0]] : null;
        for (let i = 0; i + 1 < pts.length; i++) {
            let [x, y] = pts[i];
            const [qx, qy] = pts[i + 1];
            let segLen = Math.hypot(qx - x, qy - y);
            while (segLen > 0) {
                const step = Math.min(left, segLen);
                const t = step / segLen;
                x += (qx - x) * t; y += (qy - y) * t;
                segLen -= step; left -= step;
                if (on) cur.push([x, y]);
                if (left <= 1e-9) {
                    if (on && cur.length > 1) out.push({ pts: cur, closed: false });
                    k = (k + 1) % pattern.length;
                    left = pattern[k];
                    on = k % 2 === 0;
                    cur = on ? [[x, y]] : null;
                }
            }
        }
        if (on && cur && cur.length > 1) out.push({ pts: cur, closed: false });
    }
    return out;
};

const circlePoly = ([x, y], r, tol) => ellipsePts(x, y, r, r, Math.max(tol, r / 20));

/** Stroke outline as positively oriented polygons (union under nonzero fill). */
const strokePolygons = (subs, w, cap, join, tol) => {
    const h = w / 2;
    const polys = [];
    for (const s of subs) {
        // Drop repeated points; they have no direction.
        const pts = s.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
        if (s.closed && pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) <= 1e-6) pts.pop();
        if (pts.length < 2) {
            if (pts.length === 1 && cap === 'round') polys.push(positive(circlePoly(pts[0], h, tol)));
            continue;
        }
        const segs = [];
        const n = s.closed ? pts.length : pts.length - 1;
        for (let i = 0; i < n; i++) {
            const p = pts[i], q = pts[(i + 1) % pts.length];
            const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
            const ux = (q[0] - p[0]) / len, uy = (q[1] - p[1]) / len;
            segs.push({ p, q, ux, uy, nx: -uy * h, ny: ux * h });
        }
        for (let i = 0; i < segs.length; i++) {
            let { p, q, ux, uy, nx, ny } = segs[i];
            if (!s.closed && cap === 'square') {
                if (i === 0) p = [p[0] - ux * h, p[1] - uy * h];
                if (i === segs.length - 1) q = [q[0] + ux * h, q[1] + uy * h];
            }
            polys.push(positive([[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny]]));
        }
        // Joins between consecutive segments.
        const joinCount = s.closed ? segs.length : segs.length - 1;
        for (let i = 0; i < joinCount; i++) {
            const a = segs[i], b = segs[(i + 1) % segs.length];
            const v = a.q;
            const crossZ = a.ux * b.uy - a.uy * b.ux;
            if (Math.abs(crossZ) < 1e-9 && a.ux * b.ux + a.uy * b.uy > 0) continue;
            // Outer side: the side the path turns away from.
            const sgn = crossZ > 0 ? -1 : 1;
            const p1 = [v[0] + sgn * a.nx, v[1] + sgn * a.ny];
            const p2 = [v[0] + sgn * b.nx, v[1] + sgn * b.ny];
            const cosTheta = -(a.ux * b.ux + a.uy * b.uy); // angle between the segments at v
            const theta = Math.acos(Math.max(-1, Math.min(1, cosTheta)));
            if (join === 'round') {
                // A bevel is within `tol` of the round join's arc for gentle
                // turns (most vertices of a flattened curve): skip the circle.
                const turn = Math.PI - theta;
                if (h * (1 - Math.cos(turn / 2)) <= tol) polys.push(positive([v, p1, p2]));
                else polys.push(positive(circlePoly(v, h, tol)));
                continue;
            }
            const miterRatio = 1 / Math.sin(theta / 2);
            if (join === 'miter' && miterRatio <= 4) {
                // Intersection of the two offset lines.
                const det = a.ux * b.uy - a.uy * b.ux;
                const t = ((p2[0] - p1[0]) * b.uy - (p2[1] - p1[1]) * b.ux) / det;
                polys.push(positive([v, p1, [p1[0] + a.ux * t, p1[1] + a.uy * t], p2]));
            } else {
                polys.push(positive([v, p1, p2]));
            }
        }
        if (!s.closed && cap === 'round') {
            polys.push(positive(circlePoly(pts[0], h, tol)));
            polys.push(positive(circlePoly(pts[pts.length - 1], h, tol)));
        }
    }
    return polys;
};

// ---------------------------------------------------------------- text ----

const glyphCache = new Map();
const glyphSubpaths = (weight, ch) => {
    const key = `${weight}:${ch}`;
    if (!glyphCache.has(key)) {
        const font = GLYPHS[weight];
        const g = font.glyphs[ch] ?? font.glyphs['?'];
        // Flattened once in font units, at a tolerance that's fine for any
        // size the widget prints (1/150 em: 0.1 pt at the biggest, 26 pt).
        glyphCache.set(key, { advance: g[0], subs: flattenPath(g[1], font.unitsPerEm / 150) });
    }
    return glyphCache.get(key);
};

const fontWeight = (w) => (w === 'bold' || w === 'bolder' || num(w, 400) >= 600 ? 700 : 400);

const lengthAttr = (v, fontSize) => {
    if (v == null) return 0;
    const s = String(v).trim();
    return s.endsWith('em') ? parseFloat(s) * fontSize : num(s);
};

/** Text as glyph-outline subpaths in the element's user space. */
export const textSubpaths = (str, x, y, size, weight, anchor) => {
    const font = GLYPHS[weight];
    const k = size / font.unitsPerEm;
    const chars = [...str];
    const width = chars.reduce((w, ch) => w + glyphSubpaths(weight, ch).advance, 0) * k;
    let pen = x - (anchor === 'middle' ? width / 2 : anchor === 'end' ? width : 0);
    const subs = [];
    for (const ch of chars) {
        const g = glyphSubpaths(weight, ch);
        for (const s of g.subs) subs.push({ pts: s.pts.map(([gx, gy]) => [pen + gx * k, y + gy * k]), closed: true });
        pen += g.advance * k;
    }
    return subs;
};

// --------------------------------------------------------------- render ----

/**
 * Draws an SVG document into `rect` of the backend (viewBox fitted with
 * xMidYMid meet).
 *
 * @param {string} svg
 * @param {{fill: Function, stroke: Function}} backend
 * @param {{x:number,y:number,width:number,height:number}} rect
 * @param {{tolerance?: number}} [opts] - max flattening error in output
 *   units (default 0.15: a third of a pixel at 2x... less at 3x)
 */
export const renderSvg = (svg, backend, rect, { tolerance = 0.15 } = {}) => {
    const doc = parseXml(svg);
    const root = doc.children.find(c => c.tag === 'svg');
    if (!root) throw new Error('no <svg> element');

    let css = '';
    const ids = {};
    walk(root, (el) => {
        if (el.tag === 'style') css += textOf(el);
        if (el.attrs?.id) ids[el.attrs.id] = el;
    });
    const rules = parseCss(css);

    const vb = (root.attrs.viewBox ?? `0 0 ${num(root.attrs.width, rect.width)} ${num(root.attrs.height, rect.height)}`)
        .split(/[\s,]+/).map(Number);
    const s = Math.min(rect.width / vb[2], rect.height / vb[3]);
    const base = [s, 0, 0, s, rect.x + (rect.width - vb[2] * s) / 2 - vb[0] * s, rect.y + (rect.height - vb[3] * s) / 2 - vb[1] * s];

    const refId = (v) => (v ?? '').match(/url\(\s*#([^)\s]+)\s*\)/)?.[1];

    // A clipPath's children as one convex window (their convex hull would be
    // the general answer; the widget only clips with single circles).
    const clipWindow = (id, ctm) => {
        const cp = ids[id];
        if (!cp) return null;
        const m = mul(ctm, parseTransform(cp.attrs.transform));
        for (const c of cp.children) {
            const subs = shapeSubpaths(c, tolerance / scaleOf(m));
            if (subs?.length) return positive(transformSubpaths(subs, mul(m, parseTransform(c.attrs.transform)))[0].pts);
        }
        return null;
    };
    const intersectClip = (a, b) => (!a ? b : !b ? a : positive(clipPolygon(a, b)));

    const fillRings = (rings, color, clip) => {
        if (!color || color.a <= 0) return;
        const out = [];
        for (const r of rings) {
            const c = clip ? clipPolygon(r, clip) : r;
            if (c.length >= 3) out.push(c);
        }
        if (out.length) backend.fill(out, color);
    };

    const fillPattern = (pattern, rings, ctm, opacity, clip) => {
        const regions = rings.map(r => (clip ? clipPolygon(r, clip) : r)).filter(r => r.length >= 3);
        if (!regions.length) return;
        const pw = num(pattern.attrs.width), ph = num(pattern.attrs.height);
        if (pw <= 0 || ph <= 0) return;
        const m = mul(ctm, parseTransform(pattern.attrs.patternTransform));
        const inv = invert(m);
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        for (const r of regions) for (const p of r) {
            const [u, v] = apply(inv, p);
            x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v);
        }
        const tileTol = tolerance / scaleOf(m);
        for (const child of pattern.children) {
            if (child.tag === '#text') continue;
            const st = styleChain(child, rules);
            const subs = shapeSubpaths(child, tileTol);
            if (!subs?.length) continue;
            const local = transformSubpaths(subs, parseTransform(child.attrs.transform));
            const fill = withAlpha(parseColor(st.fill), num(st['fill-opacity'], 1) * opacity);
            const stroke = withAlpha(parseColor(st.stroke), num(st['stroke-opacity'], 1) * opacity);
            const tile = [[0, 0], [pw, 0], [pw, ph], [0, ph]];
            // A filled rect covering the whole tile = a solid fill of the region.
            const A = child.attrs;
            if (child.tag === 'rect' && fill && num(A.x) <= 0 && num(A.y) <= 0 && num(A.width) >= pw && num(A.height) >= ph && !A.transform) {
                backend.fill(regions, fill);
            } else if (fill) {
                for (let i = Math.floor(x0 / pw); i <= Math.floor(x1 / pw); i++) {
                    for (let j = Math.floor(y0 / ph); j <= Math.floor(y1 / ph); j++) {
                        const t = mul(m, [1, 0, 0, 1, i * pw, j * ph]);
                        const pieces = [];
                        for (const sp of local) {
                            const inTile = clipPolygon(positive(sp.pts), tile);
                            if (inTile.length < 3) continue;
                            const dev = positive(inTile.map(p => apply(t, p)));
                            for (const r of regions) {
                                const c = clipPolygon(r, dev);
                                if (c.length >= 3) pieces.push(c);
                            }
                        }
                        if (pieces.length) backend.fill(pieces, fill);
                    }
                }
            }
            if (stroke) {
                const w = num(st['stroke-width'], 1);
                const outline = strokePolygons(local, w, st['stroke-linecap'], st['stroke-linejoin'], tileTol);
                const pieces = [];
                for (let i = Math.floor(x0 / pw); i <= Math.floor(x1 / pw); i++) {
                    for (let j = Math.floor(y0 / ph); j <= Math.floor(y1 / ph); j++) {
                        const t = mul(m, [1, 0, 0, 1, i * pw, j * ph]);
                        for (const poly of outline) {
                            const inTile = clipPolygon(poly, tile); // convex ∩ tile
                            if (inTile.length < 3) continue;
                            const dev = positive(inTile.map(p => apply(t, p)));
                            for (const r of regions) {
                                const c = clipPolygon(r, dev);
                                if (c.length >= 3) pieces.push(c);
                            }
                        }
                    }
                }
                if (pieces.length) backend.fill(pieces, stroke);
            }
        }
    };

    const strokeSubs = (subs, st, ctm, opacity, clip) => {
        const color = withAlpha(parseColor(st.stroke), num(st['stroke-opacity'], 1) * opacity);
        const w = num(st['stroke-width'], 1);
        if (!color || color.a <= 0 || w <= 0) return;
        const k = scaleOf(ctm);
        const dashArr = st['stroke-dasharray'] && st['stroke-dasharray'] !== 'none'
            ? st['stroke-dasharray'].split(/[\s,]+/).filter(Boolean).map(Number) : null;
        const dashes = dashArr && (dashArr.length % 2 ? [...dashArr, ...dashArr] : dashArr);
        const dev = dashSubpaths(transformSubpaths(subs, ctm), dashes, k);
        const cap = st['stroke-linecap'], join = st['stroke-linejoin'];
        if (cap === 'round' || join === 'round' || cap === 'square') {
            // CoreGraphics' own stroke is butt/miter only: outline it here.
            const polys = strokePolygons(dev, w * k, cap, join, tolerance);
            fillRings(polys, color, clip);
            return;
        }
        let lines = dev;
        if (clip) {
            lines = [];
            for (const l of dev) {
                const pts = l.closed ? [...l.pts, l.pts[0]] : l.pts;
                const runs = clipPolyline(pts, clip);
                if (runs.length === 1 && runs[0].length === pts.length && l.closed) lines.push(l);
                else for (const r of runs) lines.push({ pts: r, closed: false });
            }
        }
        lines = lines.filter(l => l.pts.length >= 2);
        if (lines.length) backend.stroke(lines, w * k, color);
    };

    const draw = (subs, st, ctm, opacity, clip) => {
        if (!subs.length) return;
        const fillRef = refId(st.fill);
        if (fillRef && ids[fillRef]?.tag === 'pattern') {
            const rings = transformSubpaths(subs, ctm).map(sp => sp.pts).filter(p => p.length >= 3);
            fillPattern(ids[fillRef], rings, ctm, num(st['fill-opacity'], 1) * opacity, clip);
        } else {
            const fill = withAlpha(parseColor(st.fill), num(st['fill-opacity'], 1) * opacity);
            if (fill) fillRings(transformSubpaths(subs, ctm).map(sp => sp.pts).filter(p => p.length >= 3), fill, clip);
        }
        strokeSubs(subs, st, ctm, opacity, clip);
    };

    const SKIP = new Set(['defs', 'clipPath', 'pattern', 'style', 'title', 'desc', 'metadata', 'mask', 'linearGradient', 'radialGradient', 'symbol', '#text']);

    const visit = (el, parentStyle, parentCtm, opacity, clip) => {
        if (SKIP.has(el.tag)) return;
        const st = computeStyle(el, parentStyle, rules);
        if (st.display === 'none' || st.visibility === 'hidden') return;
        const ctm = el === root ? parentCtm : mul(parentCtm, parseTransform(el.attrs.transform));
        const op = opacity * num(st.opacity, 1);
        const clipRef = refId(el.attrs['clip-path'] ?? st['clip-path']);
        const elClip = clipRef ? intersectClip(clip, clipWindow(clipRef, ctm)) : clip;
        if (clipRef && !elClip) return;

        if (el.tag === 'svg' || el.tag === 'g' || el.tag === 'a') {
            for (const c of el.children) visit(c, st, ctm, op, elClip);
            return;
        }
        if (el.tag === 'text') {
            const size = num(st['font-size'], 16);
            const x = num(el.attrs.x) + lengthAttr(el.attrs.dx, size);
            const y = num(el.attrs.y) + lengthAttr(el.attrs.dy, size);
            const str = textOf(el).replace(/\s+/g, ' ').trim();
            if (str) draw(textSubpaths(str, x, y, size, fontWeight(st['font-weight']), st['text-anchor']), st, ctm, op, elClip);
            return;
        }
        const subs = shapeSubpaths(el, tolerance / scaleOf(ctm));
        if (subs) draw(subs, st, ctm, op, elClip);
    };

    visit(root, DEFAULT_STYLE, base, 1, null);
    return { scale: s, viewBox: vb };
};
