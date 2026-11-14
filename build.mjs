// Builds dist/vartit.js: one Scriptable script = the website's clock JS
// (public/js from the vartit site repo, ../vartit by default or $VARTIT_SITE)
// + entry.js / svg-render.js / widget.js, with the clock's CSS from the
// site's public/css/style.css resolved and baked in.
//
//   node build.mjs
//
// CSS handling is the Android widget's (vartit repo, android/build-bundle.mjs,
// widgetCss copied verbatim below): keep only `.clock-*` rules, drop
// @keyframes and interaction-only properties, substitute var(--x) with the
// value from :root, and report which classes used paint-order so entry.js
// can split their text halos. The renderer here has no CSS variables either.

import { build } from 'esbuild';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const SITE = resolve(process.env.VARTIT_SITE ?? join(here, '../vartit'));
const outFile = join(here, 'dist/vartit.js');
const pkg = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8'));

// Page-layout / interaction rules that never match anything in the widget's
// SVG (widget-entry.js strips the hit targets and ping ring entirely).
const HTML_ONLY = /\.clock-(?:section|faces|face|face-rolling|face-title|svg|info[\w-]*|page-tab[\w-]*|arrow-hit|arrow-ping|center-hit)(?![\w-])/;

const DROP_PROPS = new Set(['animation', 'animation-play-state', 'pointer-events', 'cursor', 'paint-order', 'transition']);

export const widgetCss = (css) => {
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');

    const vars = {};
    const root = css.match(/:root\s*{([^}]*)}/);
    for (const [, name, value] of (root?.[1] ?? '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
        vars[name] = value.trim();
    }

    // Drop @keyframes blocks (they contain nested braces).
    css = css.replace(/@keyframes[^{]*{(?:[^{}]*{[^}]*})*\s*}/g, '');

    const rules = [];
    const haloClasses = new Set();
    for (const [, selector, body] of css.matchAll(/([^{}]+){([^{}]*)}/g)) {
        const sel = selector.trim();
        // Only plain .clock-* selectors (incl. descendant combos of them);
        // anything mixing in HTML-only state classes is irrelevant here.
        if (!sel.split(',').every(s => /^(\.clock-[\w-]+\s*)+$/.test(s.trim()))) continue;
        if (/is-scrubbing/.test(sel) || HTML_ONLY.test(sel)) continue;

        const decls = [];
        for (const [, prop, value] of body.matchAll(/([\w-]+)\s*:\s*([^;]+);?/g)) {
            if (prop === 'paint-order') {
                for (const s of sel.split(',')) haloClasses.add(s.trim().replace(/^\./, ''));
            }
            if (DROP_PROPS.has(prop)) continue;
            decls.push(`${prop}:${value.trim().replace(/var\((--[\w-]+)\)/g, (_, v) => vars[v] ?? '')}`);
        }
        if (decls.length) rules.push(`${sel}{${decls.join(';')}}`);
    }
    return { css: rules.join(''), haloClasses: [...haloClasses] };
};

// Scriptable reads these first lines for the script's icon in its list.
const SCRIPTABLE_HEADER =
    '// Variables used by Scriptable.\n' +
    '// These must be at the very top of the file. Do not edit.\n' +
    '// icon-color: deep-green; icon-glyph: clock;\n';

export const siteVersion = () => {
    const m = readFileSync(join(SITE, 'public/js/version.js'), 'utf8').match(/['"](\d+\.\d+\.\d+)['"]/);
    return m ? m[1] : 'unknown';
};

/** esbuild options shared by the real build and the tests. */
export const buildOptions = () => {
    if (!existsSync(join(SITE, 'public/js/render/clock.js'))) {
        throw new Error(`vartit site repo not found at ${SITE} (set VARTIT_SITE)`);
    }
    const { css, haloClasses } = widgetCss(readFileSync(join(SITE, 'public/css/style.css'), 'utf8'));
    return {
        bundle: true,
        target: 'es2020',
        alias: { '@site': join(SITE, 'public/js') },
        define: {
            WIDGET_CSS: JSON.stringify(css),
            HALO_CLASSES: JSON.stringify(haloClasses),
            VERSION: JSON.stringify(pkg.version),
        },
        legalComments: 'none',
        haloClasses,
    };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const { haloClasses, ...options } = buildOptions();
    mkdirSync(dirname(outFile), { recursive: true });
    await build({
        ...options,
        entryPoints: [join(here, 'src/widget.js')],
        format: 'iife',
        globalName: 'vartit',
        outfile: outFile,
        banner: {
            js: SCRIPTABLE_HEADER +
                `// vartit ${pkg.version} – sähkön hintakello (vartit.fi) iPhonen widgetinä.\n` +
                `// Built from vartit site ${siteVersion()}. https://github.com/19115953/vartit-iphone\n` +
                '// Glyph outlines: Liberation Sans, SIL Open Font License 1.1 (see the repo\'s fonts/OFL.txt).\n',
        },
        // Scriptable runs scripts with top-level await.
        footer: { js: 'await vartit.main();' },
        logLevel: 'info',
    });
    console.log(`vartit ${pkg.version}, site ${siteVersion()}, halo classes: ${haloClasses.join(', ')}`);
}
