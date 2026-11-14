// Just enough of Scriptable's API to run dist/vartit.js in Node: DrawContext
// records what's drawn as SVG (paths filled nonzero, strokes with
// CoreGraphics' default butt caps / miter joins, miter limit 10) so a test
// can rasterize it with sharp and look at it.

import vm from 'node:vm';

const fmt = (n) => +n.toFixed(3);

export const createScriptable = ({ fixtureJson, family, nowIso, language = 'fi', parameter = null,
    screen = { width: 390, height: 844 }, scale = 3, files = new Map(), fetchFails = false, runsInWidget = true }) => {
    const out = { widget: null, requests: 0, logs: [] };

    class Point { constructor(x, y) { this.x = x; this.y = y; } }
    class Size { constructor(width, height) { this.width = width; this.height = height; } }
    class Rect { constructor(x, y, w, h) { this.x = x; this.y = y; this.width = w; this.height = h; } }
    class Color {
        constructor(hex, alpha = 1) { this.hex = hex.replace('#', ''); this.alpha = alpha; }
        static dynamic(light, dark) { const c = new Color(`#${light.hex}`, light.alpha); c.dark = dark; return c; }
        static gray() { return new Color('#8e8e93'); }
        static white() { return new Color('#ffffff'); }
        static black() { return new Color('#000000'); }
    }
    class Font {
        static systemFont(size) { return { name: 'system', size }; }
        static boldSystemFont(size) { return { name: 'system-bold', size }; }
    }
    class Path {
        constructor() { this.d = []; this.points = 0; }
        move(p) { this.d.push(`M${fmt(p.x)} ${fmt(p.y)}`); this.points++; }
        addLine(p) { this.d.push(`L${fmt(p.x)} ${fmt(p.y)}`); this.points++; }
        closeSubpath() { this.d.push('Z'); }
    }
    class DrawContext {
        constructor() { this.size = new Size(100, 100); this.opaque = true; this.respectScreenScale = false; this.els = []; this.path = null; this.points = 0; this.calls = 0; }
        addPath(p) { this.path = p; }
        setFillColor(c) { this.fill = c; }
        setStrokeColor(c) { this.stroke = c; }
        setLineWidth(w) { this.lineWidth = w; }
        fillPath() {
            this.calls++; this.points += this.path.points;
            this.els.push(`<path d="${this.path.d.join('')}" fill="#${this.fill.hex}" fill-opacity="${this.fill.alpha}" fill-rule="nonzero"/>`);
        }
        strokePath() {
            this.calls++; this.points += this.path.points;
            this.els.push(`<path d="${this.path.d.join('')}" fill="none" stroke="#${this.stroke.hex}" stroke-opacity="${this.stroke.alpha}" stroke-width="${fmt(this.lineWidth)}" stroke-linecap="butt" stroke-linejoin="miter" stroke-miterlimit="10"/>`);
        }
        getImage() {
            const { width, height } = this.size;
            return {
                size: this.size, calls: this.calls, points: this.points,
                svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${width * scale}" height="${height * scale}" viewBox="0 0 ${width} ${height}">${this.els.join('')}</svg>`,
            };
        }
    }
    class ListWidget {
        constructor() { this.items = []; }
        setPadding(...p) { this.padding = p; }
        addImage(image) { const item = { type: 'image', image, centerAlignImage() {}, applyFittingContentMode() {} }; this.items.push(item); return item; }
        addText(text) { const item = { type: 'text', text, centerAlignText() {} }; this.items.push(item); return item; }
        addSpacer(n) { this.items.push({ type: 'spacer', n }); }
        async presentSmall() { out.presented = 'small'; }
        async presentMedium() { out.presented = 'medium'; }
        async presentLarge() { out.presented = 'large'; }
    }
    class Request {
        constructor(url) { this.url = url; this.headers = {}; }
        async loadString() {
            out.requests++;
            out.lastRequest = this;
            if (fetchFails) throw new Error('The Internet connection appears to be offline.');
            this.response = { statusCode: 200 };
            return fixtureJson;
        }
    }
    const fm = {
        cacheDirectory: () => '/cache',
        documentsDirectory: () => '/docs',
        joinPath: (a, b) => `${a}/${b}`,
        fileExists: (p) => files.has(p),
        isFileStoredIniCloud: () => false,
        readString: (p) => files.get(p).text,
        writeString: (p, text) => files.set(p, { text, mtime: Date.parse(nowIso) }),
        modificationDate: (p) => new Date(files.get(p).mtime),
    };
    const FileManager = { local: () => fm, iCloud: () => fm };

    const RealDate = Date;
    const nowMs = RealDate.parse(nowIso);
    const FrozenDate = class extends RealDate {
        constructor(...a) { super(...(a.length ? a : [nowMs])); }
        static now() { return nowMs; }
    };

    const context = vm.createContext({
        Point, Size, Rect, Color, Font, Path, DrawContext, ListWidget, Request, FileManager,
        Alert: class { addAction() {} async present() { out.alert = { title: this.title, message: this.message }; } },
        module: { filename: '/docs/Asennus.js' },
        Device: { language: () => language, screenSize: () => new Size(screen.width, screen.height), screenScale: () => scale },
        config: { runsInWidget, runsInApp: !runsInWidget, widgetFamily: runsInWidget ? family : undefined },
        args: { widgetParameter: parameter },
        Script: { setWidget: (w) => { out.widget = w; }, complete: () => { out.completed = true; } },
        console: { log: (...a) => out.logs.push(a.join(' ')), error: (...a) => out.logs.push(a.join(' ')) },
        Date: FrozenDate,
    });
    return {
        out,
        files,
        run: async (code) => {
            await vm.runInContext(`(async () => {\n${code}\n})()`, context);
            return out;
        },
    };
};
