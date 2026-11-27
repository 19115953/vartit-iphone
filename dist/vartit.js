// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-green; icon-glyph: clock;
// vartit 0.3.0 – sähkön hintakello (vartit.fi) iPhonen widgetinä.
// Built from vartit site 1.16.0. https://github.com/19115953/vartit-iphone
// Glyph outlines: Liberation Sans, SIL Open Font License 1.1 (see the repo's fonts/OFL.txt).

var vartit = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/widget.js
  var widget_exports = {};
  __export(widget_exports, {
    drawContextBackend: () => drawContextBackend,
    drawWidget: () => drawWidget,
    hasTomorrow: () => hasTomorrow,
    layoutFor: () => layoutFor,
    loadPrices: () => loadPrices,
    main: () => main,
    needsRefresh: () => needsRefresh,
    nextQuarter: () => nextQuarter,
    pickLanguage: () => pickLanguage,
    widgetSize: () => widgetSize
  });

  // <define:HALO_CLASSES>
  var define_HALO_CLASSES_default = ["clock-price-ring-label", "clock-seam-label", "clock-sector-label"];

  // ../vartit/public/js/shared/localtime.js
  var WEEKDAYS = {
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    fi: ["sunnuntai", "maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"],
    sv: ["s\xF6ndag", "m\xE5ndag", "tisdag", "onsdag", "torsdag", "fredag", "l\xF6rdag"],
    et: ["p\xFChap\xE4ev", "esmasp\xE4ev", "teisip\xE4ev", "kolmap\xE4ev", "neljap\xE4ev", "reede", "laup\xE4ev"]
  };
  var pad2 = (n) => String(n).padStart(2, "0");
  var dstSwitchUtc = (year, month) => {
    const d = new Date(Date.UTC(year, month + 1, 0, 1, 0, 0, 0));
    d.setUTCDate(d.getUTCDate() - d.getUTCDay());
    return d.getTime();
  };
  var helsinkiOffsetMinutes = (utcMs) => {
    const year = new Date(utcMs).getUTCFullYear();
    const summerStart = dstSwitchUtc(year, 2);
    const summerEnd = dstSwitchUtc(year, 9);
    return utcMs >= summerStart && utcMs < summerEnd ? 180 : 120;
  };
  var helsinkiParts = (utc) => {
    const utcMs = utc instanceof Date ? utc.getTime() : Number(utc);
    const local = new Date(utcMs + helsinkiOffsetMinutes(utcMs) * 6e4);
    return {
      year: local.getUTCFullYear(),
      month: local.getUTCMonth() + 1,
      day: local.getUTCDate(),
      hour: local.getUTCHours(),
      minute: local.getUTCMinutes(),
      weekday: local.getUTCDay()
    };
  };
  var helsinkiDateKey = (utc) => {
    const p = helsinkiParts(utc);
    return `${p.year}-${pad2(p.month)}-${pad2(p.day)}`;
  };
  var weekdayName = (index, language) => (WEEKDAYS[language] || WEEKDAYS.en)[index];
  var weekdayIndexOf = (dateKey) => {
    const [y, m, d] = String(dateKey).split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  };

  // ../vartit/public/js/shared/dates.js
  var current = () => {
    return helsinkiDateKey(/* @__PURE__ */ new Date());
  };
  var parse = (date) => {
    if (date instanceof Date) {
      return new Date(date);
    }
    if (typeof date === "string") {
      const [year, month, day] = date.split("-").map(Number);
      return new Date(year, month - 1, day);
    }
    return new Date(date);
  };
  var format = (date) => {
    const d = parse(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  var addDays = (date, days) => {
    const d = parse(date);
    d.setDate(d.getDate() + days);
    return d;
  };
  var next = (date = current()) => {
    return format(addDays(date, 1));
  };
  var weekday = (date, locale = "en") => {
    const lang = String(locale).toLowerCase().slice(0, 2);
    const index = date instanceof Date ? helsinkiParts(date).weekday : weekdayIndexOf(date);
    return weekdayName(index, lang);
  };

  // ../vartit/public/js/shared/format.js
  var pad22 = (n) => String(n).padStart(2, "0");
  var LOCALES = {
    // Finnish: comma decimals; day.month.year dates (no leading zeros —
    // "4.9.2026", the everyday Finnish style, not the padded SFS 4175 form);
    // hour.minute times, dot separator, hour unpadded but minute always two
    // digits ("8.05", "16.30" — how times are actually written/spoken).
    fi: {
      decimal: ",",
      date: (y, m, d) => `${d}.${m}.${y}`,
      time: (h, m) => `${h}.${pad22(m)}`,
      minuteSeparator: "."
    },
    // Swedish: comma decimals too, but ISO-style dates and a padded 24h
    // colon time, same as en.
    sv: {
      decimal: ",",
      date: (y, m, d) => `${y}-${pad22(m)}-${pad22(d)}`,
      time: (h, m) => `${pad22(h)}:${pad22(m)}`,
      minuteSeparator: ":"
    },
    // Fallback / English: dot decimals, ISO dates, padded 24h colon time.
    en: {
      decimal: ".",
      date: (y, m, d) => `${y}-${pad22(m)}-${pad22(d)}`,
      time: (h, m) => `${pad22(h)}:${pad22(m)}`,
      minuteSeparator: ":"
    },
    // Estonian: comma decimals; padded dd.mm.yyyy dates; padded 24h colon time.
    et: {
      decimal: ",",
      date: (y, m, d) => `${pad22(d)}.${pad22(m)}.${y}`,
      time: (h, m) => `${pad22(h)}:${pad22(m)}`,
      minuteSeparator: ":"
    }
  };
  var localeOf = (language) => {
    const key = String(language || "").toLowerCase().slice(0, 2);
    return LOCALES[key] ?? LOCALES.en;
  };
  var fixed = (value, decimals, language) => {
    const digits = Number(value).toFixed(decimals);
    const separator = localeOf(language).decimal;
    return separator === "." ? digits : digits.replace(".", separator);
  };
  var plain = (value, language) => {
    const text = String(value);
    const separator = localeOf(language).decimal;
    return separator === "." ? text : text.replace(".", separator);
  };
  var time = (hour, minute, language) => {
    return localeOf(language).time(hour, minute);
  };
  var escapeText = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // ../vartit/public/js/shared/sunTimes.js
  var HELSINKI_LAT = 60.1699;
  var HELSINKI_LNG = 24.9384;
  var dayOfYear = (year, month, day) => {
    const start = Date.UTC(year, 0, 1);
    const target = Date.UTC(year, month - 1, day);
    return Math.round((target - start) / 864e5) + 1;
  };
  var sunTimes = (dateStr, lat = HELSINKI_LAT, lng = HELSINKI_LNG) => {
    const [year, month, day] = dateStr.split("-").map(Number);
    const n = dayOfYear(year, month, day);
    const gamma = 2 * Math.PI / 365 * (n - 1);
    const eqTimeMin = 229.18 * (75e-6 + 1868e-6 * Math.cos(gamma) - 0.032077 * Math.sin(gamma) - 0.014615 * Math.cos(2 * gamma) - 0.040849 * Math.sin(2 * gamma));
    const declRad = 6918e-6 - 0.399912 * Math.cos(gamma) + 0.070257 * Math.sin(gamma) - 6758e-6 * Math.cos(2 * gamma) + 907e-6 * Math.sin(2 * gamma) - 2697e-6 * Math.cos(3 * gamma) + 148e-5 * Math.sin(3 * gamma);
    const latRad = lat * Math.PI / 180;
    const zenithRad = 90.833 * Math.PI / 180;
    const cosHourAngle = (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(declRad)) / (Math.cos(latRad) * Math.cos(declRad));
    if (cosHourAngle > 1) {
      return { sunrise: null, sunset: null };
    }
    if (cosHourAngle < -1) {
      return { sunrise: 0, sunset: 24 };
    }
    const hourAngleDeg = Math.acos(cosHourAngle) * 180 / Math.PI;
    const solarNoonUtcMin = 720 - 4 * lng - eqTimeMin;
    const sunriseUtcMin = solarNoonUtcMin - 4 * hourAngleDeg;
    const sunsetUtcMin = solarNoonUtcMin + 4 * hourAngleDeg;
    const noonUtcMs = Date.UTC(year, month - 1, day, 12, 0, 0);
    const offsetMin = helsinkiOffsetMinutes(noonUtcMs);
    const toLocalHours = (utcMin) => {
      let local = (utcMin + offsetMin) / 60;
      if (local < 0) local += 24;
      if (local >= 24) local -= 24;
      return local;
    };
    return {
      sunrise: toLocalHours(sunriseUtcMin),
      sunset: toLocalHours(sunsetUtcMin)
    };
  };
  var isDaytime = (hour, times) => {
    if (!times || times.sunrise === null || times.sunset === null) {
      return true;
    }
    return hour >= times.sunrise && hour < times.sunset;
  };

  // ../vartit/public/js/shared/moonPhase.js
  var rad = Math.PI / 180;
  var DAY_MS = 864e5;
  var J1970 = 2440588;
  var J2000 = 2451545;
  var OBLIQUITY = rad * 23.4397;
  var SUN_DIST_KM = 149598e3;
  var toDays = (date) => date.valueOf() / DAY_MS - 0.5 + J1970 - J2000;
  var rightAscension = (l, b) => Math.atan2(
    Math.sin(l) * Math.cos(OBLIQUITY) - Math.tan(b) * Math.sin(OBLIQUITY),
    Math.cos(l)
  );
  var declination = (l, b) => Math.asin(
    Math.sin(b) * Math.cos(OBLIQUITY) + Math.cos(b) * Math.sin(OBLIQUITY) * Math.sin(l)
  );
  var sunCoords = (d) => {
    const M = rad * (357.5291 + 0.98560028 * d);
    const L = M + rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 3e-4 * Math.sin(3 * M)) + rad * 102.9372 + Math.PI;
    return { ra: rightAscension(L, 0), dec: declination(L, 0) };
  };
  var moonCoords = (d) => {
    const L = rad * (218.316 + 13.176396 * d);
    const M = rad * (134.963 + 13.064993 * d);
    const F = rad * (93.272 + 13.22935 * d);
    const l = L + rad * 6.289 * Math.sin(M);
    const b = rad * 5.128 * Math.sin(F);
    const dist = 385001 - 20905 * Math.cos(M);
    return { ra: rightAscension(l, b), dec: declination(l, b), dist };
  };
  var PHASE_NAMES = [
    "new",
    "waxing crescent",
    "first quarter",
    "waxing gibbous",
    "full",
    "waning gibbous",
    "last quarter",
    "waning crescent"
  ];
  var illumination = (dateStr) => {
    const date = /* @__PURE__ */ new Date(`${dateStr}T12:00:00Z`);
    const d = toDays(date);
    const s = sunCoords(d);
    const m = moonCoords(d);
    const phi = Math.acos(
      Math.sin(s.dec) * Math.sin(m.dec) + Math.cos(s.dec) * Math.cos(m.dec) * Math.cos(s.ra - m.ra)
    );
    const inc = Math.atan2(SUN_DIST_KM * Math.sin(phi), m.dist - SUN_DIST_KM * Math.cos(phi));
    const angle = Math.atan2(
      Math.cos(s.dec) * Math.sin(s.ra - m.ra),
      Math.sin(s.dec) * Math.cos(m.dec) - Math.cos(s.dec) * Math.sin(m.dec) * Math.cos(s.ra - m.ra)
    );
    const fraction = (1 + Math.cos(inc)) / 2;
    const phase = 0.5 + 0.5 * inc * (angle < 0 ? -1 : 1) / Math.PI;
    const waxing = phase < 0.5;
    const name = PHASE_NAMES[Math.round(phase * 8) % 8];
    return { fraction, phase, waxing, angle, name };
  };

  // ../vartit/public/js/shared/clockFace.js
  var VIEWBOX = 320;
  var CENTER = VIEWBOX / 2;
  var R_CENTER = 24;
  var EXTREME_THRESHOLD = 30;
  var R_PRICE_LABEL = 113;
  var PRICE_RING_VALUES = [0, 5, 10, 15, 20];
  var RING_GAP_TICK = 2.5;
  var R_PRICE_ZERO = 30;
  var R_PRICE_TWENTY = 100;
  var PX_PER_CENT = (R_PRICE_TWENTY - R_PRICE_ZERO) / 20;
  var HIGH_COMPRESSION = 0.7;
  var MIN_BAR_RADIUS = R_CENTER;
  var MAX_BAR_RADIUS = 200;
  var NEGATIVE_INNER_RADIUS = R_CENTER + 1;
  var R_HOUR_PIE = R_CENTER - 3;
  var CENTER_HIT_RADIUS = R_HOUR_PIE;
  var radiusForPrice = (value) => {
    const r = value <= 20 ? R_PRICE_ZERO + value * PX_PER_CENT : R_PRICE_TWENTY + (value - 20) * PX_PER_CENT * HIGH_COMPRESSION;
    return Math.min(MAX_BAR_RADIUS, Math.max(MIN_BAR_RADIUS, r));
  };
  var MIN_THICKNESS = 2;
  var TICK_INNER = 108;
  var TICK_OUTER = 120;
  var R_NUMBER = 132;
  var R_HOUR_MARK_INNER = 128;
  var R_NUMBER_COVERED = R_NUMBER - 6;
  var R_FACE = 142;
  var ARROW_TIP_R = R_FACE + 8;
  var ARROW_BASE_R = R_FACE + 24;
  var ARROW_HALF_ANGLE = 6;
  var QUARTER_DEG = 7.5;
  var HOUR_DEG = 30;
  var round = (n) => Math.round(n * 100) / 100;
  var point = (radius, bearingDeg) => {
    const rad2 = (bearingDeg - 90) * Math.PI / 180;
    return {
      x: round(CENTER + radius * Math.cos(rad2)),
      y: round(CENTER + radius * Math.sin(rad2))
    };
  };
  var labelRotation = (bearingDeg) => {
    let deg = ((bearingDeg - 90) % 360 + 360) % 360;
    if (deg > 90 && deg < 270) deg -= 180;
    return round(deg);
  };
  var bandPath = (startBearing, endBearing, rOuter, rInner) => {
    const largeArc = endBearing - startBearing > 180 ? 1 : 0;
    const outerStart = point(rOuter, startBearing);
    const outerEnd = point(rOuter, endBearing);
    const innerEnd = point(rInner, endBearing);
    const innerStart = point(rInner, startBearing);
    return [
      `M ${outerStart.x} ${outerStart.y}`,
      `A ${rOuter} ${rOuter} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
      `L ${innerEnd.x} ${innerEnd.y}`,
      `A ${rInner} ${rInner} 0 ${largeArc} 0 ${innerStart.x} ${innerStart.y}`,
      "Z"
    ].join(" ");
  };
  var radialTick = (bearing) => {
    const inner = point(TICK_INNER, bearing);
    const outer = point(TICK_OUTER, bearing);
    return `M ${inner.x} ${inner.y} L ${outer.x} ${outer.y}`;
  };
  var arrowPoints = (bearing) => {
    const tip = point(ARROW_TIP_R, bearing);
    const baseA = point(ARROW_BASE_R, bearing - ARROW_HALF_ANGLE);
    const baseB = point(ARROW_BASE_R, bearing + ARROW_HALF_ANGLE);
    return `${tip.x},${tip.y} ${baseA.x},${baseA.y} ${baseB.x},${baseB.y}`;
  };
  var ARROW_HIT_RADIUS = 26;
  var arrowHitPoint = (bearing) => point((ARROW_TIP_R + ARROW_BASE_R) / 2, bearing);
  var RING_LABEL_BEARING = 195;
  var MAJOR_RING_VALUES = [10, 20];
  var RING_LABEL_W = 10.8;
  var RING_LABEL_H = 6.6;
  var RING_LABEL_MARGIN = 1.5 + 2.5;
  var ringLabelClearance = (bearing) => {
    const t = bearing * Math.PI / 180;
    return RING_LABEL_W / 2 * Math.abs(Math.cos(t)) + RING_LABEL_H / 2 * Math.abs(Math.sin(t)) + RING_LABEL_MARGIN;
  };
  var MIN_RING_STUB = 2;
  var arcPath = (radius, a, b) => {
    const p = point(radius, a);
    const q = point(radius, b);
    return `M${p.x} ${p.y}A${radius} ${radius} 0 ${b - a > 180 ? 1 : 0} 1 ${q.x} ${q.y}`;
  };
  var priceRings = (labelBearing = RING_LABEL_BEARING, gapStart = null, gapEnd = null) => PRICE_RING_VALUES.map((value) => {
    const radius = round(radiusForPrice(value));
    const label = point(radius, labelBearing);
    const major = MAJOR_RING_VALUES.includes(value);
    if (!major || gapStart === null) return { value, radius, label, major };
    const ring = gapEnd - gapStart < 359.9 ? arcPath(radius, gapEnd, gapStart + 360) : "";
    const clear = ringLabelClearance(labelBearing) / radius * 180 / Math.PI;
    const stub = MIN_RING_STUB / radius * 180 / Math.PI;
    const wedge = [[gapStart, labelBearing - clear], [labelBearing + clear, gapEnd]].filter(([a, b]) => b - a >= stub).map(([a, b]) => arcPath(radius, a, b)).join("");
    return { value, radius, label, major, ring, wedge };
  });
  var TWILIGHT_HOURS = 50 / 60;
  var BG_SUBARCS = 96;
  var nightnessAt = (h, times) => {
    if (!times || times.sunrise === null || times.sunset === null) return 0;
    const { sunrise, sunset } = times;
    if (h >= sunset && h < sunset + TWILIGHT_HOURS) return (h - sunset) / TWILIGHT_HOURS;
    if (h > sunrise - TWILIGHT_HOURS && h < sunrise) return (sunrise - h) / TWILIGHT_HOURS;
    if (h >= sunrise && h < sunset) return 0;
    return 1;
  };
  var nightBackground = (bearingAt, timeAt, count = BG_SUBARCS, isExcluded = () => false) => {
    const raw = [];
    for (let i = 0; i < count; i++) {
      if (isExcluded(bearingAt(i))) {
        raw.push(0);
        continue;
      }
      const { hour, times } = timeAt(i);
      raw.push(round(nightnessAt(hour, times)));
    }
    const arcs = [];
    let runStart = 0;
    for (let i = 1; i <= count; i++) {
      if (i === count || raw[i] !== raw[runStart]) {
        if (raw[runStart] > 1e-3) {
          const aB = bearingAt(runStart);
          const bB = bearingAt(i);
          if (bB - aB >= 359.9) {
            const midB = aB + 180;
            arcs.push({ fillOpacity: raw[runStart], startBearing: aB, endBearing: midB, d: bandPath(aB, midB, R_FACE, R_CENTER) });
            arcs.push({ fillOpacity: raw[runStart], startBearing: midB, endBearing: bB, d: bandPath(midB, bB, R_FACE, R_CENTER) });
          } else {
            arcs.push({ fillOpacity: raw[runStart], startBearing: aB, endBearing: bB, d: bandPath(aB, bB, R_FACE, R_CENTER) });
          }
        }
        runStart = i;
      }
    }
    return arcs;
  };
  var STAR_OFFSETS = [
    { bearing: -0.3, radiusFrac: 0.3 },
    { bearing: 0.55, radiusFrac: 0.75 },
    { bearing: -0.7, radiusFrac: 0.6 }
  ];
  var starsFor = (arc) => {
    if (arc.fillOpacity < 0.6) return [];
    const span = arc.endBearing - arc.startBearing;
    if (span < 20) return [];
    const mid = (arc.startBearing + arc.endBearing) / 2;
    const halfSpan = span / 2;
    return STAR_OFFSETS.map(({ bearing, radiusFrac }) => {
      const r = R_FACE * radiusFrac;
      const p = point(r, mid + bearing * halfSpan);
      return { x: p.x, y: p.y };
    });
  };
  var dayMarkFor = (hour24) => hour24 === 12 ? "sun" : hour24 === 0 ? "moon" : null;
  var MOON_TILT = 18;
  var MOON_R = 6;
  var moonGlyph = (f, waxing) => {
    const frac = Math.max(0, Math.min(1, f));
    const tilt = waxing ? -MOON_TILT : MOON_TILT;
    if (frac >= 0.96) return { full: true, tilt };
    if (frac <= 0.04) return { newMoon: true, tilt };
    const a = round(MOON_R * (1 - 2 * frac));
    const limbSweep = waxing ? 1 : 0;
    const termSweep = waxing ? a >= 0 ? 0 : 1 : a >= 0 ? 1 : 0;
    const d = [
      `M 0 ${-MOON_R}`,
      `A ${MOON_R} ${MOON_R} 0 0 ${limbSweep} 0 ${MOON_R}`,
      `A ${Math.abs(a)} ${MOON_R} 0 0 ${termSweep} 0 ${-MOON_R}`,
      "Z"
    ].join(" ");
    return { d, tilt };
  };
  var moonMark = (dateStr) => {
    if (!dateStr) return moonGlyph(0.25, true);
    const { fraction, waxing } = illumination(dateStr);
    return moonGlyph(fraction, waxing);
  };
  var ROLLING_DATA_QUARTERS = 46;
  var buildRolling = (windowEntries, opts) => {
    const now = /* @__PURE__ */ new Date();
    const { today, tomorrow, nowHour, startQuarterOfHour: startQuarterOverride } = opts;
    const startQuarterOfHour = startQuarterOverride ?? Math.floor(now.getUTCMinutes() / 15);
    const startTimeHours = nowHour + startQuarterOfHour * 0.25;
    const dayTimesByDate = {
      [today]: sunTimes(today),
      [tomorrow]: sunTimes(tomorrow)
    };
    const bySlot = /* @__PURE__ */ new Map();
    for (const entry of windowEntries) {
      bySlot.set(`${entry.date} ${entry.hour}:${entry.minute}`, {
        ...entry,
        isCurrent: entry.deliveryStart <= now && entry.deliveryEnd > now,
        isPast: entry.deliveryEnd <= now
      });
    }
    const nextValues = (i) => {
      const values = [];
      for (let k = 1; k <= 4; k++) {
        const slot = slotAt(i + k);
        const entry = bySlot.get(`${slot.date} ${slot.hour}:${slot.minute}`);
        if (!entry) break;
        values.push(entry.value);
      }
      return values;
    };
    const baseBearing = nowHour % 12 * HOUR_DEG + startQuarterOfHour * QUARTER_DEG;
    const linearBearing = (i) => baseBearing + i * QUARTER_DEG;
    const slotAt = (i) => {
      const totalQuarter = nowHour * 4 + startQuarterOfHour + i;
      const rawHour = Math.floor(totalQuarter / 4);
      const crossesMidnight = rawHour >= 24;
      return {
        date: crossesMidnight ? tomorrow : today,
        hour: crossesMidnight ? rawHour - 24 : rawHour,
        minute: totalQuarter % 4 * 15
      };
    };
    const sectors = [];
    let current2 = null;
    let currentBearing = null;
    let lastDrawn = -1;
    const ringGapRadii = PRICE_RING_VALUES.filter((v) => v > 0 && !MAJOR_RING_VALUES.includes(v)).map(radiusForPrice);
    const majorRadii = MAJOR_RING_VALUES.map(radiusForPrice);
    const ringShade = [];
    const ringGapTicks = [];
    let previous = null;
    for (let i = 0; i < ROLLING_DATA_QUARTERS; i++) {
      const slot = slotAt(i);
      const entry = bySlot.get(`${slot.date} ${slot.hour}:${slot.minute}`);
      if (!entry) continue;
      const startB = linearBearing(i);
      const endB = linearBearing(i + 1);
      const isCurrent = Boolean(entry.isCurrent);
      const isPast = Boolean(entry.isPast);
      const isNegative = entry.value < 0;
      const priceRadius = isNegative ? NEGATIVE_INNER_RADIUS : radiusForPrice(entry.value);
      let rOuter = Math.max(R_PRICE_ZERO, priceRadius);
      let rInner = Math.min(R_PRICE_ZERO, priceRadius);
      if (rOuter - rInner < MIN_THICKNESS) {
        rOuter = R_PRICE_ZERO + MIN_THICKNESS / 2;
        rInner = R_PRICE_ZERO - MIN_THICKNESS / 2;
      }
      if (previous && previous.index === i - 1) {
        const covered = Math.min(previous.outer, rOuter);
        for (const r of ringGapRadii) {
          if (r < covered - RING_GAP_TICK) {
            const a = point(r - RING_GAP_TICK / 2, startB);
            const b = point(r + RING_GAP_TICK / 2, startB);
            ringGapTicks.push(`M${round(a.x)} ${round(a.y)}L${round(b.x)} ${round(b.y)}`);
          }
        }
      }
      previous = { index: i, outer: rOuter };
      for (const r of majorRadii) {
        if (rOuter > r + 1) {
          const inset = 0.5 / r * 180 / Math.PI;
          ringShade.push(arcPath(round(r), startB + inset, endB - inset));
        }
      }
      const midBearing = startB + QUARTER_DEG / 2;
      const isExtreme = entry.value >= EXTREME_THRESHOLD;
      sectors.push({
        d: bandPath(startB, endB, rOuter, rInner),
        outerRadius: round(rOuter),
        innerRadius: round(rInner),
        class: entry.class,
        title: `${entry.time} \u2013 ${entry.display}`,
        isCurrent,
        isPast,
        // For the interactive scrubber (public/js/interact/clockScrub.js):
        // its own midpoint bearing (for nearest-sector lookup from a
        // pointer position), the structured time/price it already has
        // (rather than making the scrubber parse them back out of
        // `title`), and its weekday — the rolling window can cross
        // midnight, so a dragged quarter may belong to a different
        // calendar day than "now"; the header's weekday label needs to
        // follow the drag too, not stay fixed on today's.
        bearing: round(midBearing),
        time: entry.time,
        display: entry.display,
        value: entry.value,
        // c/kWh, for consumers that compute with it (shared/trend.js)
        // The prices of the (up to) four quarters right after this one,
        // from all known data, not just this dial's ~11.5 h: the trend
        // arrow compares against their average, and near the dial's end
        // they lie past it (on the next page, or not drawn at all).
        // Stops at the first quarter with no price yet.
        next: nextValues(i),
        weekday: entry.weekday,
        // Genuinely extreme quarters (see EXTREME_THRESHOLD above) get a
        // blinking treatment and their price printed on the bar —
        // render/clock.js only reads this when true, so the geometry for
        // it costs nothing on an ordinary day.
        isExtreme,
        label: isExtreme ? {
          point: point(R_PRICE_LABEL, midBearing),
          rotation: labelRotation(midBearing),
          // Whole cents, like the 0/5/10/15/20 ring labels: the
          // bar is a "this is very expensive" signal, not where to
          // read the exact price (that's the header/table/scrubber,
          // which keep their 2 decimals). An integer reads the same
          // in every locale.
          text: String(Math.round(entry.value))
        } : null
      });
      lastDrawn = i;
      if (isCurrent) {
        currentBearing = startB + QUARTER_DEG / 2;
        current2 = arrowPoints(currentBearing);
      }
    }
    if (current2 === null && sectors.length > 0) {
      currentBearing = sectors[0].bearing;
      current2 = arrowPoints(currentBearing);
    }
    const separatorIndex = lastDrawn + 1;
    const separatorBearing = linearBearing(separatorIndex);
    const separatorRawHour = startTimeHours + separatorIndex / 4;
    const separatorHour = (Math.round(separatorRawHour) % 24 + 24) % 24;
    const separatorFull = separatorIndex >= ROLLING_DATA_QUARTERS;
    const gapStart = separatorBearing;
    const gapEnd = baseBearing + 360;
    const gap = [];
    if (gapEnd - gapStart >= 359.9) {
      const gapMid = gapStart + 180;
      gap.push({ d: bandPath(gapStart, gapMid, R_FACE, R_CENTER) });
      gap.push({ d: bandPath(gapMid, gapEnd, R_FACE, R_CENTER) });
    } else if (gapEnd - gapStart > 0.01) {
      gap.push({ d: bandPath(gapStart, gapEnd, R_FACE, R_CENTER) });
    }
    const bands = nightBackground(
      (i) => baseBearing + i * (360 / BG_SUBARCS),
      (i) => {
        const raw = startTimeHours + (i + 0.5) / BG_SUBARCS * 12;
        const crosses = raw >= 24;
        return { hour: crosses ? raw - 24 : raw, times: dayTimesByDate[crosses ? tomorrow : today] };
      },
      BG_SUBARCS,
      (bearing) => bearing >= separatorBearing
    );
    const stars = bands.flatMap(starsFor);
    const ticks = [];
    const numbers = [];
    const hourMarks = [];
    for (let k = 0; k < 12; k++) {
      const rawHour = nowHour + k;
      const hour = rawHour % 24;
      const date = rawHour >= 24 ? tomorrow : today;
      const bearing = hour % 12 * HOUR_DEG;
      const isDay = isDaytime(hour, dayTimesByDate[date]);
      ticks.push({ d: radialTick(bearing), isDay });
      let icon = dayMarkFor(hour);
      let moonDate = date;
      if (icon && k === 0) {
        icon = icon === "sun" ? "moon" : "sun";
        moonDate = icon === "moon" ? tomorrow : date;
      }
      const offSeparator = Math.abs(((bearing - separatorBearing) % 360 + 540) % 360 - 180);
      if (offSeparator >= 6) {
        const covered = sectors.some((s) => s.outerRadius >= R_NUMBER_COVERED && Math.abs(((s.bearing - bearing) % 360 + 540) % 360 - 180) < QUARTER_DEG);
        if (covered) {
          const a = point(R_HOUR_MARK_INNER, bearing);
          const b = point(R_FACE, bearing);
          hourMarks.push(`M${round(a.x)} ${round(a.y)}L${round(b.x)} ${round(b.y)}`);
          continue;
        }
      }
      if (!icon && offSeparator < 6) continue;
      const numberPoint = point(R_NUMBER, bearing);
      numbers.push({
        x: numberPoint.x,
        y: numberPoint.y,
        text: String(hour % 12 || 12),
        icon,
        moon: icon === "moon" ? moonMark(moonDate) : void 0,
        isDay
      });
    }
    const lineFar = point(R_CENTER, separatorBearing + 180);
    const lineCut = point(R_FACE + 8, separatorBearing);
    const separator = {
      d: `M ${lineFar.x} ${lineFar.y} L ${lineCut.x} ${lineCut.y}`,
      bearing: round((separatorBearing % 360 + 360) % 360),
      label: point(R_FACE + 13, separatorBearing + 4),
      hour: separatorHour,
      full: separatorFull
    };
    const isNowFace = sectors.some((s) => s.isCurrent);
    const centerPie = isNowFace ? [0, 1, 2, 3].map((q) => {
      const entry = bySlot.get(`${today} ${nowHour}:${q * 15}`);
      const start = q * (360 / 4);
      const end = start + 360 / 4;
      return {
        d: bandPath(start, end, R_HOUR_PIE, 0),
        class: entry ? entry.class : "unknown"
      };
    }) : [];
    const labelBearing = gapStart + (gapEnd - gapStart) / 2;
    return {
      face: {
        sectors,
        bands,
        stars,
        ticks,
        numbers,
        current: current2,
        currentBearing,
        separator,
        centerPie,
        gap,
        ringGaps: ringGapTicks.length ? { d: ringGapTicks.join("") } : null,
        hourMarks: hourMarks.length ? { d: hourMarks.join("") } : null,
        ringShade: ringShade.length ? { d: ringShade.join("") } : null
      },
      viewBox: VIEWBOX,
      center: CENTER,
      faceRadius: R_FACE,
      priceRings: priceRings(labelBearing, gapStart, gapEnd),
      window: {
        startHour: nowHour,
        endHour: separatorHour,
        // The exact (unrounded) hour the drawn data ends at — `endHour`
        // above rounds to the nearest whole hour for display; a "peek"
        // caller (see startQuarterOverride above) needs the precise
        // value to continue the dial exactly where this one's data
        // stopped, not wherever the rounded display hour happens to be.
        endRawHour: separatorRawHour,
        startDate: today,
        endDate: separatorRawHour > 24 ? tomorrow : today,
        full: separatorFull
      }
    };
  };

  // ../vartit/public/js/shared/prices.js
  var VAT = 25.5;
  var THRESHOLDS = { cheap: 2, expensive: 10 };
  var DELIVERY_AREA = "FI";
  var PRICE_UNIT = "c/kWh";
  var convertPrice = (eurMWh, vat) => eurMWh * 0.1 * (1 + vat / 100);
  var getPriceClass = (price, thresholds) => {
    if (price < 0) return "negative";
    if (price <= thresholds.cheap) return "cheap";
    if (price >= thresholds.expensive) return "expensive";
    return "medium";
  };
  var displayPrice = (value, language) => value < 0 && value > -5e-3 ? `<${fixed(0, 2, language)}` : fixed(value, 2, language);
  var CLASS_RANK = { negative: 0, cheap: 1, medium: 2, expensive: 3 };
  var formatTime = (hour, minute, language) => time(hour, minute, language);
  var rollingHourLabel = (hour24, language) => {
    const h = (hour24 % 24 + 24) % 24;
    if (language === "en") {
      const h12 = h % 12 === 0 ? 12 : h % 12;
      return `${h12} ${h < 12 ? "AM" : "PM"}`;
    }
    return String(h === 0 ? 24 : h);
  };
  var buildEntries = (range, language) => {
    const entries = [];
    const datasets = [range.previous?.data, range.current?.data, range.next?.data];
    for (const dataset of datasets) {
      if (!dataset) continue;
      const prices = dataset.multiAreaEntries ?? [];
      for (const price of prices) {
        const deliveryStart = new Date(price.deliveryStart);
        const deliveryEnd = new Date(deliveryStart.getTime() + 15 * 60 * 1e3);
        const start = helsinkiParts(deliveryStart);
        const end = helsinkiParts(deliveryEnd);
        const date = `${start.year}-${pad2(start.month)}-${pad2(start.day)}`;
        const value = convertPrice(price.entryPerArea[DELIVERY_AREA], VAT);
        entries.push({
          deliveryStart,
          deliveryEnd,
          date,
          weekday: weekday(date, language),
          hour: start.hour,
          minute: start.minute,
          time: formatTime(start.hour, start.minute, language),
          endTime: formatTime(end.hour, end.minute, language),
          value,
          display: displayPrice(value, language),
          class: getPriceClass(value, THRESHOLDS)
        });
      }
    }
    entries.sort((a, b) => a.deliveryStart - b.deliveryStart);
    return entries;
  };
  var filterEntries = (entries) => {
    const now = /* @__PURE__ */ new Date();
    return entries.filter((entry) => entry.deliveryEnd > now);
  };
  var buildRows = (entries) => {
    const rows = [];
    let currentDate = null;
    let currentHour = null;
    for (const entry of entries) {
      if (entry.date !== currentDate) {
        currentDate = entry.date;
        rows.push({ type: "day", date: entry.date, weekday: entry.weekday });
      }
      if (!currentHour || currentHour.hour !== entry.hour || currentHour.date !== entry.date) {
        currentHour = {
          type: "hour",
          date: entry.date,
          hour: entry.hour,
          class: null,
          prices: [null, null, null, null]
        };
        rows.push(currentHour);
      }
      const quarter = entry.minute / 15;
      currentHour.prices[quarter] = {
        value: entry.value,
        display: entry.display,
        class: entry.class,
        time: entry.time,
        endTime: entry.endTime
      };
      if (CLASS_RANK[entry.class] > (CLASS_RANK[currentHour.class] ?? -1)) {
        currentHour.class = entry.class;
      }
    }
    return rows;
  };
  var buildSummary = (entries) => {
    const now = /* @__PURE__ */ new Date();
    const current2 = entries.find(
      (entry) => entry.deliveryStart <= now && entry.deliveryEnd > now
    );
    return {
      unit: PRICE_UNIT,
      current: current2 ? { time: current2.time, value: current2.value, display: current2.display, class: current2.class, unit: PRICE_UNIT } : null
    };
  };
  var priceRingsView = (rings, language) => rings.map((ring) => ({
    ...ring,
    display: fixed(ring.value, 0, language)
  }));
  var buildFaceView = (rolling, language, realToday) => {
    const endLabelHour = rolling.window.endHour === 0 ? 24 : rolling.window.endHour;
    const startTime = time(rolling.window.startHour, 0, language);
    const endTime = time(endLabelHour, 0, language);
    const { startDate, endDate } = rolling.window;
    let windowLabel;
    if (startDate === endDate && startDate === realToday) {
      windowLabel = `${startTime}\u2013${endTime}`;
    } else if (startDate === endDate) {
      windowLabel = `${weekday(startDate, language)} ${startTime}\u2013${endTime}`;
    } else {
      windowLabel = `${startTime}\u2013${endTime} (${weekday(endDate, language)})`;
    }
    return {
      rolling: true,
      windowLabel,
      separatorLabel: rollingHourLabel(rolling.window.endHour, language),
      priceRings: priceRingsView(rolling.priceRings, language),
      ...rolling.face
    };
  };
  var computeNextOpts = (window, prevOpts) => {
    const totalHour = (window.endRawHour % 24 + 24) % 24;
    const nextDate = window.endRawHour >= 24 ? prevOpts.tomorrow : prevOpts.today;
    let hour = Math.floor(totalHour);
    let quarter = Math.round(totalHour % 1 * 4);
    if (quarter === 4) {
      quarter = 0;
      hour += 1;
    }
    return { today: nextDate, tomorrow: next(nextDate), nowHour: hour, startQuarterOfHour: quarter };
  };
  var MAX_PAGES = 3;
  var buildPages = (windowEntries, firstOpts, language, realToday) => {
    let opts = firstOpts;
    let rolling = buildRolling(windowEntries, opts);
    const pages = [{ rolling, view: buildFaceView(rolling, language, realToday) }];
    while (pages.length < MAX_PAGES && rolling.window.full) {
      const nextOpts = computeNextOpts(rolling.window, opts);
      const nextRolling = buildRolling(windowEntries, nextOpts);
      if (nextRolling.face.sectors.length === 0) break;
      pages.push({ rolling: nextRolling, view: buildFaceView(nextRolling, language, realToday) });
      opts = nextOpts;
      rolling = nextRolling;
    }
    return pages;
  };
  var processPrices = (range, language) => {
    const today = current();
    const tomorrow = next(today);
    const entries = buildEntries(range, language);
    const visibleEntries = filterEntries(entries);
    const displayEntries = visibleEntries.filter((entry) => entry.date >= today);
    const rows = buildRows(displayEntries);
    const summary = buildSummary(visibleEntries);
    const nowLocalHour = helsinkiParts(/* @__PURE__ */ new Date()).hour;
    const windowEntries = entries.filter((entry) => entry.date === today || entry.date === tomorrow);
    const pages = buildPages(windowEntries, { today, tomorrow, nowHour: nowLocalHour }, language, today);
    const clock = {
      faces: pages.map((p) => p.view),
      viewBox: pages[0].rolling.viewBox,
      center: pages[0].rolling.center,
      faceRadius: pages[0].rolling.faceRadius
    };
    return {
      date: today,
      vat: VAT,
      rows,
      summary,
      clock
    };
  };

  // ../vartit/public/js/shared/trend.js
  var STEADY_CENTS = 0.5;
  var REL_FLOOR_CENTS = 5;
  var PERCENT_STEPS = [10, 25, 50];
  var TILT_DEGREES = [15, 30, 45, 60];
  var BASE_DEGREES = [15, 25, 35, 45];
  var MAX_LEG_DEGREES = 80;
  var FIT_RADIUS = 14.5;
  var HEAD = 7;
  var HEAD_ANGLE = 40;
  var TREND_DISC_RADIUS = CENTER_HIT_RADIUS;
  var baseOf = (from, to) => {
    const leg = legOf(from, to);
    if (leg.direction === "level") return 0;
    const sign = leg.direction === "up" ? 1 : -1;
    return sign * BASE_DEGREES[[15, 30, 45, 60].indexOf(leg.tilt)];
  };
  var legOf = (from, to) => {
    const change = Math.round((to - from) * 100) / 100;
    const size = Math.abs(change);
    if (size < STEADY_CENTS) return { direction: "level", tilt: 0, change };
    const percent = 100 * size / Math.max(Math.abs(from), REL_FLOOR_CENTS);
    return {
      direction: change > 0 ? "up" : "down",
      tilt: TILT_DEGREES[PERCENT_STEPS.filter((step) => percent >= step).length],
      change
    };
  };
  var trendOf = (sectors) => trendFrom(sectors, sectors.findIndex((s) => s.isCurrent));
  var trendFrom = (sectors, i) => {
    if (i < 0) return null;
    const next2 = sectors[i].next ?? sectors.slice(i + 1, i + 5).map((s) => s.value);
    if (next2.length === 0) return null;
    const prices = [sectors[i].value, ...next2];
    return {
      legs: next2.map((price, k) => legOf(prices[k], price)),
      base: baseOf(prices[0], prices[prices.length - 1]),
      average: next2.reduce((a, b) => a + b, 0) / next2.length
    };
  };
  var classOf = (value) => value < 0 ? "negative" : value <= THRESHOLDS.cheap ? "cheap" : value >= THRESHOLDS.expensive ? "expensive" : "medium";
  var round2 = (n) => Math.round(n * 100) / 100;
  var zigzagGeometry = (trend, c) => {
    const legAngles = trend.legs.map((l) => l.direction === "up" ? l.tilt : l.direction === "down" ? -l.tilt : 0);
    const shape = (f2) => {
      const pts2 = [[0, 0]];
      for (const a2 of legAngles) {
        const [x, y] = pts2[pts2.length - 1];
        const r = a2 * f2 * Math.PI / 180;
        pts2.push([x + Math.cos(r), y + Math.sin(r)]);
      }
      const [ex, ey] = pts2[pts2.length - 1];
      return { pts: pts2, turn: trend.base - Math.atan2(ey, ex) * 180 / Math.PI };
    };
    const fits = (f2) => {
      const { turn: turn2 } = shape(f2);
      return legAngles.every((a2) => Math.abs(a2 * f2 + turn2) <= MAX_LEG_DEGREES);
    };
    let f = 1;
    if (!fits(1)) {
      let lo = 0;
      let hi = 1;
      for (let k2 = 0; k2 < 24; k2++) {
        const mid = (lo + hi) / 2;
        if (fits(mid)) lo = mid;
        else hi = mid;
      }
      f = lo;
    }
    const { pts, turn } = shape(f);
    const t = turn * Math.PI / 180;
    const rot = pts.map(([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]);
    const xs = rot.map((p) => p[0]);
    const ys = rot.map((p) => p[1]);
    const mx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const my = (Math.max(...ys) + Math.min(...ys)) / 2;
    const k = FIT_RADIUS / Math.max(...rot.map(([x, y]) => Math.hypot(x - mx, y - my)));
    const svg = rot.map(([x, y]) => [round2(c + (x - mx) * k), round2(c - (y - my) * k)]);
    const [a, b] = [svg[0], svg[svg.length - 1]];
    return { points: svg, horizon: { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, deg: trend.base } };
  };
  var zigzagPath = (points) => {
    let d = "M" + points.map(([x, y]) => `${x} ${y}`).join("L");
    const [a, b] = points.slice(-2);
    const back = Math.atan2(a[1] - b[1], a[0] - b[0]);
    for (const side of [1, -1]) {
      const t = back + side * HEAD_ANGLE * Math.PI / 180;
      d += `M${b[0]} ${b[1]}L${round2(b[0] + HEAD * Math.cos(t))} ${round2(b[1] + HEAD * Math.sin(t))}`;
    }
    return d;
  };
  var horizonSvg = ({ x, y, deg }) => {
    const r = deg * Math.PI / 180;
    const dx = Math.cos(r) * 30, dy = -Math.sin(r) * 30;
    const nx = Math.sin(r) * 40, ny = Math.cos(r) * 40;
    const p = [x - dx, y - dy], q = [x + dx, y + dy];
    const poly = (s) => [p, q, [q[0] + s * nx, q[1] + s * ny], [p[0] + s * nx, p[1] + s * ny]].map(([u, v]) => `${round2(u)},${round2(v)}`).join(" ");
    return `<polygon class="clock-trend-sky" clip-path="url(#clock-trend-clip)" points="${poly(-1)}"></polygon><polygon class="clock-trend-ground" clip-path="url(#clock-trend-clip)" points="${poly(1)}"></polygon>`;
  };
  var trendSvg = (trend, center) => {
    if (!trend) return "";
    const { points, horizon } = zigzagGeometry(trend, center);
    return `<g class="clock-trend" data-legs="${trend.legs.map((l) => l.direction).join(" ")}" data-base="${trend.base}"><defs><clipPath id="clock-trend-clip"><circle cx="${center}" cy="${center}" r="${TREND_DISC_RADIUS - 0.75}"></circle></clipPath></defs><circle class="clock-trend-disc clock-${classOf(trend.average)}" cx="${center}" cy="${center}" r="${TREND_DISC_RADIUS}"></circle>` + horizonSvg(horizon) + `<path class="clock-trend-glyph" d="${zigzagPath(points)}"></path></g>`;
  };

  // ../vartit/public/js/render/clock.js
  var renderClockMarks = (face) => {
    const ticks = face.ticks.map(
      (tick) => `<path class="clock-tick ${tick.isDay ? "clock-tick-day" : "clock-tick-night"}" d="${tick.d}"></path>`
    ).join("");
    const numbers = face.numbers.map((number) => {
      if (number.icon === "sun") {
        return `
                <g class="clock-daymark clock-daymark-sun" transform="translate(${number.x} ${number.y})">
                    <circle r="3.6"></circle>
                    <path class="clock-daymark-rays" d="M5.8 0L8.8 0M4.1 4.1L6.2 6.2M0 5.8L0 8.8M-4.1 4.1L-6.2 6.2M-5.8 0L-8.8 0M-4.1 -4.1L-6.2 -6.2M0 -5.8L0 -8.8M4.1 -4.1L6.2 -6.2"></path>
                </g>`;
      }
      if (number.icon === "moon") {
        const inner = number.moon.full ? `<circle r="6"></circle>` : number.moon.newMoon ? `<circle class="clock-daymark-moondisc" r="6"></circle>` : `<circle class="clock-daymark-moondisc" r="6"></circle><path d="${number.moon.d}"></path>`;
        return `
                <g class="clock-daymark clock-daymark-moon" transform="translate(${number.x} ${number.y}) rotate(${number.moon.tilt})">
                    ${inner}
                </g>`;
      }
      const dn = number.isDay ? "day" : "night";
      return `<text class="clock-number clock-number-${dn}" x="${number.x}" y="${number.y}" dy=".35em">${number.text}</text>`;
    }).join("");
    return ticks + numbers;
  };
  var renderPriceLegend = (t, language) => {
    const cheap = plain(THRESHOLDS.cheap, language);
    const expensive = plain(THRESHOLDS.expensive, language);
    const rows = [
      { cls: "negative", label: t.clock.info.legend.negative, range: `&lt; 0 ${PRICE_UNIT}` },
      { cls: "cheap", label: t.clock.info.legend.cheap, range: `0\u2013${cheap} ${PRICE_UNIT}` },
      { cls: "medium", label: t.clock.info.legend.medium, range: `${cheap}\u2013${expensive} ${PRICE_UNIT}` },
      { cls: "expensive", label: t.clock.info.legend.expensive, range: `\u2265 ${expensive} ${PRICE_UNIT}` }
    ];
    return `
        <ul class="clock-info-legend">
            ${rows.map((row) => `
                <li class="clock-info-legend-row">
                    <span class="clock-info-swatch clock-info-swatch-${row.cls}"></span>
                    <span class="clock-info-legend-label">${row.label}</span>
                    <span class="clock-info-legend-range">${row.range}</span>
                </li>`).join("")}
        </ul>`;
  };
  var PAGE_LABEL_KEYS = ["now", "next", "rest"];
  var renderPageTabs = (faces, pageIndex, t) => {
    if (faces.length < 2) return "";
    const tabs = faces.map((_, i) => `
        <button
            type="button"
            class="clock-page-tab${i === pageIndex ? " is-active" : ""}"
            data-page="${i}"
            aria-pressed="${i === pageIndex}">${t.clock.pages[PAGE_LABEL_KEYS[i]]}</button>`).join("");
    return `<div class="clock-page-tabs">${tabs}</div>`;
  };
  var renderClock = (prices, t, language, pageIndex = 0) => {
    const faces = prices.clock.faces;
    const face = faces[pageIndex] ?? faces[0];
    const bands = face.bands.map(
      (band) => `<path class="clock-band-night" fill-opacity="${band.fillOpacity}" d="${band.d}"></path>`
    ).join("");
    const gap = (face.gap || []).map(
      (g) => `<path class="clock-gap" d="${g.d}"></path>`
    ).join("");
    const stars = face.stars.map(
      (star) => `<circle class="clock-star" cx="${star.x}" cy="${star.y}" r="1.6"></circle>`
    ).join("");
    const priceRingCircles = face.priceRings.map(
      (ring) => ring.major && ring.ring !== void 0 ? `<path class="clock-price-ring clock-price-ring-major" d="${ring.ring}"></path>` + (ring.wedge ? `<path class="clock-ring-wedge" d="${ring.wedge}"></path>` : "") : `<circle class="clock-price-ring${ring.major ? " clock-price-ring-major" : " clock-price-ring-minor"}" cx="${prices.clock.center}" cy="${prices.clock.center}" r="${ring.radius}"></circle>`
    ).join("");
    const sectors = face.sectors.map((sector) => {
      const path = `<path class="clock-sector clock-${sector.class}" d="${sector.d}">${sector.title ? `<title>${escapeText(sector.title)}</title>` : ""}</path>`;
      if (!sector.isExtreme) return path;
      return `<g class="clock-sector-extreme">${path}</g>`;
    }).join("");
    const sectorLabels = face.sectors.filter((sector) => sector.label).map(
      (sector) => `<text class="clock-sector-label" x="${sector.label.point.x}" y="${sector.label.point.y}" transform="rotate(${sector.label.rotation} ${sector.label.point.x} ${sector.label.point.y})" dy=".35em">${escapeText(sector.label.text)}</text>`
    ).join("");
    const ringGaps = face.ringGaps ? `<path class="clock-ring-gap" d="${face.ringGaps.d}"></path>` : "";
    const ringShade = face.ringShade ? `<path class="clock-ring-shade" d="${face.ringShade.d}"></path>` : "";
    const hourMarks = face.hourMarks ? `<path class="clock-hour-mark-halo" d="${face.hourMarks.d}"></path><path class="clock-hour-mark" d="${face.hourMarks.d}"></path>` : "";
    const separator = face.separator ? `<path class="clock-seam" d="${face.separator.d}"></path>` + (face.separatorLabel ? `<text class="clock-seam-label" x="${face.separator.label.x}" y="${face.separator.label.y}" dy=".35em">${face.separatorLabel}</text>` : "") : "";
    const priceRingLabels = face.priceRings.map(
      (ring) => `<text class="clock-price-ring-label" x="${ring.label.x}" y="${ring.label.y}" dy=".35em">${ring.display}</text>`
    ).join("");
    const centerTrend = `<g class="clock-trend-slot">${trendSvg(trendOf(face.sectors), prices.clock.center)}</g>`;
    const centerHit = `<circle class="clock-center-hit" cx="${prices.clock.center}" cy="${prices.clock.center}" r="${CENTER_HIT_RADIUS}"><title>${t.clock.backToNow}</title></circle>`;
    const arrow = face.current ? `<polygon class="clock-arrow" points="${face.current}"><title>${t.clock.current}</title></polygon>` : "";
    const hasArrowSpot = face.current && (face.currentBearing || face.currentBearing === 0);
    const arrowSpot = hasArrowSpot ? arrowHitPoint(face.currentBearing) : null;
    const arrowPing = arrowSpot ? `<circle class="clock-arrow-ping" cx="${arrowSpot.x}" cy="${arrowSpot.y}" r="10"></circle>` : "";
    const arrowHit = arrowSpot ? `<circle class="clock-arrow-hit" cx="${arrowSpot.x}" cy="${arrowSpot.y}" r="${ARROW_HIT_RADIUS}"></circle>` : "";
    const gapDefs = face.gap ? `<defs>
            <pattern id="clock-gap-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="6" height="6" class="clock-gap-hatch-bg"></rect>
                <line x1="0" y1="0" x2="0" y2="6" class="clock-gap-hatch-line"></line>
            </pattern>
        </defs>` : "";
    const infoItems = t.clock.info.items.map((item) => `<li>${item}</li>`).join("");
    return `
        <section class="clock-section">
            <div class="clock-faces">
                <div class="clock-face clock-face-rolling">
                    ${renderPageTabs(faces, pageIndex, t)}
                    <h3 class="clock-face-title">${face.windowLabel}</h3>
                    <button
                        type="button"
                        class="clock-info-btn"
                        aria-label="${t.clock.info.button}"
                        aria-expanded="false">i</button>
                    <div class="clock-info-panel" role="dialog" aria-label="${t.clock.info.title}" hidden>
                        <button type="button" class="clock-info-close" aria-label="${t.clock.info.close}">&times;</button>
                        <h4 class="clock-info-title">${t.clock.info.title}</h4>
                        <ul class="clock-info-list">${infoItems}</ul>
                        ${renderPriceLegend(t, language)}
                    </div>
                    <svg
                        class="clock-svg"
                        viewBox="0 0 ${prices.clock.viewBox} ${prices.clock.viewBox}"
                        role="img"
                        aria-label="${t.clock.title} ${face.windowLabel}">
                        ${gapDefs}
                        <circle class="clock-face-bg" cx="${prices.clock.center}" cy="${prices.clock.center}" r="${prices.clock.faceRadius}"></circle>
                        ${bands}
                        ${gap}
                        ${stars}
                        ${priceRingCircles}
                        ${renderClockMarks(face)}
                        ${sectors}
                        ${ringGaps}
                        ${ringShade}
                        ${hourMarks}
                        ${sectorLabels}
                        ${separator}
                        ${priceRingLabels}
                        ${centerTrend}
                        ${centerHit}
                        ${arrowPing}
                        ${arrow}
                        ${arrowHit}
                    </svg>
                </div>
            </div>
        </section>`;
  };

  // ../vartit/public/js/locales/fi.js
  var fi_default = {
    app: {
      title: "S\xE4hk\xF6n varttihinnat"
    },
    date: {
      label: "PVM",
      today: "T\xE4n\xE4\xE4n",
      tomorrow: "Huomenna",
      available: "Saatavilla olevat p\xE4iv\xE4t",
      nextAvailable: "Seuraavan p\xE4iv\xE4n hinnat julkaistaan aikaisintaan"
    },
    settings: {
      vat: "ALV",
      cheap: "Halpa",
      expensive: "Kallis",
      cheapPeriod: "Halpa jakso",
      expensivePeriod: "Kallis jakso",
      language: "Kieli",
      apply: "K\xE4yt\xE4",
      reset: "Oletusarvot",
      quarter: "15 min",
      priceUnit: "snt/kWh",
      vatUnit: "%",
      show: "Asetukset",
      hide: "Piilota asetukset",
      futureOnly: "Vain tulevat",
      futureOnlyHelp: "Piilota menneet hinnat ja n\xE4yt\xE4 vain nykyinen sek\xE4 tulevat vartit.",
      display: "N\xE4ytt\xF6",
      view: "N\xE4kym\xE4",
      clockStyle: "Kellon tyyli",
      clockStyleFaces: "Kaksi kelloa (AP / IP)",
      clockStyleRolling: "Liukuva 12 tuntia",
      clockStyleHelp: "Liukuva: yksi kello, joka n\xE4ytt\xE4\xE4 aina nykyiset ja seuraavat tunnit ja keskittyy uudelleen 6 tunnin v\xE4lein.",
      pricing: "Hinnoittelu",
      market: "Markkina",
      moreInfo: "Lis\xE4tietoja",
      vatIncluded: "Hinnat sis\xE4lt\xE4v\xE4t arvonlis\xE4veron",
      vatExcluded: "Arvonlis\xE4vero ei sis\xE4lly hintoihin.",
      currencyHelp: "Hinnat n\xE4ytet\xE4\xE4n yksik\xF6ss\xE4",
      priceInfo: "Hintatiedot",
      marketInfo: "Markkinatiedot",
      unit: "Yksikk\xF6"
    },
    market: {
      // Plain sentences, not bare codes/labels (EUR, FI, "Europe/Helsinki")
      // — those meant nothing to a regular visitor, only to someone
      // already familiar with the technical shorthand.
      currencySentence: "Hinnat n\xE4ytet\xE4\xE4n euroina, senttein\xE4 kilowattitunnilta (c/kWh).",
      areaSentence: "Hinta perustuu Suomen s\xE4hk\xF6n p\xF6rssihintaan Nord Poolissa.",
      timezoneSentence: "Kaikki kellonajat ovat Suomen aikaa.",
      android: { sentence: "Hintakello on saatavilla my\xF6s Androidin aloitusn\xE4yt\xF6n widgettin\xE4:", link: "lataa ja asennusohjeet" },
      iphone: { sentence: "iPhonella hintakellon saa kotivalikon widgetiksi ilmaisella Scriptable-sovelluksella:", link: "asennusohjeet" },
      apiLastUsed: { prefix: "Nord Pool -rajapintaa k\xE4ytetty viimeksi", at: "klo" }
    },
    periods: {
      cheap: "Halvat jaksot",
      expensive: "Kalliit jaksot",
      none: "Ei jaksoja",
      hours: "h",
      continued: "jatkuu",
      active: "menossa"
    },
    summary: {
      now: "Nyt",
      next: "Seuraava",
      periods: "Jaksot",
      cheap: "Halpa",
      expensive: "Kallis",
      remaining: "j\xE4ljell\xE4"
    },
    table: {
      today: "T\xE4n\xE4\xE4n"
    },
    clock: {
      title: "Hintakello",
      am: "AP",
      pm: "IP",
      current: "Nykyinen vartti",
      info: {
        button: "Tietoja kellosta",
        close: "Sulje",
        title: "Miten kelloa luetaan",
        items: [
          "Palkin pituus ja v\xE4ri kertovat hinnasta: mit\xE4 pidempi ja punaisempi palkki, sit\xE4 kalliimpi nelj\xE4nnestunti.",
          "Tummempi kellotausta on y\xF6; aurinko ja kuu merkitsev\xE4t suunnilleen auringonnousun ja -laskun ajankohdan.",
          "Viivoitettu kohta kellossa tarkoittaa, ettei hintaa ole viel\xE4 julkaistu.",
          "Kellon keskell\xE4 Nyt-n\xE4kym\xE4ss\xE4 on seuraavan tunnin hintapolku siksak-nuolena: jokainen osa on yksi vartti, joka nousee tai laskee edelliseen verrattuna \u2013 sit\xE4 jyrkemmin, mit\xE4 suurempi muutos on suhteessa hintaan. Vaakasuora osa tarkoittaa suunnilleen samaa hintaa. Koko siksak ja pallon vaalea ja tumma puolisko kallistuvat sen mukaan, mihin hinta on tunnin lopussa menossa \u2013 kuin lentokoneen keinohorisontti. Pallon v\xE4ri on seuraavan tunnin keskihinnan v\xE4ri. Napauttamalla keskikohtaa p\xE4\xE4set aina takaisin Nyt-n\xE4kym\xE4\xE4n.",
          "Ved\xE4 nuolta kellotaulun ymp\xE4ri n\xE4hd\xE4ksesi mink\xE4 tahansa nelj\xE4nnestunnin hinnan mill\xE4 tahansa n\xE4kym\xE4ll\xE4 \u2013 keskell\xE4 oleva nuoli n\xE4ytt\xE4\xE4 silloin hintasuunnan siit\xE4 hetkest\xE4 eteenp\xE4in. Vapauta sormi tai hiiri palataksesi n\xE4kym\xE4n omaan oletuskohtaan.",
          "Vilkkuva palkki, jonka p\xE4\xE4ll\xE4 lukee hinta, tarkoittaa todella kallista hetke\xE4 (yli 30 snt/kWh) \u2013 asteikkoa ei venytet\xE4 sit\xE4 varten, joten hinta n\xE4ytet\xE4\xE4n numerona.",
          "Jos pitk\xE4t palkit peitt\xE4v\xE4t tuntinumerot, kunkin peittyneen tunnin paikalla on valkoinen viiva \u2013 kuin kellossa ilman numeroita.",
          "Keh\xE4n sis\xE4ll\xE4 olevat renkaat ovat hinta-asteikko: yhten\xE4iset renkaat 10 ja 20 snt/kWh (ne n\xE4kyv\xE4t my\xF6s palkkien poikki), katkoviivat 0, 5 ja 15.",
          "Kellon yl\xE4puolella olevat painikkeet (Nyt / Seuraava / Loput) n\xE4ytt\xE4v\xE4t kauemmas tulevaisuuteen heti, kun sellaista tietoa on saatavilla."
        ],
        legend: {
          negative: "Negatiivinen",
          cheap: "Halpa",
          medium: "Keskihintainen",
          expensive: "Kallis"
        }
      },
      pages: {
        now: "Nyt",
        next: "Seuraava",
        rest: "Loput"
      },
      backToNow: "Takaisin nykyhetkeen"
    },
    feedback: {
      link: "Anna palautetta",
      messageLabel: "Viesti",
      emailLabel: "S\xE4hk\xF6posti (valinnainen, jos haluat vastauksen)",
      submit: "L\xE4het\xE4",
      sending: "L\xE4hetet\xE4\xE4n\u2026",
      sent: "Kiitos! Palaute l\xE4hetetty.",
      error: "L\xE4hetys ep\xE4onnistui \u2013 yrit\xE4 my\xF6hemmin uudelleen."
    }
  };

  // ../vartit/public/js/locales/en.js
  var en_default = {
    app: {
      title: "Spot Price Viewer"
    },
    date: {
      label: "Date",
      today: "Today",
      tomorrow: "Tomorrow",
      available: "Available dates",
      nextAvailable: "Next day prices available after"
    },
    settings: {
      vat: "VAT",
      cheap: "Cheap",
      expensive: "Expensive",
      cheapPeriod: "Cheap period",
      expensivePeriod: "Expensive period",
      language: "Language",
      apply: "Apply",
      reset: "Reset",
      quarter: "15 min",
      priceUnit: "c/kWh",
      vatUnit: "%",
      show: "Settings",
      hide: "Hide settings",
      futureOnly: "Future only",
      futureOnlyHelp: "Hide past prices and show only the current and upcoming quarter-hours.",
      display: "Display",
      view: "View",
      clockStyle: "Clock style",
      clockStyleFaces: "Two faces (AM / PM)",
      clockStyleRolling: "Rolling 12 hours",
      clockStyleHelp: "Rolling: one dial that always shows the current and next few hours, re-centred every 6 hours.",
      pricing: "Pricing",
      market: "Market",
      moreInfo: "More info",
      vatIncluded: "Prices include value added tax",
      vatExcluded: "Prices exclude value added tax.",
      currencyHelp: "Prices are displayed in",
      priceInfo: "Price information",
      marketInfo: "Market information",
      unit: "Unit"
    },
    market: {
      // Plain sentences, not bare codes/labels (EUR, FI, "Europe/Helsinki")
      // — those meant nothing to a regular visitor, only to someone
      // already familiar with the technical shorthand.
      currencySentence: "Prices are shown in euros, in cents per kilowatt-hour (c/kWh).",
      areaSentence: "Prices are Finland's electricity exchange price from Nord Pool.",
      timezoneSentence: "All times are shown in Finnish time.",
      android: { sentence: "The price clock is also available as an Android home-screen widget:", link: "download and install guide" },
      iphone: { sentence: "On iPhone, the price clock works as a home-screen widget with the free Scriptable app:", link: "install guide" },
      apiLastUsed: { prefix: "Nord Pool API last used", at: "at" }
    },
    periods: {
      cheap: "Cheap periods",
      expensive: "Expensive periods",
      none: "None",
      hours: "h",
      continued: "continued",
      active: "active"
    },
    summary: {
      now: "Now",
      next: "Next",
      periods: "Periods",
      cheap: "Cheap",
      expensive: "Expensive",
      remaining: "remaining"
    },
    table: {
      today: "Today"
    },
    clock: {
      title: "Price clock",
      am: "AM",
      pm: "PM",
      current: "Current quarter-hour",
      info: {
        button: "About this clock",
        close: "Close",
        title: "How to read the clock",
        items: [
          "A bar's length and color show the price: the longer and redder it is, the more expensive that quarter-hour.",
          "The darker band is night-time; the sun and moon mark roughly when sunrise and sunset fall.",
          "A hatched area means that price has not been published yet.",
          "The zigzag arrow in the center of the Now view is the coming hour's price path: each leg is one quarter-hour, rising or falling against the one before \u2014 steeper the bigger the change relative to the price. A level leg means about the same price. The whole zigzag, and the disc's lighter and darker halves, tilt with where the price ends up at the end of the hour \u2014 like an aircraft's artificial horizon. The disc has the next hour's average price color. Tap the center any time to jump straight back to the Now view.",
          "Drag the arrow around the dial to preview any quarter-hour's price on any view \u2014 the arrow in the center then shows the price trend from that moment on. Release to snap back to that view's own default spot.",
          "A blinking bar with its price written on it means a genuinely extreme price (over 30 c/kWh) \u2014 the scale never stretches to fit it, so the number is shown instead.",
          "When long bars cover the hour numbers, a white mark stands in for each covered hour \u2014 like a watch without numbers.",
          "The rings inside the dial are the price scale: solid rings at 10 and 20 c/kWh (also shown across the bars), dotted ones at 0, 5 and 15.",
          "The Now / Next / Later buttons above the clock look further into the future as soon as that data is available."
        ],
        legend: {
          negative: "Negative",
          cheap: "Cheap",
          medium: "Medium",
          expensive: "Expensive"
        }
      },
      pages: {
        now: "Now",
        next: "Next",
        rest: "Later"
      },
      backToNow: "Back to now"
    },
    feedback: {
      link: "Send feedback",
      messageLabel: "Message",
      emailLabel: "Email (optional, if you\u2019d like a reply)",
      submit: "Send",
      sending: "Sending\u2026",
      sent: "Thanks! Feedback sent.",
      error: "Couldn\u2019t send that \u2014 try again later."
    }
  };

  // ../vartit/public/js/locales/sv.js
  var sv_default = {
    app: {
      title: "Elpriser per kvart"
    },
    date: {
      label: "Datum",
      today: "Idag",
      tomorrow: "Imorgon",
      available: "Tillg\xE4ngliga datum",
      nextAvailable: "N\xE4sta dags priser publiceras tidigast"
    },
    settings: {
      vat: "Moms",
      cheap: "Billigt",
      expensive: "Dyrt",
      cheapPeriod: "Billig period",
      expensivePeriod: "Dyr period",
      language: "Spr\xE5k",
      apply: "Till\xE4mpa",
      reset: "\xC5terst\xE4ll",
      quarter: "15 min",
      priceUnit: "cent/kWh",
      vatUnit: "%",
      show: "Inst\xE4llningar",
      hide: "D\xF6lj inst\xE4llningar",
      futureOnly: "Endast kommande",
      futureOnlyHelp: "D\xF6lj tidigare priser och visa endast nuvarande och kommande kvartar.",
      display: "Visning",
      view: "Vy",
      clockStyle: "Klockstil",
      clockStyleFaces: "Tv\xE5 urtavlor (FM / EM)",
      clockStyleRolling: "Rullande 12 timmar",
      clockStyleHelp: "Rullande: en urtavla som alltid visar de nuvarande och kommande timmarna, omcentrerad var 6:e timme.",
      pricing: "Priss\xE4ttning",
      market: "Marknad",
      moreInfo: "Mer information",
      vatIncluded: "Priserna inkluderar moms",
      vatExcluded: "Priserna exkluderar moms.",
      currencyHelp: "Priserna visas i",
      priceInfo: "Prisinformation",
      marketInfo: "Marknadsinformation",
      unit: "Enhet"
    },
    market: {
      // Plain sentences, not bare codes/labels (EUR, FI, "Europe/Helsinki")
      // — those meant nothing to a regular visitor, only to someone
      // already familiar with the technical shorthand.
      currencySentence: "Priserna visas i euro, i cent per kilowattimme (c/kWh).",
      areaSentence: "Priset baseras p\xE5 Finlands elb\xF6rspris fr\xE5n Nord Pool.",
      timezoneSentence: "Alla tider visas i finsk tid.",
      android: { sentence: "Prisklockan finns ocks\xE5 som en widget f\xF6r Androids hemsk\xE4rm:", link: "nedladdning och installationsanvisningar" },
      iphone: { sentence: "P\xE5 iPhone fungerar prisklockan som en widget p\xE5 hemsk\xE4rmen med den kostnadsfria appen Scriptable:", link: "installationsanvisningar" },
      apiLastUsed: { prefix: "Nord Pool-API senast anv\xE4nt", at: "kl." }
    },
    periods: {
      cheap: "Billiga perioder",
      expensive: "Dyra perioder",
      none: "Inga perioder",
      hours: "h",
      continued: "forts\xE4tter",
      active: "p\xE5g\xE5r"
    },
    summary: {
      now: "Nu",
      next: "N\xE4sta",
      periods: "Perioder",
      cheap: "Billigt",
      expensive: "Dyrt",
      remaining: "kvar"
    },
    table: {
      today: "Idag"
    },
    clock: {
      title: "Prisklocka",
      am: "FM",
      pm: "EM",
      current: "Nuvarande kvart",
      info: {
        button: "Om klockan",
        close: "St\xE4ng",
        title: "S\xE5 h\xE4r l\xE4ser du klockan",
        items: [
          "Stapelns l\xE4ngd och f\xE4rg visar priset: ju l\xE4ngre och r\xF6dare stapel, desto dyrare \xE4r den kvarten.",
          "Det m\xF6rkare bandet \xE4r natt; solen och m\xE5nen markerar ungef\xE4r n\xE4r solen g\xE5r upp och ner.",
          "Ett randigt omr\xE5de betyder att priset \xE4nnu inte har publicerats.",
          "Sicksackpilen i mitten p\xE5 Nu-vyn \xE4r n\xE4sta timmes prisv\xE4g: varje del \xE4r en kvart som stiger eller sjunker j\xE4mf\xF6rt med den f\xF6reg\xE5ende \u2013 brantare ju st\xF6rre f\xF6r\xE4ndringen \xE4r i f\xF6rh\xE5llande till priset. En v\xE5gr\xE4t del betyder ungef\xE4r samma pris. Hela sicksacken och skivans ljusare och m\xF6rkare halvor lutar efter vart priset \xE4r p\xE5 v\xE4g vid timmens slut \u2013 som ett flygplans konstgjorda horisont. Skivans f\xE4rg \xE4r n\xE4sta timmes medelprisf\xE4rg. Tryck p\xE5 mitten n\xE4r som helst f\xF6r att hoppa direkt tillbaka till Nu-vyn.",
          "Dra pilen runt urtavlan f\xF6r att se priset f\xF6r valfri kvart i vilken vy som helst \u2013 pilen i mitten visar d\xE5 pristrenden fr\xE5n den stunden. Sl\xE4pp f\xF6r att \xE5terg\xE5 till vyns eget standardl\xE4ge.",
          "En blinkande stapel med priset skrivet p\xE5 den betyder ett verkligt extremt pris (\xF6ver 30 cent/kWh) \u2013 skalan str\xE4cks aldrig ut f\xF6r det, s\xE5 priset visas som siffror ist\xE4llet.",
          "N\xE4r l\xE5nga staplar t\xE4cker timsiffrorna markeras varje t\xE4ckt timme med ett vitt streck \u2013 som en klocka utan siffror.",
          "Ringarna i urtavlan \xE4r prisskalan: heldragna ringar vid 10 och 20 cent/kWh (syns \xE4ven tv\xE4rs \xF6ver staplarna), prickade vid 0, 5 och 15.",
          "Knapparna Nu / N\xE4sta / Senare ovanf\xF6r klockan visar l\xE4ngre in i framtiden s\xE5 snart den informationen finns."
        ],
        legend: {
          negative: "Negativt",
          cheap: "Billigt",
          medium: "Medel",
          expensive: "Dyrt"
        }
      },
      pages: {
        now: "Nu",
        next: "N\xE4sta",
        rest: "Senare"
      },
      backToNow: "Tillbaka till nu"
    },
    feedback: {
      link: "Skicka feedback",
      messageLabel: "Meddelande",
      emailLabel: "E-post (valfritt, om du vill ha svar)",
      submit: "Skicka",
      sending: "Skickar\u2026",
      sent: "Tack! Feedback skickad.",
      error: "Det gick inte att skicka \u2013 f\xF6rs\xF6k igen senare."
    }
  };

  // ../vartit/public/js/locales/et.js
  var et_default = {
    app: {
      title: "Elektri b\xF6rsihind"
    },
    date: {
      label: "Kuup\xE4ev",
      today: "T\xE4na",
      tomorrow: "Homme",
      available: "Saadaval kuup\xE4evad",
      nextAvailable: "J\xE4rgmise p\xE4eva hinnad avaldatakse hiljemalt"
    },
    settings: {
      vat: "K\xE4ibemaks",
      cheap: "Odav",
      expensive: "Kallis",
      cheapPeriod: "Odav periood",
      expensivePeriod: "Kallis periood",
      language: "Keel",
      apply: "Rakenda",
      reset: "L\xE4htesta",
      quarter: "15 min",
      priceUnit: "senti/kWh",
      vatUnit: "%",
      show: "Seaded",
      hide: "Peida seaded",
      futureOnly: "Ainult tulevased",
      futureOnlyHelp: "Peida m\xF6\xF6dunud hinnad ja n\xE4ita ainult praegust ning tulevasi veerandtunde.",
      display: "Kuva",
      view: "Vaade",
      clockStyle: "Kella stiil",
      clockStyleFaces: "Kaks kellan\xE4gu (EL / PL)",
      clockStyleRolling: "Liikuv 12 tundi",
      clockStyleHelp: "Liikuv: \xFCks kell, mis n\xE4itab alati praegust ja j\xE4rgmisi tunde.",
      pricing: "Hinnakujundus",
      market: "Turg",
      moreInfo: "Rohkem infot",
      vatIncluded: "Hinnad sisaldavad k\xE4ibemaksu",
      vatExcluded: "Hinnad ei sisalda k\xE4ibemaksu.",
      currencyHelp: "Hinnad kuvatakse",
      priceInfo: "Hinnainfo",
      marketInfo: "Turuinfo",
      unit: "\xDChik"
    },
    market: {
      // Plain sentences, not bare codes/labels (EUR, FI, "Europe/Helsinki")
      // — those meant nothing to a regular visitor, only to someone
      // already familiar with the technical shorthand.
      currencySentence: "Hinnad kuvatakse eurodes, sentides kilovatt-tunni kohta (c/kWh).",
      areaSentence: "Hind p\xF5hineb Soome elektrib\xF6rsi hinnal Nord Poolist.",
      timezoneSentence: "K\xF5ik kellaajad on Soome aja j\xE4rgi.",
      android: { sentence: "Hinnakell on saadaval ka Androidi avaekraani vidinana:", link: "allalaadimine ja paigaldusjuhend" },
      iphone: { sentence: "iPhone\u2019is t\xF6\xF6tab hinnakell avaekraani vidinana tasuta Scriptable\u2019i rakendusega:", link: "paigaldusjuhend" },
      apiLastUsed: { prefix: "Nord Pool API-d viimati kasutatud", at: "kell" }
    },
    periods: {
      cheap: "Odavad perioodid",
      expensive: "Kallid perioodid",
      none: "Perioode pole",
      hours: "h",
      continued: "j\xE4tkub",
      active: "k\xE4ib"
    },
    summary: {
      now: "Praegu",
      next: "J\xE4rgmine",
      periods: "Perioodid",
      cheap: "Odav",
      expensive: "Kallis",
      remaining: "j\xE4\xE4nud"
    },
    table: {
      today: "T\xE4na"
    },
    clock: {
      title: "Hinnakell",
      am: "EL",
      pm: "PL",
      current: "Praegune veerand",
      info: {
        button: "Kella kohta",
        close: "Sulge",
        title: "Kuidas kella lugeda",
        items: [
          "Tulba pikkus ja v\xE4rv n\xE4itavad hinda: mida pikem ja punasem tulp, seda kallim on see veerandtund.",
          "Tumedam ala t\xE4histab \xF6\xF6d; p\xE4ike ja kuu n\xE4itavad ligikaudset p\xE4ikeset\xF5usu ja -loojangu aega.",
          "Viirutatud ala kellal t\xE4hendab, et hinda pole veel avaldatud.",
          "Siksaknool kella keskel N\xFC\xFCd-vaates on j\xE4rgmise tunni hinnatee: iga osa on \xFCks veerandtund, mis t\xF5useb v\xF5i langeb eelmisega v\xF5rreldes \u2013 seda j\xE4rsemalt, mida suurem on muutus hinna suhtes. Horisontaalne osa t\xE4hendab umbes sama hinda. Kogu siksak ning ketta heledam ja tumedam pool kalduvad selle j\xE4rgi, kuhu hind tunni l\xF5puks liigub \u2013 nagu lennuki tehishorisont. Ketta v\xE4rv on j\xE4rgmise tunni keskmise hinna v\xE4rv. Puuduta keskosa igal ajal, et h\xFCpata otse tagasi N\xFC\xFCd-vaatesse.",
          "Lohista noolt \xFCmber numbrilaua, et n\xE4ha suvalise veerandtunni hinda mis tahes vaates \u2013 keskel olev nool n\xE4itab siis hinnasuunda sellest hetkest edasi. Vabasta, et naasta selle vaate enda vaikeasendisse.",
          "Vilkuv tulp, millele on kirjutatud hind, t\xE4hendab t\xF5eliselt k\xF5rget hinda (\xFCle 30 sendi/kWh) \u2013 skaalat ei venitata selle jaoks, seega n\xE4idatakse hind numbrina.",
          "Kui pikad tulbad katavad tunninumbrid, t\xE4histab iga kaetud tundi valge kriips \u2013 nagu numbriteta kell.",
          "Numbrilaua sees olevad ringid on hinnaskaala: pidevad ringid 10 ja 20 sendi/kWh juures (n\xE4ha ka \xFCle tulpade), punktiirjooned 0, 5 ja 15 juures.",
          "Kella kohal olevad nupud (N\xFC\xFCd / J\xE4rgmine / Hiljem) n\xE4itavad kaugemale tulevikku niipea, kui see teave on saadaval."
        ],
        legend: {
          negative: "Negatiivne",
          cheap: "Odav",
          medium: "Keskmine",
          expensive: "Kallis"
        }
      },
      pages: {
        now: "N\xFC\xFCd",
        next: "J\xE4rgmine",
        rest: "Hiljem"
      },
      backToNow: "Tagasi praegusesse hetke"
    },
    feedback: {
      link: "Anna tagasisidet",
      messageLabel: "S\xF5num",
      emailLabel: "E-post (valikuline, kui soovid vastust)",
      submit: "Saada",
      sending: "Saadan\u2026",
      sent: "Ait\xE4h! Tagasiside saadetud.",
      error: "Saatmine eba\xF5nnestus \u2013 proovi hiljem uuesti."
    }
  };

  // ../vartit/public/js/locales/index.js
  var SUPPORTED_LANGUAGES = ["fi", "en", "sv", "et"];
  var languages = { fi: fi_default, en: en_default, sv: sv_default, et: et_default };
  var DEFAULT_LANGUAGE = "fi";
  var get = (language) => {
    return languages[language] ?? languages[DEFAULT_LANGUAGE];
  };

  // src/entry.js
  var EXTENT = 145;
  var MAX_EXTENT = 175;
  var extentFor = (sectors) => {
    const longest = Math.max(0, ...sectors.map((s) => s.outerRadius));
    return Math.min(MAX_EXTENT, Math.max(EXTENT, Math.ceil(longest + 2)));
  };
  var NOW_DISC_RADIUS = 21;
  var EXTRA_CSS = "text{font-family:sans-serif}.clock-now-disc{stroke:#fff;stroke-width:1.5}.clock-now-price{font-size:11.5px;font-weight:700;fill:#fff;text-anchor:middle}.clock-hand-outline{fill:none;stroke:#fff;stroke-width:3;stroke-linejoin:round}";
  var DROP_PATTERNS = [
    /<title>[^<]*<\/title>/g,
    /<circle class="clock-(?:center-hit|arrow-hit|arrow-ping)"[^>]*><\/circle>/g,
    /<polygon class="clock-arrow"[^>]*><\/polygon>/g,
    /<text class="clock-seam-label"[^>]*>[^<]*<\/text>/g
  ];
  var CENTER_TREND = /<g class="clock-trend"[^>]*>[\s\S]*?<\/g>/;
  var nowDisc = (current2, center) => current2 ? `<circle class="clock-now-disc clock-${current2.class}" cx="${center}" cy="${center}" r="${NOW_DISC_RADIUS}"></circle><text class="clock-now-price" x="${center}" y="${center}" dy=".35em">${escapeText(current2.display)}</text>` : "";
  var nowColor = (current2) => {
    if (!current2) return null;
    const m = ".clock-face-bg{fill:#eef1f4;stroke:#d8dde3;stroke-width:2}.clock-band-night{fill:#333a4d}.clock-gap{fill:url(#clock-gap-hatch)}.clock-gap-hatch-bg{fill:#eef1f4}.clock-gap-hatch-line{stroke:#c3c9d2;stroke-width:2}.clock-star{fill:#ffffff;fill-opacity:.8}.clock-price-ring{fill:none;stroke:#b9c0cb;stroke-width:1;stroke-dasharray:2 3}.clock-price-ring-major{stroke-dasharray:none;stroke-width:1.3}.clock-price-ring-minor{opacity:.75}.clock-ring-shade{fill:none;stroke:rgba(0, 0, 0, .2);stroke-width:4}.clock-ring-wedge{fill:none;stroke:#4b5563;stroke-width:1.5}.clock-price-ring-label{font-size:9px;font-weight:700;fill:#1a1a1a;text-anchor:middle;stroke:#fff;stroke-width:3px;stroke-linejoin:round}.clock-sector{stroke:#fff;stroke-width:1}.clock-ring-gap{fill:none;stroke:#4b5563;stroke-width:1}.clock-seam{stroke:#e0342a;stroke-width:1.6;stroke-dasharray:4 2.5}.clock-seam-label{font-size:11px;font-weight:700;fill:#4b5563;text-anchor:middle;stroke:#fff;stroke-width:2.5px;stroke-linejoin:round}.clock-cheap{fill:#12a08a}.clock-medium{fill:#eb9c00}.clock-expensive{fill:#d85a4a}.clock-negative{fill:#2f80e0}.clock-unknown{fill:#e2e6eb}.clock-sector-label{font-size:12px;font-weight:700;fill:#fff;text-anchor:middle;stroke:rgba(0, 0, 0, .45);stroke-width:2px;stroke-linejoin:round}.clock-tick{stroke-width:1.5}.clock-tick-day{stroke:#1a1a1a;stroke-opacity:.25}.clock-tick-night{stroke:#fff;stroke-opacity:.5}.clock-hour-mark,\n.clock-hour-mark-halo{fill:none;stroke-linecap:round}.clock-hour-mark{stroke:#fff;stroke-width:6}.clock-hour-mark-halo{stroke:rgba(0, 0, 0, .45);stroke-width:8.5}.clock-number{font-size:15px;font-weight:700;text-anchor:middle}.clock-number-day{fill:#1a1a1a}.clock-number-night{fill:#f1f2f6}.clock-daymark-sun{fill:#f7c600;stroke:#c99700;stroke-width:.5}.clock-daymark-rays{fill:none;stroke:#e8ab00;stroke-width:1.6;stroke-linecap:round}.clock-daymark-moon{fill:#f4ecc0;stroke:none}.clock-daymark-moondisc{fill:none;stroke:#f4ecc0;stroke-opacity:.3;stroke-width:.8}.clock-center-pie{stroke:#fff;stroke-width:1}.clock-trend-disc{stroke:#fff;stroke-width:1.5}.clock-trend-sky{fill:#fff;fill-opacity:.26}.clock-trend-ground{fill:#000;fill-opacity:.32}.clock-trend-glyph{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.clock-arrow{fill:#1a1a1a}".match(new RegExp(`\\.clock-${current2.class}\\{fill:(#[0-9a-fA-F]{6})`));
    return m ? m[1] : null;
  };
  var HAND_TIP = 140;
  var HAND_BASE = 126;
  var HAND_HALF_WIDTH = 5.5;
  var handAngle = (nowMs) => {
    const { hour, minute } = helsinkiParts(nowMs);
    return (hour % 12 + minute / 60) * 30;
  };
  var hand = (center, angle, color) => {
    const d = `M ${center} ${center - HAND_TIP} L ${center - HAND_HALF_WIDTH} ${center - HAND_BASE} L ${center + HAND_HALF_WIDTH} ${center - HAND_BASE} Z`;
    const t = `rotate(${angle.toFixed(2)} ${center} ${center})`;
    return `<path class="clock-hand-outline" d="${d}" transform="${t}"></path><path class="clock-hand" d="${d}" transform="${t}" style="fill:${color ?? "#1a1a1a"}"></path>`;
  };
  var splitHalos = (svg) => svg.replace(
    /<text class="([^"]+)"([^>]*)>([^<]*)<\/text>/g,
    (whole, cls, attrs, text) => define_HALO_CLASSES_default.includes(cls) ? `<text class="${cls}"${attrs} style="fill:none">${text}</text><text class="${cls}"${attrs} style="stroke:none">${text}</text>` : whole
  );
  var svgFromHtml = (html) => {
    const start = html.indexOf("<svg");
    const end = html.lastIndexOf("</svg>");
    if (start < 0 || end < 0) throw new Error("renderClock output has no <svg>");
    return html.slice(start, end + "</svg>".length);
  };
  var languageOf = (language) => SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
  var prepare = (rangeJson, language) => {
    const lang = languageOf(language);
    return { lang, prices: processPrices(JSON.parse(rangeJson), lang), t: get(lang) };
  };
  var renderWidgetSvg = (rangeJson, language, layout = "square", nowMs) => {
    const { lang, prices, t } = prepare(rangeJson, language);
    for (const sector of prices.clock.faces[0].sectors) {
      if (sector.isCurrent) sector.label = null;
    }
    let svg = svgFromHtml(renderClock(prices, t, lang, 0));
    for (const pattern of DROP_PATTERNS) svg = svg.replace(pattern, "");
    svg = splitHalos(svg);
    const c = prices.clock.center;
    if (layout !== "tall") {
      svg = svg.replace(CENTER_TREND, "");
      svg = svg.replace(/<\/svg>$/, `${nowDisc(prices.summary.current, c)}</svg>`);
    }
    const color = nowColor(prices.summary.current);
    if (nowMs != null) svg = svg.replace(/<\/svg>$/, `${hand(c, handAngle(nowMs), color)}</svg>`);
    const extent = extentFor(prices.clock.faces[0].sectors);
    const viewBox = `${c - extent} ${c - extent} ${2 * extent} ${2 * extent}`;
    return svg.replace(
      /^<svg[^>]*>/,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${color ? ` data-now-color="${color}"` : ""}><style>${".clock-face-bg{fill:#eef1f4;stroke:#d8dde3;stroke-width:2}.clock-band-night{fill:#333a4d}.clock-gap{fill:url(#clock-gap-hatch)}.clock-gap-hatch-bg{fill:#eef1f4}.clock-gap-hatch-line{stroke:#c3c9d2;stroke-width:2}.clock-star{fill:#ffffff;fill-opacity:.8}.clock-price-ring{fill:none;stroke:#b9c0cb;stroke-width:1;stroke-dasharray:2 3}.clock-price-ring-major{stroke-dasharray:none;stroke-width:1.3}.clock-price-ring-minor{opacity:.75}.clock-ring-shade{fill:none;stroke:rgba(0, 0, 0, .2);stroke-width:4}.clock-ring-wedge{fill:none;stroke:#4b5563;stroke-width:1.5}.clock-price-ring-label{font-size:9px;font-weight:700;fill:#1a1a1a;text-anchor:middle;stroke:#fff;stroke-width:3px;stroke-linejoin:round}.clock-sector{stroke:#fff;stroke-width:1}.clock-ring-gap{fill:none;stroke:#4b5563;stroke-width:1}.clock-seam{stroke:#e0342a;stroke-width:1.6;stroke-dasharray:4 2.5}.clock-seam-label{font-size:11px;font-weight:700;fill:#4b5563;text-anchor:middle;stroke:#fff;stroke-width:2.5px;stroke-linejoin:round}.clock-cheap{fill:#12a08a}.clock-medium{fill:#eb9c00}.clock-expensive{fill:#d85a4a}.clock-negative{fill:#2f80e0}.clock-unknown{fill:#e2e6eb}.clock-sector-label{font-size:12px;font-weight:700;fill:#fff;text-anchor:middle;stroke:rgba(0, 0, 0, .45);stroke-width:2px;stroke-linejoin:round}.clock-tick{stroke-width:1.5}.clock-tick-day{stroke:#1a1a1a;stroke-opacity:.25}.clock-tick-night{stroke:#fff;stroke-opacity:.5}.clock-hour-mark,\n.clock-hour-mark-halo{fill:none;stroke-linecap:round}.clock-hour-mark{stroke:#fff;stroke-width:6}.clock-hour-mark-halo{stroke:rgba(0, 0, 0, .45);stroke-width:8.5}.clock-number{font-size:15px;font-weight:700;text-anchor:middle}.clock-number-day{fill:#1a1a1a}.clock-number-night{fill:#f1f2f6}.clock-daymark-sun{fill:#f7c600;stroke:#c99700;stroke-width:.5}.clock-daymark-rays{fill:none;stroke:#e8ab00;stroke-width:1.6;stroke-linecap:round}.clock-daymark-moon{fill:#f4ecc0;stroke:none}.clock-daymark-moondisc{fill:none;stroke:#f4ecc0;stroke-opacity:.3;stroke-width:.8}.clock-center-pie{stroke:#fff;stroke-width:1}.clock-trend-disc{stroke:#fff;stroke-width:1.5}.clock-trend-sky{fill:#fff;fill-opacity:.26}.clock-trend-ground{fill:#000;fill-opacity:.32}.clock-trend-glyph{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.clock-arrow{fill:#1a1a1a}"}${EXTRA_CSS}</style><defs><clipPath id="widget-rim"><circle cx="${c}" cy="${c}" r="${extent - 1}"></circle></clipPath></defs><g clip-path="url(#widget-rim)">`
    ).replace(/<\/svg>$/, "</g></svg>");
  };
  var HEADER_WIDTH = 328;
  var HEADER_HEIGHT = 66;
  var CHIP_GAP = 6;
  var CHIP_RADIUS = 9;
  var CHIP_COUNT = 4;
  var CHIP_WIDTH = (HEADER_WIDTH - (CHIP_COUNT - 1) * CHIP_GAP) / CHIP_COUNT;
  var GRID_WIDTH = 2 * CHIP_WIDTH + CHIP_GAP;
  var GRID_HEIGHT = 2 * HEADER_HEIGHT + CHIP_GAP;
  var HEADER_CSS = "text{font-family:sans-serif;fill:#1a1a1a;text-anchor:middle}.chip-time{font-size:16px}.chip-now .chip-time{font-weight:700}.chip-price{font-weight:700}.chip-now rect{stroke:#1a1a1a;stroke-width:2.5}";
  var chipsMarkup = (rangeJson, language) => {
    const { prices, t } = prepare(rangeJson, language);
    const sectors = prices.clock.faces[0].sectors;
    const start = sectors.findIndex((s) => s.isCurrent);
    const quarters = start < 0 ? [] : sectors.slice(start, start + CHIP_COUNT);
    const inset = 1.5;
    const longest = Math.max(...quarters.map((q) => q.display.length));
    const priceSize = Math.min(26, Math.floor((CHIP_WIDTH - 8) / (longest * 0.6)));
    return quarters.map((q, i) => {
      const cx = CHIP_WIDTH / 2;
      const label = i === 0 ? t.clock.pages.now : q.time;
      return `<g class="chip${i === 0 ? " chip-now" : ""}"><rect class="clock-${q.class}" x="${inset}" y="${inset}" width="${CHIP_WIDTH - 2 * inset}" height="${HEADER_HEIGHT - 2 * inset}" rx="${CHIP_RADIUS}"></rect><text class="chip-time" x="${cx}" y="22">${escapeText(label)}</text><text class="chip-price" x="${cx}" y="55" style="font-size:${priceSize}px">${escapeText(q.display)}</text></g>`;
    });
  };
  var chipsSvg = (chips, width, height, place) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><style>${".clock-face-bg{fill:#eef1f4;stroke:#d8dde3;stroke-width:2}.clock-band-night{fill:#333a4d}.clock-gap{fill:url(#clock-gap-hatch)}.clock-gap-hatch-bg{fill:#eef1f4}.clock-gap-hatch-line{stroke:#c3c9d2;stroke-width:2}.clock-star{fill:#ffffff;fill-opacity:.8}.clock-price-ring{fill:none;stroke:#b9c0cb;stroke-width:1;stroke-dasharray:2 3}.clock-price-ring-major{stroke-dasharray:none;stroke-width:1.3}.clock-price-ring-minor{opacity:.75}.clock-ring-shade{fill:none;stroke:rgba(0, 0, 0, .2);stroke-width:4}.clock-ring-wedge{fill:none;stroke:#4b5563;stroke-width:1.5}.clock-price-ring-label{font-size:9px;font-weight:700;fill:#1a1a1a;text-anchor:middle;stroke:#fff;stroke-width:3px;stroke-linejoin:round}.clock-sector{stroke:#fff;stroke-width:1}.clock-ring-gap{fill:none;stroke:#4b5563;stroke-width:1}.clock-seam{stroke:#e0342a;stroke-width:1.6;stroke-dasharray:4 2.5}.clock-seam-label{font-size:11px;font-weight:700;fill:#4b5563;text-anchor:middle;stroke:#fff;stroke-width:2.5px;stroke-linejoin:round}.clock-cheap{fill:#12a08a}.clock-medium{fill:#eb9c00}.clock-expensive{fill:#d85a4a}.clock-negative{fill:#2f80e0}.clock-unknown{fill:#e2e6eb}.clock-sector-label{font-size:12px;font-weight:700;fill:#fff;text-anchor:middle;stroke:rgba(0, 0, 0, .45);stroke-width:2px;stroke-linejoin:round}.clock-tick{stroke-width:1.5}.clock-tick-day{stroke:#1a1a1a;stroke-opacity:.25}.clock-tick-night{stroke:#fff;stroke-opacity:.5}.clock-hour-mark,\n.clock-hour-mark-halo{fill:none;stroke-linecap:round}.clock-hour-mark{stroke:#fff;stroke-width:6}.clock-hour-mark-halo{stroke:rgba(0, 0, 0, .45);stroke-width:8.5}.clock-number{font-size:15px;font-weight:700;text-anchor:middle}.clock-number-day{fill:#1a1a1a}.clock-number-night{fill:#f1f2f6}.clock-daymark-sun{fill:#f7c600;stroke:#c99700;stroke-width:.5}.clock-daymark-rays{fill:none;stroke:#e8ab00;stroke-width:1.6;stroke-linecap:round}.clock-daymark-moon{fill:#f4ecc0;stroke:none}.clock-daymark-moondisc{fill:none;stroke:#f4ecc0;stroke-opacity:.3;stroke-width:.8}.clock-center-pie{stroke:#fff;stroke-width:1}.clock-trend-disc{stroke:#fff;stroke-width:1.5}.clock-trend-sky{fill:#fff;fill-opacity:.26}.clock-trend-ground{fill:#000;fill-opacity:.32}.clock-trend-glyph{fill:none;stroke:#fff;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.clock-arrow{fill:#1a1a1a}"}${HEADER_CSS}</style>` + chips.map((chip, i) => {
    const [x, y] = place(i);
    return `<g transform="translate(${x} ${y})">${chip}</g>`;
  }).join("") + "</svg>";
  var renderWidgetHeaderSvg = (rangeJson, language) => chipsSvg(chipsMarkup(rangeJson, language), HEADER_WIDTH, HEADER_HEIGHT, (i) => [i * (CHIP_WIDTH + CHIP_GAP), 0]);
  var renderWidgetGridSvg = (rangeJson, language) => chipsSvg(
    chipsMarkup(rangeJson, language),
    GRID_WIDTH,
    GRID_HEIGHT,
    (i) => [i % 2 * (CHIP_WIDTH + CHIP_GAP), Math.floor(i / 2) * (HEADER_HEIGHT + CHIP_GAP)]
  );
  var nowText = (rangeJson, language, count = 3) => {
    const { prices, t } = prepare(rangeJson, language);
    const sectors = prices.clock.faces[0].sectors;
    const start = sectors.findIndex((s) => s.isCurrent);
    if (start < 0) return [];
    return sectors.slice(start, start + count).map((q, i) => ({ label: i === 0 ? t.clock.pages.now : q.time, price: q.display }));
  };

  // src/glyphs.js
  var GLYPHS = { "400": { "unitsPerEm": 2048, "glyphs": { "0": [1139, "M1059 -705L1059 -705Q1059 -352 935 -166Q810 20 567 20L567 20Q324 20 202 -165Q80 -350 80 -705L80 -705Q80 -1068 199 -1249Q317 -1430 573 -1430L573 -1430Q822 -1430 941 -1247Q1059 -1064 1059 -705ZM876 -705L876 -705Q876 -1010 806 -1147Q735 -1284 573 -1284L573 -1284Q407 -1284 335 -1149Q262 -1014 262 -705L262 -705Q262 -405 336 -266Q409 -127 569 -127L569 -127Q728 -127 802 -269Q876 -411 876 -705Z"], "1": [1139, "M1039 0L156 0L156 -153L515 -153L515 -1237L197 -1010L197 -1180L530 -1409L696 -1409L696 -153L1039 -153L1039 0Z"], "2": [1139, "M1036 0L103 0L103 -127Q154 -244 228 -333Q301 -423 382 -495Q463 -568 543 -630Q622 -692 686 -754Q750 -816 790 -884Q829 -952 829 -1038L829 -1038Q829 -1154 761 -1218Q693 -1282 572 -1282L572 -1282Q457 -1282 383 -1219Q308 -1157 295 -1044L295 -1044L111 -1061Q131 -1230 255 -1330Q378 -1430 572 -1430L572 -1430Q785 -1430 900 -1329Q1014 -1229 1014 -1044L1014 -1044Q1014 -962 977 -881Q939 -800 865 -719Q791 -638 582 -468L582 -468Q467 -374 399 -298Q331 -223 301 -153L301 -153L1036 -153L1036 0Z"], "3": [1139, "M1049 -389L1049 -389Q1049 -194 925 -87Q801 20 571 20L571 20Q357 20 230 -76Q102 -173 78 -362L78 -362L264 -379Q300 -129 571 -129L571 -129Q707 -129 785 -196Q862 -263 862 -395L862 -395Q862 -510 774 -574Q685 -639 518 -639L518 -639L416 -639L416 -795L514 -795Q662 -795 744 -859Q825 -924 825 -1038L825 -1038Q825 -1151 759 -1216Q692 -1282 561 -1282L561 -1282Q442 -1282 369 -1221Q295 -1160 283 -1049L283 -1049L102 -1063Q122 -1236 246 -1333Q369 -1430 563 -1430L563 -1430Q775 -1430 893 -1331Q1010 -1233 1010 -1057L1010 -1057Q1010 -922 935 -837Q859 -753 715 -723L715 -723L715 -719Q873 -702 961 -613Q1049 -524 1049 -389Z"], "4": [1139, "M1079 -319L881 -319L881 0L711 0L711 -319L47 -319L47 -459L692 -1409L881 -1409L881 -461L1079 -461L1079 -319ZM711 -461L711 -1206Q709 -1200 683 -1153Q657 -1106 644 -1087L644 -1087L283 -555L229 -481L213 -461L711 -461Z"], "5": [1139, "M1053 -459L1053 -459Q1053 -236 921 -108Q788 20 553 20L553 20Q356 20 235 -66Q114 -152 82 -315L82 -315L264 -336Q321 -127 557 -127L557 -127Q702 -127 784 -214Q866 -302 866 -455L866 -455Q866 -588 784 -670Q701 -752 561 -752L561 -752Q488 -752 425 -729Q362 -706 299 -651L299 -651L123 -651L170 -1409L971 -1409L971 -1256L334 -1256L307 -809Q424 -899 598 -899L598 -899Q806 -899 930 -777Q1053 -655 1053 -459Z"], "6": [1139, "M1049 -461L1049 -461Q1049 -238 928 -109Q807 20 594 20L594 20Q356 20 230 -157Q104 -334 104 -672L104 -672Q104 -1038 235 -1234Q366 -1430 608 -1430L608 -1430Q927 -1430 1010 -1143L1010 -1143L838 -1112Q785 -1284 606 -1284L606 -1284Q452 -1284 368 -1140Q283 -997 283 -725L283 -725Q332 -816 421 -863Q510 -911 625 -911L625 -911Q820 -911 935 -789Q1049 -667 1049 -461ZM866 -453L866 -453Q866 -606 791 -689Q716 -772 582 -772L582 -772Q456 -772 379 -698Q301 -625 301 -496L301 -496Q301 -333 382 -229Q462 -125 588 -125L588 -125Q718 -125 792 -212Q866 -300 866 -453Z"], "7": [1139, "M1036 -1409L1036 -1263Q820 -933 731 -746Q642 -559 598 -377Q553 -195 553 0L553 0L365 0Q365 -270 480 -568Q594 -867 862 -1256L862 -1256L105 -1256L105 -1409L1036 -1409Z"], "8": [1139, "M1050 -393L1050 -393Q1050 -198 926 -89Q802 20 570 20L570 20Q344 20 217 -87Q89 -194 89 -391L89 -391Q89 -529 168 -623Q247 -717 370 -737L370 -737L370 -741Q255 -768 189 -858Q122 -948 122 -1069L122 -1069Q122 -1230 243 -1330Q363 -1430 566 -1430L566 -1430Q774 -1430 895 -1332Q1015 -1234 1015 -1067L1015 -1067Q1015 -946 948 -856Q881 -766 765 -743L765 -743L765 -739Q900 -717 975 -624Q1050 -532 1050 -393ZM828 -1057L828 -1057Q828 -1296 566 -1296L566 -1296Q439 -1296 373 -1236Q306 -1176 306 -1057L306 -1057Q306 -936 375 -872Q443 -809 568 -809L568 -809Q695 -809 762 -867Q828 -926 828 -1057ZM863 -410L863 -410Q863 -541 785 -607Q707 -674 566 -674L566 -674Q429 -674 352 -602Q275 -531 275 -406L275 -406Q275 -115 572 -115L572 -115Q719 -115 791 -185Q863 -256 863 -410Z"], "9": [1139, "M1042 -733L1042 -733Q1042 -370 910 -175Q777 20 532 20L532 20Q367 20 268 -49Q168 -119 125 -274L125 -274L297 -301Q351 -125 535 -125L535 -125Q690 -125 775 -269Q860 -413 864 -680L864 -680Q824 -590 727 -535Q630 -481 514 -481L514 -481Q324 -481 210 -611Q96 -741 96 -956L96 -956Q96 -1177 220 -1303Q344 -1430 565 -1430L565 -1430Q800 -1430 921 -1256Q1042 -1082 1042 -733ZM846 -907L846 -907Q846 -1077 768 -1180Q690 -1284 559 -1284L559 -1284Q429 -1284 354 -1195Q279 -1107 279 -956L279 -956Q279 -802 354 -712Q429 -623 557 -623L557 -623Q635 -623 702 -658Q769 -694 808 -759Q846 -824 846 -907Z"], " ": [569, ""], "!": [569, "M383 -1409L359 -397L211 -397L187 -1409L383 -1409ZM379 0L185 0L185 -201L379 -201L379 0Z"], '"': [727, "M640 -1409L618 -966L476 -966L456 -1409L640 -1409ZM271 -1409L249 -966L108 -966L87 -1409L271 -1409Z"], "#": [1139, "M1129 -885L896 -885L818 -516L1078 -516L1078 -408L795 -408L707 0L597 0L683 -408L320 -408L236 0L126 0L210 -408L9 -408L9 -516L234 -516L312 -885L60 -885L60 -993L334 -993L423 -1401L533 -1401L445 -993L808 -993L896 -1401L1006 -1401L918 -993L1129 -993L1129 -885ZM785 -885L425 -885L345 -516L707 -516L785 -885Z"], "$": [1139, "M518 142L518 -20Q92 -38 22 -379L22 -379L192 -416Q217 -297 297 -237Q376 -177 518 -168L518 -168L518 -664Q341 -708 274 -743Q206 -778 165 -823Q123 -869 105 -921Q86 -973 86 -1046L86 -1046Q86 -1201 199 -1288Q311 -1376 518 -1385L518 -1385L518 -1516L642 -1516L642 -1385Q829 -1376 931 -1300Q1033 -1225 1075 -1065L1075 -1065L901 -1032Q881 -1126 820 -1178Q759 -1231 642 -1242L642 -1242L642 -797Q821 -755 897 -720Q972 -685 1016 -641Q1060 -597 1083 -537Q1106 -477 1106 -396L1106 -396Q1106 -231 985 -131Q864 -31 642 -20L642 -20L642 142L518 142ZM934 -394L934 -394Q934 -459 908 -501Q882 -543 833 -570Q784 -598 642 -635L642 -635L642 -167Q783 -176 859 -234Q934 -292 934 -394ZM258 -1048L258 -1048Q258 -989 283 -948Q308 -907 358 -879Q407 -851 518 -823L518 -823L518 -1244Q258 -1230 258 -1048Z"], "%": [1821, "M1748 -434L1748 -434Q1748 -219 1667 -103Q1586 12 1428 12L1428 12Q1272 12 1193 -100Q1113 -213 1113 -434L1113 -434Q1113 -662 1190 -773Q1266 -885 1432 -885L1432 -885Q1596 -885 1672 -770Q1748 -656 1748 -434ZM1451 -1409L527 0L372 0L1294 -1409L1451 -1409ZM394 -1421L394 -1421Q553 -1421 630 -1309Q707 -1197 707 -975L707 -975Q707 -758 628 -641Q548 -524 390 -524L390 -524Q232 -524 153 -640Q73 -756 73 -975L73 -975Q73 -1198 150 -1309Q227 -1421 394 -1421ZM1600 -434L1600 -434Q1600 -613 1562 -693Q1523 -774 1432 -774L1432 -774Q1341 -774 1301 -695Q1260 -616 1260 -434L1260 -434Q1260 -263 1300 -180Q1339 -98 1430 -98L1430 -98Q1518 -98 1559 -181Q1600 -265 1600 -434ZM560 -975L560 -975Q560 -1151 522 -1232Q484 -1313 394 -1313L394 -1313Q300 -1313 260 -1233Q220 -1154 220 -975L220 -975Q220 -802 260 -719Q300 -637 392 -637L392 -637Q479 -637 520 -721Q560 -805 560 -975Z"], "&": [1366, "M1193 12L1193 12Q1016 12 895 -115L895 -115Q820 -50 724 -15Q628 20 523 20L523 20Q308 20 190 -83Q72 -187 72 -371L72 -371Q72 -649 415 -800L415 -800Q382 -862 358 -947Q334 -1032 334 -1102L334 -1102Q334 -1252 426 -1334Q517 -1417 685 -1417L685 -1417Q836 -1417 929 -1341Q1021 -1265 1021 -1133L1021 -1133Q1021 -1015 930 -923Q838 -831 612 -741L612 -741Q723 -536 905 -329L905 -329Q1018 -495 1076 -739L1076 -739L1221 -696Q1158 -447 1009 -227L1009 -227Q1105 -129 1217 -129L1217 -129Q1288 -129 1334 -145L1334 -145L1334 -10Q1278 12 1193 12ZM869 -1133L869 -1133Q869 -1205 819 -1250Q769 -1296 683 -1296L683 -1296Q587 -1296 537 -1244Q487 -1193 487 -1102L487 -1102Q487 -988 552 -858L552 -858Q683 -911 745 -950Q806 -989 838 -1034Q869 -1079 869 -1133ZM795 -217L795 -217Q597 -451 476 -674L476 -674Q240 -574 240 -373L240 -373Q240 -252 318 -181Q395 -111 529 -111L529 -111Q600 -111 671 -138Q742 -166 795 -217Z"], "'": [391, "M288 -1409L266 -966L125 -966L104 -1409L288 -1409Z"], "(": [682, "M127 -528L127 -532Q127 -821 218 -1051Q308 -1281 496 -1484L496 -1484L670 -1484Q483 -1276 396 -1042Q308 -808 308 -530L308 -530Q308 -253 395 -20Q481 213 670 424L670 424L496 424Q307 220 217 -10Q127 -241 127 -528L127 -528Z"], ")": [682, "M555 -532L555 -528Q555 -239 465 -9Q374 221 186 424L186 424L12 424Q200 214 287 -18Q374 -251 374 -530L374 -530Q374 -809 287 -1042Q199 -1275 12 -1484L12 -1484L186 -1484Q375 -1280 465 -1049Q555 -819 555 -532L555 -532Z"], "*": [797, "M469 -1409L456 -1114L720 -1217L765 -1085L483 -1012L668 -762L549 -690L399 -948L243 -692L124 -764L313 -1012L33 -1085L78 -1219L345 -1112L333 -1409L469 -1409Z"], "+": [1196, "M1095 -608L671 -608L671 -180L524 -180L524 -608L100 -608L100 -754L524 -754L524 -1182L671 -1182L671 -754L1095 -754L1095 -608Z"], ",": [569, "M190 -219L385 -219L385 -51Q385 55 366 126Q347 197 307 262L307 262L184 262Q278 126 278 0L278 0L190 0L190 -219Z"], "-": [682, "M591 -464L91 -464L91 -624L591 -624L591 -464Z"], ".": [569, "M382 0L187 0L187 -219L382 -219L382 0Z"], "/": [569, "M162 20L0 20L411 -1484L569 -1484L162 20Z"], ":": [569, "M382 -875L187 -875L187 -1082L382 -1082L382 -875ZM382 0L187 0L187 -207L382 -207L382 0Z"], ";": [569, "M190 -207L385 -207L385 -51Q385 55 366 126Q347 197 307 262L307 262L184 262Q278 126 278 0L278 0L190 0L190 -207ZM385 -875L190 -875L190 -1082L385 -1082L385 -875Z"], "<": [1196, "M1096 -154L101 -571L101 -776L1096 -1194L1096 -1040L238 -674L1096 -307L1096 -154Z"], "=": [1196, "M1095 -856L100 -856L100 -1004L1095 -1004L1095 -856ZM1095 -344L100 -344L100 -492L1095 -492L1095 -344Z"], ">": [1196, "M1096 -571L101 -154L101 -307L959 -674L101 -1040L101 -1194L1096 -776L1096 -571Z"], "?": [1139, "M1063 -1032L1063 -1032Q1063 -957 1041 -898Q1019 -839 978 -789Q937 -739 844 -671L844 -671L764 -612Q692 -560 657 -502Q622 -445 621 -377L621 -377L446 -377Q448 -446 468 -498Q487 -550 518 -590Q549 -630 588 -661Q627 -693 667 -721Q707 -750 746 -778Q784 -807 814 -842Q844 -877 863 -921Q881 -965 881 -1024L881 -1024Q881 -1138 804 -1204Q726 -1270 586 -1270L586 -1270Q446 -1270 364 -1200Q282 -1130 268 -1008L268 -1008L84 -1020Q110 -1218 240 -1324Q370 -1430 584 -1430L584 -1430Q807 -1430 935 -1324Q1063 -1219 1063 -1032ZM633 0L438 0L438 -201L633 -201L633 0Z"], "@": [2079, "M1902 -755L1902 -755Q1902 -569 1845 -418Q1787 -268 1685 -186Q1582 -104 1455 -104L1455 -104Q1356 -104 1302 -148Q1248 -192 1248 -280L1248 -280L1251 -350L1245 -350Q1179 -227 1082 -165Q984 -104 871 -104L871 -104Q714 -104 628 -206Q541 -308 541 -489L541 -489Q541 -653 606 -794Q670 -935 786 -1018Q902 -1101 1043 -1101L1043 -1101Q1262 -1101 1344 -919L1344 -919L1350 -919L1389 -1079L1545 -1079L1429 -573Q1392 -409 1392 -320L1392 -320Q1392 -226 1473 -226L1473 -226Q1553 -226 1621 -295Q1688 -364 1727 -485Q1766 -606 1766 -753L1766 -753Q1766 -932 1689 -1070Q1612 -1209 1467 -1283Q1322 -1358 1128 -1358L1128 -1358Q886 -1358 700 -1251Q514 -1144 408 -942Q302 -741 302 -491L302 -491Q302 -298 381 -150Q459 -3 608 76Q756 155 954 155L954 155Q1099 155 1248 118Q1397 80 1557 -7L1557 -7L1612 105Q1467 192 1298 238Q1128 283 954 283L954 283Q713 283 533 188Q352 92 257 -84Q161 -261 161 -491L161 -491Q161 -771 286 -1000Q410 -1229 631 -1356Q852 -1484 1126 -1484L1126 -1484Q1367 -1484 1542 -1393Q1717 -1303 1810 -1138Q1902 -973 1902 -755ZM1296 -747L1296 -747Q1296 -849 1230 -911Q1164 -974 1054 -974L1054 -974Q953 -974 875 -910Q796 -847 751 -734Q706 -622 706 -491L706 -491Q706 -371 754 -303Q801 -235 900 -235L900 -235Q1025 -235 1129 -340Q1233 -445 1273 -602L1273 -602Q1296 -694 1296 -747Z"], "A": [1366, "M1362 0L1167 0L1006 -412L364 -412L202 0L4 0L579 -1409L796 -1409L1362 0ZM712 -1182L685 -1265L676 -1237Q651 -1154 602 -1024L602 -1024L422 -561L949 -561L768 -1026Q740 -1095 712 -1182L712 -1182Z"], "B": [1366, "M1258 -397L1258 -397Q1258 -209 1121 -104Q984 0 740 0L740 0L168 0L168 -1409L680 -1409Q1176 -1409 1176 -1067L1176 -1067Q1176 -942 1106 -857Q1036 -772 908 -743L908 -743Q1076 -723 1167 -630Q1258 -538 1258 -397ZM984 -1044L984 -1044Q984 -1158 906 -1207Q828 -1256 680 -1256L680 -1256L359 -1256L359 -810L680 -810Q833 -810 909 -867Q984 -925 984 -1044ZM1065 -412L1065 -412Q1065 -661 715 -661L715 -661L359 -661L359 -153L730 -153Q905 -153 985 -218Q1065 -283 1065 -412Z"], "C": [1479, "M792 -1274L792 -1274Q558 -1274 428 -1123Q298 -973 298 -711L298 -711Q298 -452 434 -294Q569 -137 800 -137L800 -137Q1096 -137 1245 -430L1245 -430L1401 -352Q1314 -170 1157 -75Q999 20 791 20L791 20Q578 20 423 -68Q267 -157 186 -321Q104 -486 104 -711L104 -711Q104 -1048 286 -1239Q468 -1430 790 -1430L790 -1430Q1015 -1430 1166 -1342Q1317 -1254 1388 -1081L1388 -1081L1207 -1021Q1158 -1144 1050 -1209Q941 -1274 792 -1274Z"], "D": [1479, "M1381 -719L1381 -719Q1381 -501 1296 -337Q1211 -174 1055 -87Q899 0 695 0L695 0L168 0L168 -1409L634 -1409Q992 -1409 1187 -1229Q1381 -1050 1381 -719ZM1189 -719L1189 -719Q1189 -981 1046 -1118Q902 -1256 630 -1256L630 -1256L359 -1256L359 -153L673 -153Q828 -153 946 -221Q1063 -289 1126 -417Q1189 -545 1189 -719Z"], "E": [1366, "M1278 0L168 0L168 -1409L1237 -1409L1237 -1253L359 -1253L359 -801L1177 -801L1177 -647L359 -647L359 -156L1278 -156L1278 0Z"], "F": [1251, "M1169 -1253L359 -1253L359 -729L1145 -729L1145 -571L359 -571L359 0L168 0L168 -1409L1169 -1409L1169 -1253Z"], "G": [1593, "M103 -711L103 -711Q103 -1054 287 -1242Q471 -1430 804 -1430L804 -1430Q1038 -1430 1184 -1351Q1330 -1272 1409 -1098L1409 -1098L1227 -1044Q1167 -1164 1062 -1219Q956 -1274 799 -1274L799 -1274Q555 -1274 426 -1126Q297 -979 297 -711L297 -711Q297 -444 434 -289Q571 -135 813 -135L813 -135Q951 -135 1071 -177Q1190 -219 1264 -291L1264 -291L1264 -545L843 -545L843 -705L1440 -705L1440 -219Q1328 -105 1166 -42Q1003 20 813 20L813 20Q592 20 432 -68Q272 -156 188 -321Q103 -487 103 -711Z"], "H": [1479, "M1312 0L1121 0L1121 -653L359 -653L359 0L168 0L168 -1409L359 -1409L359 -813L1121 -813L1121 -1409L1312 -1409L1312 0Z"], "I": [569, "M380 0L189 0L189 -1409L380 -1409L380 0Z"], "J": [1024, "M457 20L457 20Q99 20 32 -350L32 -350L219 -381Q237 -265 300 -200Q363 -135 458 -135L458 -135Q562 -135 622 -206Q682 -278 682 -416L682 -416L682 -1253L411 -1253L411 -1409L872 -1409L872 -420Q872 -215 761 -97Q650 20 457 20Z"], "K": [1366, "M1343 0L1106 0L543 -680L359 -540L359 0L168 0L168 -1409L359 -1409L359 -703L1038 -1409L1263 -1409L663 -797L1343 0Z"], "L": [1139, "M1071 0L168 0L168 -1409L359 -1409L359 -156L1071 -156L1071 0Z"], "M": [1706, "M1538 0L1366 0L1366 -940Q1366 -1096 1375 -1240L1375 -1240Q1326 -1061 1287 -960L1287 -960L923 0L789 0L420 -960L364 -1130L331 -1240L334 -1129L338 -940L338 0L168 0L168 -1409L419 -1409L794 -432Q814 -373 833 -305Q851 -238 857 -208L857 -208Q865 -248 891 -329Q916 -411 925 -432L925 -432L1293 -1409L1538 -1409L1538 0Z"], "N": [1479, "M1312 0L1082 0L328 -1200L333 -1103L338 -936L338 0L168 0L168 -1409L390 -1409L1152 -201Q1140 -397 1140 -485L1140 -485L1140 -1409L1312 -1409L1312 0Z"], "O": [1593, "M1495 -711L1495 -711Q1495 -490 1411 -324Q1326 -158 1168 -69Q1010 20 795 20L795 20Q578 20 421 -68Q263 -156 180 -322Q97 -489 97 -711L97 -711Q97 -1049 282 -1239Q467 -1430 797 -1430L797 -1430Q1012 -1430 1170 -1344Q1328 -1259 1412 -1096Q1495 -933 1495 -711ZM1300 -711L1300 -711Q1300 -974 1169 -1124Q1037 -1274 797 -1274L797 -1274Q555 -1274 423 -1126Q291 -978 291 -711L291 -711Q291 -446 425 -290Q558 -135 795 -135L795 -135Q1039 -135 1170 -285Q1300 -436 1300 -711Z"], "P": [1366, "M1258 -985L1258 -985Q1258 -785 1128 -667Q997 -549 773 -549L773 -549L359 -549L359 0L168 0L168 -1409L761 -1409Q998 -1409 1128 -1298Q1258 -1187 1258 -985ZM1066 -983L1066 -983Q1066 -1256 738 -1256L738 -1256L359 -1256L359 -700L746 -700Q1066 -700 1066 -983Z"], "Q": [1593, "M1495 -711L1495 -711Q1495 -413 1345 -221Q1195 -29 928 6L928 6Q969 132 1036 188Q1102 244 1204 244L1204 244Q1259 244 1319 231L1319 231L1319 365Q1226 387 1141 387L1141 387Q990 387 893 302Q795 216 733 16L733 16Q535 6 392 -84Q248 -175 173 -336Q97 -498 97 -711L97 -711Q97 -1049 282 -1239Q467 -1430 797 -1430L797 -1430Q1012 -1430 1170 -1344Q1328 -1259 1412 -1096Q1495 -933 1495 -711ZM1300 -711L1300 -711Q1300 -974 1169 -1124Q1037 -1274 797 -1274L797 -1274Q555 -1274 423 -1126Q291 -978 291 -711L291 -711Q291 -446 425 -290Q558 -135 795 -135L795 -135Q1039 -135 1170 -285Q1300 -436 1300 -711Z"], "R": [1479, "M1384 0L1164 0L798 -585L359 -585L359 0L168 0L168 -1409L831 -1409Q1069 -1409 1199 -1302Q1328 -1196 1328 -1006L1328 -1006Q1328 -849 1237 -742Q1145 -635 984 -607L984 -607L1384 0ZM1136 -1004L1136 -1004Q1136 -1127 1053 -1191Q969 -1256 812 -1256L812 -1256L359 -1256L359 -736L820 -736Q971 -736 1054 -806Q1136 -877 1136 -1004Z"], "S": [1366, "M1272 -389L1272 -389Q1272 -194 1120 -87Q967 20 690 20L690 20Q175 20 93 -338L93 -338L278 -375Q310 -248 414 -188Q518 -129 697 -129L697 -129Q882 -129 983 -192Q1083 -256 1083 -379L1083 -379Q1083 -448 1052 -491Q1020 -534 963 -562Q906 -590 827 -609Q748 -628 652 -650L652 -650Q485 -687 399 -724Q312 -761 262 -806Q212 -852 186 -913Q159 -974 159 -1053L159 -1053Q159 -1234 298 -1332Q436 -1430 694 -1430L694 -1430Q934 -1430 1061 -1356Q1188 -1283 1239 -1106L1239 -1106L1051 -1073Q1020 -1185 933 -1235Q846 -1286 692 -1286L692 -1286Q523 -1286 434 -1230Q345 -1174 345 -1063L345 -1063Q345 -998 380 -955Q414 -913 479 -883Q544 -854 738 -811L738 -811Q803 -796 868 -780Q932 -765 991 -743Q1050 -722 1102 -693Q1153 -664 1191 -622Q1229 -580 1251 -523Q1272 -466 1272 -389Z"], "T": [1251, "M1204 -1253L720 -1253L720 0L530 0L530 -1253L46 -1253L46 -1409L1204 -1409L1204 -1253Z"], "U": [1479, "M731 20L731 20Q558 20 429 -43Q300 -106 229 -226Q158 -346 158 -512L158 -512L158 -1409L349 -1409L349 -528Q349 -335 447 -235Q545 -135 730 -135L730 -135Q920 -135 1026 -238Q1131 -342 1131 -541L1131 -541L1131 -1409L1321 -1409L1321 -530Q1321 -359 1249 -235Q1176 -111 1044 -45Q911 20 731 20Z"], "V": [1366, "M1357 -1409L782 0L584 0L9 -1409L210 -1409L600 -417L684 -168L768 -417L1156 -1409L1357 -1409Z"], "W": [1933, "M1926 -1409L1511 0L1283 0L1039 -895Q1015 -979 969 -1196L969 -1196Q943 -1080 925 -1002Q907 -924 652 0L652 0L424 0L9 -1409L208 -1409L461 -514Q506 -346 544 -168L544 -168Q568 -278 600 -408Q631 -538 877 -1409L877 -1409L1060 -1409L1305 -532Q1361 -317 1393 -168L1393 -168L1402 -203Q1429 -318 1446 -390Q1463 -463 1727 -1409L1727 -1409L1926 -1409Z"], "X": [1366, "M1323 0L1112 0L689 -616L257 0L46 0L582 -732L87 -1409L298 -1409L690 -856L1071 -1409L1282 -1409L800 -739L1323 0Z"], "Y": [1366, "M1321 -1409L777 -584L777 0L587 0L587 -584L45 -1409L255 -1409L684 -738L1111 -1409L1321 -1409Z"], "Z": [1251, "M1187 -156L1187 0L65 0L65 -143L923 -1253L138 -1253L138 -1409L1140 -1409L1140 -1270L282 -156L1187 -156Z"], "[": [569, "M553 425L146 425L146 -1484L553 -1484L553 -1355L320 -1355L320 296L553 296L553 425Z"], "\\": [569, "M569 20L407 20L0 -1484L158 -1484L569 20Z"], "]": [569, "M423 425L16 425L16 296L249 296L249 -1355L16 -1355L16 -1484L423 -1484L423 425Z"], "^": [961, "M951 -673L787 -673L478 -1306L172 -673L10 -673L378 -1409L581 -1409L951 -673Z"], "_": [1139, "M1162 407L-31 407L-31 277L1162 277L1162 407Z"], "`": [682, "M530 -1201L436 -1201L106 -1479L106 -1508L313 -1508L530 -1221L530 -1201Z"], "a": [1139, "M414 20L414 20Q251 20 169 -66Q87 -152 87 -302L87 -302Q87 -470 198 -560Q308 -650 554 -656L554 -656L797 -660L797 -719Q797 -851 741 -908Q685 -965 565 -965L565 -965Q444 -965 389 -924Q334 -883 323 -793L323 -793L135 -810Q181 -1102 569 -1102L569 -1102Q773 -1102 876 -1008Q979 -915 979 -738L979 -738L979 -272Q979 -192 1000 -151Q1021 -111 1080 -111L1080 -111Q1106 -111 1139 -118L1139 -118L1139 -6Q1071 10 1000 10L1000 10Q900 10 855 -42Q809 -95 803 -207L803 -207L797 -207Q728 -83 637 -31Q545 20 414 20ZM455 -115L455 -115Q554 -115 631 -160Q708 -205 753 -283Q797 -362 797 -445L797 -445L797 -534L600 -530Q473 -528 408 -504Q342 -480 307 -430Q272 -380 272 -299L272 -299Q272 -211 320 -163Q367 -115 455 -115Z"], "b": [1139, "M1053 -546L1053 -546Q1053 20 655 20L655 20Q532 20 451 -24Q369 -69 318 -168L318 -168L316 -168Q316 -137 312 -73Q308 -10 306 0L306 0L132 0Q138 -54 138 -223L138 -223L138 -1484L318 -1484L318 -1061Q318 -996 314 -908L314 -908L318 -908Q368 -1012 451 -1057Q533 -1102 655 -1102L655 -1102Q860 -1102 957 -964Q1053 -826 1053 -546ZM864 -540L864 -540Q864 -767 804 -865Q744 -963 609 -963L609 -963Q457 -963 388 -859Q318 -755 318 -529L318 -529Q318 -316 386 -214Q454 -113 607 -113L607 -113Q743 -113 804 -213Q864 -314 864 -540Z"], "c": [1024, "M275 -546L275 -546Q275 -330 343 -226Q411 -122 548 -122L548 -122Q644 -122 709 -174Q773 -226 788 -334L788 -334L970 -322Q949 -166 837 -73Q725 20 553 20L553 20Q326 20 207 -123Q87 -267 87 -542L87 -542Q87 -815 207 -958Q327 -1102 551 -1102L551 -1102Q717 -1102 827 -1016Q936 -930 964 -779L964 -779L779 -765Q765 -855 708 -908Q651 -961 546 -961L546 -961Q403 -961 339 -866Q275 -771 275 -546Z"], "d": [1139, "M825 -174L821 -174Q771 -70 689 -25Q606 20 484 20L484 20Q279 20 183 -118Q86 -256 86 -536L86 -536Q86 -1102 484 -1102L484 -1102Q607 -1102 689 -1057Q771 -1012 821 -914L821 -914L823 -914L821 -1035L821 -1484L1001 -1484L1001 -223Q1001 -54 1007 0L1007 0L835 0Q832 -16 829 -74Q825 -132 825 -174L825 -174ZM275 -542L275 -542Q275 -315 335 -217Q395 -119 530 -119L530 -119Q683 -119 752 -225Q821 -331 821 -554L821 -554Q821 -769 752 -869Q683 -969 532 -969L532 -969Q396 -969 336 -868Q275 -768 275 -542Z"], "e": [1139, "M1048 -503L276 -503Q276 -317 353 -216Q430 -115 578 -115L578 -115Q695 -115 766 -162Q836 -209 861 -281L861 -281L1019 -236Q922 20 578 20L578 20Q338 20 213 -123Q87 -266 87 -548L87 -548Q87 -816 213 -959Q338 -1102 571 -1102L571 -1102Q1048 -1102 1048 -527L1048 -527L1048 -503ZM278 -641L862 -641Q847 -812 775 -890Q703 -969 568 -969L568 -969Q437 -969 361 -881Q284 -794 278 -641L278 -641Z"], "f": [569, "M572 -951L361 -951L361 0L181 0L181 -951L29 -951L29 -1082L181 -1082L181 -1204Q181 -1352 246 -1417Q311 -1482 445 -1482L445 -1482Q520 -1482 572 -1470L572 -1470L572 -1333Q527 -1341 492 -1341L492 -1341Q423 -1341 392 -1306Q361 -1271 361 -1179L361 -1179L361 -1082L572 -1082L572 -951Z"], "g": [1139, "M548 425L548 425Q371 425 266 356Q161 286 131 158L131 158L312 132Q330 207 392 248Q453 288 553 288L553 288Q822 288 822 -27L822 -27L822 -201L820 -201Q769 -97 680 -44Q591 8 472 8L472 8Q273 8 180 -124Q86 -256 86 -539L86 -539Q86 -826 187 -962Q287 -1099 492 -1099L492 -1099Q607 -1099 692 -1046Q776 -994 822 -897L822 -897L824 -897Q824 -927 828 -1001Q832 -1075 836 -1082L836 -1082L1007 -1082Q1001 -1028 1001 -858L1001 -858L1001 -31Q1001 425 548 425ZM822 -541L822 -541Q822 -673 786 -768Q750 -864 685 -914Q619 -965 536 -965L536 -965Q398 -965 335 -865Q272 -765 272 -541L272 -541Q272 -319 331 -222Q390 -125 533 -125L533 -125Q618 -125 684 -175Q750 -225 786 -318Q822 -412 822 -541Z"], "h": [1139, "M314 -897L317 -897Q375 -1003 457 -1052Q538 -1102 663 -1102L663 -1102Q839 -1102 923 -1014Q1006 -927 1006 -721L1006 -721L1006 0L825 0L825 -686Q825 -800 804 -855Q783 -911 735 -937Q687 -963 602 -963L602 -963Q475 -963 399 -875Q322 -787 322 -638L322 -638L322 0L142 0L142 -1484L322 -1484L322 -1098Q322 -1037 319 -972Q315 -907 314 -897L314 -897Z"], "i": [455, "M317 -1312L137 -1312L137 -1484L317 -1484L317 -1312ZM317 0L137 0L137 -1082L317 -1082L317 0Z"], "j": [455, "M317 -1312L137 -1312L137 -1484L317 -1484L317 -1312ZM317 -1082L317 134Q317 287 257 356Q197 425 77 425L77 425Q0 425 -50 416L-50 416L-50 277L12 283Q81 283 109 247Q137 211 137 107L137 107L137 -1082L317 -1082Z"], "k": [1024, "M1027 0L816 0L450 -494L318 -385L318 0L138 0L138 -1484L318 -1484L318 -557L793 -1082L1004 -1082L565 -617L1027 0Z"], "l": [455, "M318 0L138 0L138 -1484L318 -1484L318 0Z"], "m": [1706, "M946 0L768 0L768 -686Q768 -843 725 -903Q682 -963 570 -963L570 -963Q455 -963 388 -875Q321 -787 321 -627L321 -627L321 0L142 0L142 -851Q142 -1040 136 -1082L136 -1082L306 -1082Q307 -1077 308 -1055Q309 -1033 311 -1004Q312 -976 314 -897L314 -897L317 -897Q375 -1012 450 -1057Q525 -1102 633 -1102L633 -1102Q756 -1102 828 -1053Q899 -1004 927 -897L927 -897L930 -897Q986 -1006 1066 -1054Q1145 -1102 1258 -1102L1258 -1102Q1422 -1102 1497 -1013Q1571 -924 1571 -721L1571 -721L1571 0L1393 0L1393 -686Q1393 -843 1350 -903Q1307 -963 1195 -963L1195 -963Q1077 -963 1012 -875Q946 -788 946 -627L946 -627L946 0Z"], "n": [1139, "M1006 0L825 0L825 -686Q825 -793 804 -852Q783 -911 737 -937Q691 -963 602 -963L602 -963Q472 -963 397 -874Q322 -785 322 -627L322 -627L322 0L142 0L142 -851Q142 -1040 136 -1082L136 -1082L306 -1082Q307 -1077 308 -1055Q309 -1033 311 -1004Q312 -976 314 -897L314 -897L317 -897Q379 -1009 461 -1055Q542 -1102 663 -1102L663 -1102Q841 -1102 924 -1013Q1006 -925 1006 -721L1006 -721L1006 0Z"], "o": [1139, "M1053 -542L1053 -542Q1053 -258 928 -119Q803 20 565 20L565 20Q328 20 207 -124Q86 -269 86 -542L86 -542Q86 -1102 571 -1102L571 -1102Q819 -1102 936 -965Q1053 -829 1053 -542ZM864 -542L864 -542Q864 -766 798 -867Q731 -969 574 -969L574 -969Q416 -969 346 -865Q275 -762 275 -542L275 -542Q275 -328 345 -220Q414 -113 563 -113L563 -113Q725 -113 795 -217Q864 -321 864 -542Z"], "p": [1139, "M1053 -546L1053 -546Q1053 20 655 20L655 20Q405 20 319 -168L319 -168L314 -168Q318 -160 318 2L318 2L318 425L138 425L138 -861Q138 -1028 132 -1082L132 -1082L306 -1082Q307 -1078 309 -1053Q311 -1029 314 -978Q316 -927 316 -908L316 -908L320 -908Q368 -1008 447 -1054Q526 -1101 655 -1101L655 -1101Q855 -1101 954 -967Q1053 -833 1053 -546ZM864 -542L864 -542Q864 -768 803 -865Q742 -962 609 -962L609 -962Q502 -962 442 -917Q381 -872 350 -776Q318 -681 318 -528L318 -528Q318 -315 386 -214Q454 -113 607 -113L607 -113Q741 -113 803 -211Q864 -310 864 -542Z"], "q": [1139, "M484 20L484 20Q278 20 182 -119Q86 -258 86 -536L86 -536Q86 -1102 484 -1102L484 -1102Q607 -1102 687 -1058Q767 -1015 821 -914L821 -914L823 -914Q823 -944 827 -1017Q831 -1091 835 -1096L835 -1096L1008 -1096Q1001 -1037 1001 -801L1001 -801L1001 425L821 425L821 -14L825 -178L823 -178Q769 -71 690 -25Q611 20 484 20ZM821 -554L821 -554Q821 -765 752 -867Q683 -969 532 -969L532 -969Q395 -969 335 -867Q275 -765 275 -542L275 -542Q275 -315 336 -217Q396 -119 530 -119L530 -119Q683 -119 752 -228Q821 -337 821 -554Z"], "r": [682, "M322 0L142 0L142 -830Q142 -944 136 -1082L136 -1082L306 -1082Q314 -898 314 -861L314 -861L318 -861Q361 -1000 417 -1051Q473 -1102 575 -1102L575 -1102Q611 -1102 648 -1092L648 -1092L648 -927Q612 -937 552 -937L552 -937Q440 -937 381 -840Q322 -744 322 -564L322 -564L322 0Z"], "s": [1024, "M950 -299L950 -299Q950 -146 835 -63Q719 20 511 20L511 20Q309 20 200 -46Q90 -113 57 -254L57 -254L216 -285Q239 -198 311 -157Q383 -117 511 -117L511 -117Q648 -117 712 -159Q775 -201 775 -285L775 -285Q775 -349 731 -389Q687 -429 589 -455L589 -455L460 -489Q305 -529 240 -567Q174 -606 137 -661Q100 -716 100 -796L100 -796Q100 -944 206 -1021Q311 -1099 513 -1099L513 -1099Q692 -1099 798 -1036Q903 -973 931 -834L931 -834L769 -814Q754 -886 689 -924Q623 -963 513 -963L513 -963Q391 -963 333 -926Q275 -889 275 -814L275 -814Q275 -768 299 -738Q323 -708 370 -687Q417 -666 568 -629L568 -629Q711 -593 774 -562Q837 -532 874 -495Q910 -458 930 -409Q950 -361 950 -299Z"], "t": [569, "M554 -141L554 -8Q465 16 372 16L372 16Q156 16 156 -229L156 -229L156 -951L31 -951L31 -1082L163 -1082L216 -1324L336 -1324L336 -1082L536 -1082L536 -951L336 -951L336 -268Q336 -190 362 -158Q387 -127 450 -127L450 -127Q486 -127 554 -141L554 -141Z"], "u": [1139, "M133 -1082L314 -1082L314 -396Q314 -289 335 -230Q356 -171 402 -145Q448 -119 537 -119L537 -119Q667 -119 742 -208Q817 -297 817 -455L817 -455L817 -1082L997 -1082L997 -231Q997 -42 1003 0L1003 0L833 0Q832 -5 831 -27Q830 -49 829 -77Q827 -106 825 -185L825 -185L822 -185Q760 -73 679 -26Q597 20 476 20L476 20Q298 20 216 -68Q133 -157 133 -361L133 -361L133 -1082Z"], "v": [1024, "M1017 -1082L613 0L400 0L7 -1082L199 -1082L437 -378Q450 -338 506 -141L506 -141L541 -258L580 -376L826 -1082L1017 -1082Z"], "w": [1479, "M1484 -1082L1174 0L965 0L776 -765L740 -934Q731 -889 712 -804Q693 -720 508 0L508 0L300 0L-3 -1082L175 -1082L358 -347Q365 -323 401 -149L401 -149L418 -223L644 -1082L837 -1082L1026 -339L1072 -149L1103 -288L1308 -1082L1484 -1082Z"], "x": [1024, "M1002 0L801 0L510 -444L217 0L23 0L408 -556L41 -1082L240 -1082L510 -661L778 -1082L979 -1082L612 -558L1002 0Z"], "y": [1024, "M191 425L191 425Q117 425 67 414L67 414L67 279Q105 285 151 285L151 285Q319 285 417 38L417 38L434 -5L5 -1082L197 -1082L425 -484Q430 -470 437 -450Q444 -431 482 -320Q520 -209 523 -196L523 -196L593 -393L830 -1082L1020 -1082L604 0Q537 173 479 258Q421 342 351 384Q280 425 191 425Z"], "z": [1024, "M922 0L83 0L83 -137L688 -943L117 -943L117 -1082L901 -1082L901 -945L295 -139L922 -139L922 0Z"], "{": [684, "M648 425L513 425Q386 425 318 348Q249 271 249 132L249 132L249 -229Q249 -346 197 -403Q144 -461 34 -466L34 -466L34 -593Q143 -597 196 -654Q249 -712 249 -829L249 -829L249 -1191Q249 -1332 316 -1408Q382 -1484 513 -1484L513 -1484L648 -1484L648 -1355L585 -1355Q494 -1355 456 -1301Q417 -1248 417 -1140L417 -1140L417 -784Q417 -690 364 -621Q311 -553 223 -532L223 -532L223 -530Q312 -509 365 -441Q417 -373 417 -276L417 -276L417 81Q417 187 456 242Q494 296 585 296L585 296L648 296L648 425Z"], "|": [532, "M349 434L183 434L183 -1484L349 -1484L349 434Z"], "}": [684, "M34 296L94 296Q185 296 225 242Q264 187 264 81L264 81L264 -276Q264 -374 316 -442Q368 -510 457 -530L457 -530L457 -532Q371 -552 318 -619Q264 -687 264 -784L264 -784L264 -1140Q264 -1248 225 -1301Q185 -1355 94 -1355L94 -1355L34 -1355L34 -1484L166 -1484Q297 -1484 364 -1408Q430 -1332 430 -1191L430 -1191L430 -829Q430 -713 483 -655Q536 -597 647 -593L647 -593L647 -466Q535 -462 483 -404Q430 -346 430 -229L430 -229L430 132Q430 270 362 348Q293 425 166 425L166 425L34 425L34 296Z"], "~": [1196, "M844 -553L844 -553Q775 -553 703 -575Q630 -597 557 -623L557 -623Q428 -668 340 -668L340 -668Q273 -668 215 -647Q157 -627 92 -580L92 -580L92 -723Q203 -807 355 -807L355 -807Q407 -807 471 -794Q534 -781 664 -735L664 -735Q695 -723 755 -706Q815 -690 860 -690L860 -690Q990 -690 1104 -782L1104 -782L1104 -633Q1046 -591 988 -572Q929 -553 844 -553Z"], "\xE4": [1139, "M414 20L414 20Q251 20 169 -66Q87 -152 87 -302L87 -302Q87 -470 198 -560Q308 -650 554 -656L554 -656L797 -660L797 -719Q797 -851 741 -908Q685 -965 565 -965L565 -965Q444 -965 389 -924Q334 -883 323 -793L323 -793L135 -810Q181 -1102 569 -1102L569 -1102Q773 -1102 876 -1008Q979 -915 979 -738L979 -738L979 -272Q979 -192 1000 -151Q1021 -111 1080 -111L1080 -111Q1106 -111 1139 -118L1139 -118L1139 -6Q1071 10 1000 10L1000 10Q900 10 855 -42Q809 -95 803 -207L803 -207L797 -207Q728 -83 637 -31Q545 20 414 20ZM455 -115L455 -115Q554 -115 631 -160Q708 -205 753 -283Q797 -362 797 -445L797 -445L797 -534L600 -530Q473 -528 408 -504Q342 -480 307 -430Q272 -380 272 -299L272 -299Q272 -211 320 -163Q367 -115 455 -115ZM837 -1219L674 -1219L674 -1403L837 -1403L837 -1219ZM445 -1219L280 -1219L280 -1403L445 -1403L445 -1219Z"], "\xF6": [1139, "M1053 -542L1053 -542Q1053 -258 928 -119Q803 20 565 20L565 20Q328 20 207 -124Q86 -269 86 -542L86 -542Q86 -1102 571 -1102L571 -1102Q819 -1102 936 -965Q1053 -829 1053 -542ZM864 -542L864 -542Q864 -766 798 -867Q731 -969 574 -969L574 -969Q416 -969 346 -865Q275 -762 275 -542L275 -542Q275 -328 345 -220Q414 -113 563 -113L563 -113Q725 -113 795 -217Q864 -321 864 -542ZM852 -1219L689 -1219L689 -1403L852 -1403L852 -1219ZM460 -1219L295 -1219L295 -1403L460 -1403L460 -1219Z"], "\xE5": [1139, "M414 20L414 20Q251 20 169 -66Q87 -152 87 -302L87 -302Q87 -470 198 -560Q308 -650 554 -656L554 -656L797 -660L797 -719Q797 -851 741 -908Q685 -965 565 -965L565 -965Q444 -965 389 -924Q334 -883 323 -793L323 -793L135 -810Q181 -1102 569 -1102L569 -1102Q773 -1102 876 -1008Q979 -915 979 -738L979 -738L979 -272Q979 -192 1000 -151Q1021 -111 1080 -111L1080 -111Q1106 -111 1139 -118L1139 -118L1139 -6Q1071 10 1000 10L1000 10Q900 10 855 -42Q809 -95 803 -207L803 -207L797 -207Q728 -83 637 -31Q545 20 414 20ZM455 -115L455 -115Q554 -115 631 -160Q708 -205 753 -283Q797 -362 797 -445L797 -445L797 -534L600 -530Q473 -528 408 -504Q342 -480 307 -430Q272 -380 272 -299L272 -299Q272 -211 320 -163Q367 -115 455 -115ZM799 -1410L799 -1410Q799 -1310 728 -1239Q657 -1168 557 -1168L557 -1168Q457 -1168 386 -1239Q315 -1310 315 -1410L315 -1410Q315 -1511 386 -1581Q457 -1651 557 -1651L557 -1651Q656 -1651 728 -1580Q799 -1510 799 -1410ZM691 -1410L691 -1410Q691 -1466 652 -1505Q613 -1544 557 -1544L557 -1544Q500 -1544 461 -1505Q422 -1466 422 -1410L422 -1410Q422 -1355 460 -1314Q498 -1273 557 -1273L557 -1273Q615 -1273 653 -1313Q691 -1354 691 -1410Z"], "\xFC": [1139, "M139 -1082L320 -1082L320 -396Q320 -289 341 -230Q362 -171 408 -145Q454 -119 543 -119L543 -119Q673 -119 748 -208Q823 -297 823 -455L823 -455L823 -1082L1003 -1082L1003 -231Q1003 -42 1009 0L1009 0L839 0Q838 -5 837 -27Q836 -49 835 -77Q833 -106 831 -185L831 -185L828 -185Q766 -73 685 -26Q603 20 482 20L482 20Q304 20 222 -68Q139 -157 139 -361L139 -361L139 -1082ZM839 -1219L676 -1219L676 -1403L839 -1403L839 -1219ZM447 -1219L282 -1219L282 -1403L447 -1403L447 -1219Z"], "\xF5": [1139, "M1053 -542L1053 -542Q1053 -258 928 -119Q803 20 565 20L565 20Q328 20 207 -124Q86 -269 86 -542L86 -542Q86 -1102 571 -1102L571 -1102Q819 -1102 936 -965Q1053 -829 1053 -542ZM864 -542L864 -542Q864 -766 798 -867Q731 -969 574 -969L574 -969Q416 -969 346 -865Q275 -762 275 -542L275 -542Q275 -328 345 -220Q414 -113 563 -113L563 -113Q725 -113 795 -217Q864 -321 864 -542ZM739 -1201L739 -1201Q697 -1201 655 -1219Q613 -1238 574 -1260Q535 -1283 500 -1301Q464 -1320 433 -1320L433 -1320Q378 -1320 351 -1289Q324 -1258 315 -1201L315 -1201L224 -1201Q235 -1303 259 -1355Q283 -1408 324 -1438Q364 -1469 427 -1469L427 -1469Q471 -1469 513 -1450Q555 -1432 594 -1409Q633 -1387 668 -1368Q702 -1350 732 -1350L732 -1350Q832 -1350 849 -1469L849 -1469L941 -1469Q924 -1321 874 -1261Q824 -1201 739 -1201Z"], "\xC4": [1366, "M1362 0L1167 0L1006 -412L364 -412L202 0L4 0L579 -1409L796 -1409L1362 0ZM712 -1182L685 -1265L676 -1237Q651 -1154 602 -1024L602 -1024L422 -561L949 -561L768 -1026Q740 -1095 712 -1182L712 -1182ZM966 -1530L803 -1530L803 -1714L966 -1714L966 -1530ZM574 -1530L409 -1530L409 -1714L574 -1714L574 -1530Z"], "\xD6": [1593, "M1495 -711L1495 -711Q1495 -490 1411 -324Q1326 -158 1168 -69Q1010 20 795 20L795 20Q578 20 421 -68Q263 -156 180 -322Q97 -489 97 -711L97 -711Q97 -1049 282 -1239Q467 -1430 797 -1430L797 -1430Q1012 -1430 1170 -1344Q1328 -1259 1412 -1096Q1495 -933 1495 -711ZM1300 -711L1300 -711Q1300 -974 1169 -1124Q1037 -1274 797 -1274L797 -1274Q555 -1274 423 -1126Q291 -978 291 -711L291 -711Q291 -446 425 -290Q558 -135 795 -135L795 -135Q1039 -135 1170 -285Q1300 -436 1300 -711ZM1073 -1530L910 -1530L910 -1714L1073 -1714L1073 -1530ZM681 -1530L516 -1530L516 -1714L681 -1714L681 -1530Z"], "\xC5": [1366, "M1362 0L1167 0L1006 -412L364 -412L202 0L4 0L579 -1409L796 -1409L1362 0ZM712 -1182L685 -1265L676 -1237Q651 -1154 602 -1024L602 -1024L422 -561L949 -561L768 -1026Q740 -1095 712 -1182L712 -1182ZM928 -1546L928 -1546Q928 -1446 857 -1375Q786 -1304 686 -1304L686 -1304Q586 -1304 515 -1375Q444 -1446 444 -1546L444 -1546Q444 -1647 515 -1717Q586 -1787 686 -1787L686 -1787Q785 -1787 857 -1716Q928 -1646 928 -1546ZM820 -1546L820 -1546Q820 -1602 781 -1641Q742 -1680 686 -1680L686 -1680Q629 -1680 590 -1641Q551 -1602 551 -1546L551 -1546Q551 -1491 589 -1450Q627 -1409 686 -1409L686 -1409Q744 -1409 782 -1449Q820 -1490 820 -1546Z"], "\xDC": [1479, "M731 20L731 20Q558 20 429 -43Q300 -106 229 -226Q158 -346 158 -512L158 -512L158 -1409L349 -1409L349 -528Q349 -335 447 -235Q545 -135 730 -135L730 -135Q920 -135 1026 -238Q1131 -342 1131 -541L1131 -541L1131 -1409L1321 -1409L1321 -530Q1321 -359 1249 -235Q1176 -111 1044 -45Q911 20 731 20ZM1016 -1530L853 -1530L853 -1714L1016 -1714L1016 -1530ZM624 -1530L459 -1530L459 -1714L624 -1714L624 -1530Z"], "\xD5": [1593, "M1495 -711L1495 -711Q1495 -490 1411 -324Q1326 -158 1168 -69Q1010 20 795 20L795 20Q578 20 421 -68Q263 -156 180 -322Q97 -489 97 -711L97 -711Q97 -1049 282 -1239Q467 -1430 797 -1430L797 -1430Q1012 -1430 1170 -1344Q1328 -1259 1412 -1096Q1495 -933 1495 -711ZM1300 -711L1300 -711Q1300 -974 1169 -1124Q1037 -1274 797 -1274L797 -1274Q555 -1274 423 -1126Q291 -978 291 -711L291 -711Q291 -446 425 -290Q558 -135 795 -135L795 -135Q1039 -135 1170 -285Q1300 -436 1300 -711ZM941 -1530L941 -1530Q899 -1530 857 -1548Q815 -1567 776 -1589Q737 -1612 702 -1630Q666 -1649 635 -1649L635 -1649Q580 -1649 553 -1618Q526 -1587 517 -1530L517 -1530L426 -1530Q437 -1632 461 -1684Q485 -1737 526 -1767Q566 -1798 629 -1798L629 -1798Q673 -1798 715 -1779Q757 -1761 796 -1738Q835 -1716 870 -1697Q904 -1679 934 -1679L934 -1679Q1034 -1679 1051 -1798L1051 -1798L1143 -1798Q1126 -1650 1076 -1590Q1026 -1530 941 -1530Z"], "\u0161": [1024, "M950 -299L950 -299Q950 -146 835 -63Q719 20 511 20L511 20Q309 20 200 -46Q90 -113 57 -254L57 -254L216 -285Q239 -198 311 -157Q383 -117 511 -117L511 -117Q648 -117 712 -159Q775 -201 775 -285L775 -285Q775 -349 731 -389Q687 -429 589 -455L589 -455L460 -489Q305 -529 240 -567Q174 -606 137 -661Q100 -716 100 -796L100 -796Q100 -944 206 -1021Q311 -1099 513 -1099L513 -1099Q692 -1099 798 -1036Q903 -973 931 -834L931 -834L769 -814Q754 -886 689 -924Q623 -963 513 -963L513 -963Q391 -963 333 -926Q275 -889 275 -814L275 -814Q275 -768 299 -738Q323 -708 370 -687Q417 -666 568 -629L568 -629Q711 -593 774 -562Q837 -532 874 -495Q910 -458 930 -409Q950 -361 950 -299ZM835 -1471L611 -1201L407 -1201L173 -1471L173 -1491L277 -1491L509 -1322L511 -1322L730 -1491L835 -1491L835 -1471Z"], "\u017E": [1024, "M922 0L83 0L83 -137L688 -943L117 -943L117 -1082L901 -1082L901 -945L295 -139L922 -139L922 0ZM818 -1471L594 -1201L390 -1201L156 -1471L156 -1491L260 -1491L492 -1322L494 -1322L713 -1491L818 -1491L818 -1471Z"], "\u0160": [1366, "M1272 -389L1272 -389Q1272 -194 1120 -87Q967 20 690 20L690 20Q175 20 93 -338L93 -338L278 -375Q310 -248 414 -188Q518 -129 697 -129L697 -129Q882 -129 983 -192Q1083 -256 1083 -379L1083 -379Q1083 -448 1052 -491Q1020 -534 963 -562Q906 -590 827 -609Q748 -628 652 -650L652 -650Q485 -687 399 -724Q312 -761 262 -806Q212 -852 186 -913Q159 -974 159 -1053L159 -1053Q159 -1234 298 -1332Q436 -1430 694 -1430L694 -1430Q934 -1430 1061 -1356Q1188 -1283 1239 -1106L1239 -1106L1051 -1073Q1020 -1185 933 -1235Q846 -1286 692 -1286L692 -1286Q523 -1286 434 -1230Q345 -1174 345 -1063L345 -1063Q345 -998 380 -955Q414 -913 479 -883Q544 -854 738 -811L738 -811Q803 -796 868 -780Q932 -765 991 -743Q1050 -722 1102 -693Q1153 -664 1191 -622Q1229 -580 1251 -523Q1272 -466 1272 -389ZM1033 -1769L809 -1530L605 -1530L371 -1769L371 -1790L475 -1790L707 -1651L709 -1651L928 -1790L1033 -1790L1033 -1769Z"], "\u017D": [1251, "M1187 -156L1187 0L65 0L65 -143L923 -1253L138 -1253L138 -1409L1140 -1409L1140 -1270L282 -156L1187 -156ZM974 -1769L750 -1530L546 -1530L312 -1769L312 -1790L416 -1790L648 -1651L650 -1651L869 -1790L974 -1790L974 -1769Z"], "\u2212": [1196, "M1096 -608L101 -608L101 -754L1096 -754L1096 -608Z"], "\u2026": [2048, "M1770 0L1576 0L1576 -219L1770 -219L1770 0ZM1121 0L929 0L929 -219L1121 -219L1121 0ZM473 0L278 0L278 -219L473 -219L473 0Z"], "\xB0": [819, "M696 -1145L696 -1145Q696 -1026 612 -943Q527 -860 409 -860L409 -860Q291 -860 207 -944Q122 -1028 122 -1145L122 -1145Q122 -1262 206 -1346Q289 -1430 409 -1430L409 -1430Q529 -1430 613 -1347Q696 -1264 696 -1145ZM587 -1145L587 -1145Q587 -1221 536 -1273Q484 -1325 409 -1325L409 -1325Q334 -1325 283 -1272Q231 -1219 231 -1145L231 -1145Q231 -1071 284 -1018Q336 -965 409 -965L409 -965Q483 -965 535 -1017Q587 -1070 587 -1145Z"], "\u20AC": [1139, "M691 -126L691 -126Q791 -126 851 -176Q911 -226 925 -317L925 -317L1110 -303Q1080 -148 971 -64Q861 20 687 20L687 20Q470 20 344 -111Q217 -242 187 -502L187 -502L16 -502L56 -631L176 -631L173 -709L176 -795L16 -795L56 -922L185 -922Q217 -1179 341 -1304Q465 -1430 684 -1430L684 -1430Q859 -1430 969 -1345Q1078 -1261 1107 -1107L1107 -1107L922 -1093Q908 -1184 848 -1234Q787 -1284 681 -1284L681 -1284Q539 -1284 464 -1197Q388 -1110 367 -922L367 -922L813 -922L773 -795L360 -795Q357 -771 357 -709L357 -709Q357 -669 361 -631L361 -631L813 -631L773 -502L369 -502Q391 -307 472 -216Q553 -126 691 -126Z"] } }, "700": { "unitsPerEm": 2048, "glyphs": { "0": [1139, "M1055 -705L1055 -705Q1055 -348 933 -164Q810 20 565 20L565 20Q81 20 81 -705L81 -705Q81 -958 134 -1118Q187 -1278 293 -1354Q399 -1430 573 -1430L573 -1430Q823 -1430 939 -1249Q1055 -1068 1055 -705ZM773 -705L773 -705Q773 -900 754 -1008Q735 -1116 693 -1163Q651 -1210 571 -1210L571 -1210Q486 -1210 443 -1162Q399 -1115 381 -1007Q362 -900 362 -705L362 -705Q362 -512 382 -403Q401 -295 444 -248Q486 -201 567 -201L567 -201Q647 -201 691 -250Q734 -300 754 -409Q773 -518 773 -705Z"], "1": [1139, "M1082 0L129 0L129 -209L478 -209L478 -1170L140 -959L140 -1180L493 -1409L759 -1409L759 -209L1082 -209L1082 0Z"], "2": [1139, "M1057 0L71 0L71 -195Q126 -316 228 -431Q329 -546 483 -671L483 -671Q631 -791 691 -869Q750 -947 750 -1022L750 -1022Q750 -1206 565 -1206L565 -1206Q475 -1206 428 -1157Q380 -1109 366 -1012L366 -1012L83 -1028Q107 -1224 230 -1327Q352 -1430 563 -1430L563 -1430Q791 -1430 913 -1326Q1035 -1222 1035 -1034L1035 -1034Q1035 -935 996 -855Q957 -775 896 -707Q835 -640 761 -581Q686 -522 616 -466Q546 -410 489 -353Q431 -296 403 -231L403 -231L1057 -231L1057 0Z"], "3": [1139, "M1065 -391L1065 -391Q1065 -193 935 -85Q805 23 565 23L565 23Q338 23 204 -81Q70 -186 47 -383L47 -383L333 -408Q360 -205 564 -205L564 -205Q665 -205 721 -255Q777 -305 777 -408L777 -408Q777 -502 709 -552Q641 -602 507 -602L507 -602L409 -602L409 -829L501 -829Q622 -829 683 -878Q744 -928 744 -1020L744 -1020Q744 -1107 696 -1156Q647 -1206 554 -1206L554 -1206Q467 -1206 414 -1158Q360 -1110 352 -1022L352 -1022L71 -1042Q93 -1224 222 -1327Q351 -1430 559 -1430L559 -1430Q780 -1430 905 -1330Q1029 -1231 1029 -1055L1029 -1055Q1029 -923 952 -838Q874 -753 728 -725L728 -725L728 -721Q890 -702 978 -614Q1065 -527 1065 -391Z"], "4": [1139, "M1128 -287L940 -287L940 0L672 0L672 -287L31 -287L31 -498L626 -1409L940 -1409L940 -496L1128 -496L1128 -287ZM672 -496L672 -957Q672 -1011 676 -1074Q679 -1137 681 -1155L681 -1155Q655 -1099 587 -993L587 -993L260 -496L672 -496Z"], "5": [1139, "M1082 -469L1082 -469Q1082 -245 943 -112Q803 20 560 20L560 20Q348 20 221 -75Q93 -171 63 -352L63 -352L344 -375Q366 -285 422 -244Q478 -203 563 -203L563 -203Q668 -203 731 -270Q793 -337 793 -463L793 -463Q793 -574 734 -640Q675 -707 569 -707L569 -707Q452 -707 378 -616L378 -616L104 -616L153 -1409L1000 -1409L1000 -1200L408 -1200L385 -844Q487 -934 640 -934L640 -934Q841 -934 962 -809Q1082 -684 1082 -469Z"], "6": [1139, "M1065 -461L1065 -461Q1065 -236 939 -108Q813 20 591 20L591 20Q342 20 209 -154Q75 -329 75 -672L75 -672Q75 -1049 211 -1239Q346 -1430 598 -1430L598 -1430Q777 -1430 881 -1351Q984 -1272 1027 -1106L1027 -1106L762 -1069Q724 -1208 592 -1208L592 -1208Q479 -1208 415 -1095Q350 -982 350 -752L350 -752Q395 -827 475 -867Q555 -907 656 -907L656 -907Q845 -907 955 -787Q1065 -667 1065 -461ZM783 -453L783 -453Q783 -573 728 -636Q672 -700 575 -700L575 -700Q482 -700 426 -640Q370 -581 370 -483L370 -483Q370 -360 429 -279Q487 -199 582 -199L582 -199Q677 -199 730 -266Q783 -334 783 -453Z"], "7": [1139, "M1049 -1409L1049 -1186Q954 -1036 870 -895Q785 -754 722 -611Q659 -469 623 -318Q586 -168 586 0L586 0L293 0Q293 -176 339 -340Q385 -505 472 -675Q559 -846 788 -1178L788 -1178L88 -1178L88 -1409L1049 -1409Z"], "8": [1139, "M1076 -397L1076 -397Q1076 -199 945 -89Q814 20 571 20L571 20Q330 20 198 -89Q65 -198 65 -395L65 -395Q65 -530 143 -622Q221 -715 352 -737L352 -737L352 -741Q238 -766 168 -854Q98 -942 98 -1057L98 -1057Q98 -1230 221 -1330Q343 -1430 567 -1430L567 -1430Q796 -1430 919 -1332Q1041 -1235 1041 -1055L1041 -1055Q1041 -940 972 -853Q902 -766 785 -743L785 -743L785 -739Q921 -717 999 -627Q1076 -538 1076 -397ZM752 -1040L752 -1040Q752 -1140 706 -1186Q660 -1233 567 -1233L567 -1233Q385 -1233 385 -1040L385 -1040Q385 -838 569 -838L569 -838Q661 -838 707 -885Q752 -932 752 -1040ZM785 -420L785 -420Q785 -641 565 -641L565 -641Q463 -641 409 -583Q354 -525 354 -416L354 -416Q354 -292 408 -235Q462 -178 573 -178L573 -178Q682 -178 734 -235Q785 -292 785 -420Z"], "9": [1139, "M1063 -727L1063 -727Q1063 -352 926 -166Q789 20 537 20L537 20Q351 20 246 -59Q140 -139 96 -311L96 -311L360 -348Q399 -201 540 -201L540 -201Q658 -201 722 -314Q785 -427 787 -649L787 -649Q749 -574 663 -531Q576 -489 476 -489L476 -489Q290 -489 181 -615Q71 -742 71 -958L71 -958Q71 -1180 200 -1305Q328 -1430 563 -1430L563 -1430Q816 -1430 940 -1254Q1063 -1079 1063 -727ZM766 -924L766 -924Q766 -1055 709 -1132Q651 -1210 556 -1210L556 -1210Q463 -1210 410 -1142Q356 -1075 356 -956L356 -956Q356 -839 409 -768Q462 -698 557 -698L557 -698Q647 -698 707 -759Q766 -821 766 -924Z"], " ": [569, ""], "!": [682, "M487 -1409L455 -426L225 -426L193 -1409L487 -1409ZM481 0L193 0L193 -270L481 -270L481 0Z"], '"': [971, "M836 -1409L807 -898L588 -898L561 -1409L836 -1409ZM408 -1409L381 -898L162 -898L135 -1409L408 -1409Z"], "#": [1139, "M1106 -862L909 -862L840 -530L1055 -530L1055 -381L809 -381L727 0L571 0L651 -381L344 -381L264 0L111 0L190 -381L35 -381L35 -530L223 -530L293 -862L86 -862L86 -1010L324 -1010L408 -1395L561 -1395L479 -1010L786 -1010L870 -1395L1026 -1395L942 -1010L1106 -1010L1106 -862ZM756 -862L449 -862L377 -530L686 -530L756 -862Z"], "$": [1139, "M1110 -412L1110 -412Q1110 -231 989 -131Q867 -32 629 -23L629 -23L629 152L520 152L520 -20Q305 -28 185 -121Q65 -215 27 -408L27 -408L283 -455Q302 -342 359 -289Q415 -237 520 -227L520 -227L520 -618Q517 -620 505 -622Q493 -625 489 -625L489 -625Q327 -662 245 -712Q162 -763 117 -840Q72 -918 72 -1030L72 -1030Q72 -1196 187 -1287Q301 -1378 520 -1386L520 -1386L520 -1520L629 -1520L629 -1386Q760 -1381 848 -1344Q935 -1308 989 -1237Q1042 -1167 1075 -1036L1075 -1036L811 -997Q796 -1084 753 -1131Q709 -1179 629 -1190L629 -1190L629 -838L640 -836Q669 -836 817 -788Q964 -740 1037 -646Q1110 -553 1110 -412ZM520 -862L520 -1194Q334 -1180 334 -1034L334 -1034Q334 -990 350 -961Q365 -932 395 -913Q424 -894 520 -862L520 -862ZM850 -408L850 -408Q850 -458 832 -489Q814 -521 780 -541Q745 -561 629 -594L629 -594L629 -227Q850 -242 850 -408Z"], "%": [1821, "M1767 -432L1767 -432Q1767 -214 1677 -99Q1587 16 1413 16L1413 16Q1237 16 1148 -98Q1059 -212 1059 -432L1059 -432Q1059 -656 1145 -768Q1231 -881 1417 -881L1417 -881Q1597 -881 1682 -767Q1767 -654 1767 -432ZM1475 -1409L552 0L346 0L1266 -1409L1475 -1409ZM408 -1425L408 -1425Q587 -1425 674 -1312Q760 -1199 760 -977L760 -977Q760 -759 670 -643Q579 -528 403 -528L403 -528Q229 -528 140 -642Q51 -757 51 -977L51 -977Q51 -1204 137 -1314Q223 -1425 408 -1425ZM1552 -432L1552 -432Q1552 -591 1522 -659Q1491 -727 1417 -727L1417 -727Q1337 -727 1307 -658Q1276 -589 1276 -432L1276 -432Q1276 -272 1308 -206Q1340 -141 1415 -141L1415 -141Q1488 -141 1520 -209Q1552 -277 1552 -432ZM543 -977L543 -977Q543 -1134 513 -1202Q482 -1270 408 -1270L408 -1270Q328 -1270 297 -1202Q266 -1135 266 -977L266 -977Q266 -819 299 -751Q331 -684 406 -684L406 -684Q480 -684 512 -752Q543 -820 543 -977Z"], "&": [1479, "M90 -385L90 -385Q90 -520 171 -625Q252 -731 428 -813L428 -813Q354 -963 354 -1092L354 -1092Q354 -1248 452 -1332Q550 -1417 731 -1417L731 -1417Q899 -1417 997 -1337Q1094 -1257 1094 -1120L1094 -1120Q1094 -1043 1055 -981Q1016 -919 945 -866Q873 -813 702 -733L702 -733Q801 -558 946 -397L946 -397Q1050 -555 1104 -760L1104 -760L1313 -690Q1245 -457 1120 -270L1120 -270Q1206 -197 1298 -197L1298 -197Q1363 -197 1415 -213L1415 -213L1415 -10Q1360 12 1284 12L1284 12Q1198 12 1112 -19Q1025 -50 954 -109L954 -109Q784 20 575 20L575 20Q344 20 217 -86Q90 -193 90 -385ZM870 -1118L870 -1118Q870 -1175 832 -1211Q794 -1247 729 -1247L729 -1247Q652 -1247 612 -1204Q571 -1161 571 -1090L571 -1090Q571 -1003 625 -897L625 -897Q730 -942 776 -973Q821 -1004 846 -1039Q870 -1074 870 -1118ZM788 -246L788 -246Q622 -431 516 -623L516 -623Q344 -542 344 -389L344 -389Q344 -290 409 -230Q474 -170 586 -170L586 -170Q651 -170 704 -194Q756 -218 788 -246Z"], "'": [487, "M381 -1409L354 -898L135 -898L109 -1409L381 -1409Z"], "(": [682, "M680 425L399 425Q242 199 172 -26Q102 -251 102 -531L102 -531Q102 -810 172 -1034Q242 -1259 399 -1484L399 -1484L680 -1484Q522 -1256 451 -1030Q379 -804 379 -530L379 -530Q379 -257 450 -32Q521 192 680 425L680 425Z"], ")": [682, "M283 425L2 425Q162 191 233 -32Q303 -256 303 -530L303 -530Q303 -805 231 -1031Q159 -1258 2 -1484L2 -1484L283 -1484Q441 -1257 511 -1032Q580 -807 580 -531L580 -531Q580 -253 511 -28Q441 197 283 425L283 425Z"], "*": [797, "M510 -1409L492 -1135L727 -1239L795 -1042L545 -981L731 -768L547 -647L401 -899L252 -647L66 -770L256 -981L6 -1042L74 -1239L313 -1135L295 -1409L510 -1409Z"], "+": [1196, "M1113 -569L711 -569L711 -161L485 -161L485 -569L86 -569L86 -793L485 -793L485 -1201L711 -1201L711 -793L1113 -793L1113 -569Z"], ",": [569, "M432 -305L432 -66Q432 54 407 146Q381 238 324 317L324 317L139 317Q198 246 235 161Q272 76 272 0L272 0L143 0L143 -305L432 -305Z"], "-": [682, "M600 -409L80 -409L80 -653L600 -653L600 -409Z"], ".": [569, "M428 0L139 0L139 -305L428 -305L428 0Z"], "/": [569, "M263 41L20 41L311 -1484L549 -1484L263 41Z"], ":": [682, "M485 -752L197 -752L197 -1034L485 -1034L485 -752ZM485 0L197 0L197 -281L485 -281L485 0Z"], ";": [682, "M487 -752L199 -752L199 -1034L487 -1034L487 -752ZM487 -281L487 -66Q487 54 462 146Q436 238 379 317L379 317L195 317Q259 236 294 154Q328 71 328 0L328 0L199 0L199 -281L487 -281Z"], "<": [1196, "M1113 -125L86 -516L86 -838L1113 -1229L1113 -1001L280 -676L1113 -352L1113 -125Z"], "=": [1196, "M1112 -842L85 -842L85 -1065L1112 -1065L1112 -842ZM1112 -291L85 -291L85 -512L1112 -512L1112 -291Z"], ">": [1196, "M1113 -516L86 -125L86 -352L918 -676L86 -1001L86 -1229L1113 -838L1113 -516Z"], "?": [1251, "M1133 -1026L1133 -1026Q1133 -929 1090 -852Q1046 -775 927 -690L927 -690L851 -635Q783 -586 750 -536Q716 -486 713 -426L713 -426L446 -426Q452 -528 504 -608Q555 -688 655 -758L655 -758Q762 -832 806 -888Q850 -945 850 -1014L850 -1014Q850 -1102 793 -1153Q735 -1204 629 -1204L629 -1204Q528 -1204 460 -1145Q391 -1086 379 -989L379 -989L94 -1001Q121 -1204 261 -1317Q401 -1430 625 -1430L625 -1430Q862 -1430 998 -1322Q1133 -1215 1133 -1026ZM727 0L438 0L438 -270L727 -270L727 0Z"], "@": [1997, "M1878 -725L1878 -725Q1878 -543 1815 -393Q1751 -243 1639 -158Q1527 -74 1397 -74L1397 -74Q1305 -74 1256 -119Q1206 -165 1206 -246L1206 -246Q1206 -283 1212 -313L1212 -313L1206 -313Q1156 -208 1058 -141Q959 -74 856 -74L856 -74Q699 -74 613 -175Q526 -277 526 -459L526 -459Q526 -622 591 -765Q655 -908 770 -989Q884 -1071 1026 -1071L1026 -1071Q1221 -1071 1290 -897L1290 -897L1296 -897L1335 -1049L1491 -1049L1374 -543Q1337 -371 1337 -303L1337 -303Q1337 -253 1361 -232Q1384 -211 1415 -211L1415 -211Q1495 -211 1568 -280Q1641 -350 1684 -466Q1726 -583 1726 -723L1726 -723Q1726 -898 1650 -1032Q1573 -1167 1429 -1240Q1285 -1313 1094 -1313L1094 -1313Q854 -1313 671 -1208Q488 -1103 384 -905Q279 -707 279 -461L279 -461Q279 -266 359 -118Q438 29 582 105Q726 180 920 180L920 180Q1214 180 1509 25L1509 25L1571 147Q1403 242 1243 283Q1082 324 913 324L913 324Q677 324 498 229Q318 133 218 -47Q117 -228 117 -461L117 -461Q117 -744 244 -973Q370 -1202 593 -1328Q816 -1454 1092 -1454L1092 -1454Q1335 -1454 1513 -1363Q1691 -1273 1785 -1108Q1878 -943 1878 -725ZM1231 -721L1231 -721Q1231 -816 1172 -876Q1112 -936 1018 -936L1018 -936Q924 -936 850 -873Q775 -811 734 -696Q692 -582 692 -461L692 -461Q692 -347 741 -281Q789 -215 889 -215L889 -215Q955 -215 1018 -257Q1080 -299 1129 -378Q1178 -458 1205 -559Q1231 -661 1231 -721Z"], "A": [1479, "M1425 0L1133 0L1008 -360L471 -360L346 0L51 0L565 -1409L913 -1409L1425 0ZM760 -1123L739 -1192L733 -1170Q723 -1134 709 -1088Q695 -1042 537 -582L537 -582L942 -582L803 -987L760 -1123Z"], "B": [1479, "M1386 -402L1386 -402Q1386 -210 1242 -105Q1098 0 842 0L842 0L137 0L137 -1409L782 -1409Q1040 -1409 1173 -1319Q1305 -1230 1305 -1055L1305 -1055Q1305 -935 1239 -852Q1172 -770 1036 -741L1036 -741Q1207 -721 1297 -633Q1386 -546 1386 -402ZM1008 -1015L1008 -1015Q1008 -1110 948 -1150Q887 -1190 768 -1190L768 -1190L432 -1190L432 -841L770 -841Q895 -841 952 -884Q1008 -928 1008 -1015ZM1090 -425L1090 -425Q1090 -623 806 -623L806 -623L432 -623L432 -219L817 -219Q959 -219 1025 -270Q1090 -322 1090 -425Z"], "C": [1479, "M795 -212L795 -212Q1062 -212 1166 -480L1166 -480L1423 -383Q1340 -179 1180 -79Q1019 20 795 20L795 20Q455 20 270 -172Q84 -365 84 -711L84 -711Q84 -1058 263 -1244Q442 -1430 782 -1430L782 -1430Q1030 -1430 1186 -1330Q1342 -1231 1405 -1038L1405 -1038L1145 -967Q1112 -1073 1016 -1135Q919 -1198 788 -1198L788 -1198Q588 -1198 485 -1074Q381 -950 381 -711L381 -711Q381 -468 488 -340Q594 -212 795 -212Z"], "D": [1479, "M1393 -715L1393 -715Q1393 -497 1308 -334Q1222 -172 1066 -86Q909 0 707 0L707 0L137 0L137 -1409L647 -1409Q1003 -1409 1198 -1229Q1393 -1050 1393 -715ZM1096 -715L1096 -715Q1096 -942 978 -1061Q860 -1181 641 -1181L641 -1181L432 -1181L432 -228L682 -228Q872 -228 984 -359Q1096 -490 1096 -715Z"], "E": [1366, "M1286 0L137 0L137 -1409L1245 -1409L1245 -1181L432 -1181L432 -827L1184 -827L1184 -599L432 -599L432 -228L1286 -228L1286 0Z"], "F": [1251, "M1176 -1181L432 -1181L432 -745L1153 -745L1153 -517L432 -517L432 0L137 0L137 -1409L1176 -1409L1176 -1181Z"], "G": [1593, "M806 -211L806 -211Q921 -211 1029 -244Q1137 -278 1196 -330L1196 -330L1196 -525L852 -525L852 -743L1466 -743L1466 -225Q1354 -110 1175 -45Q995 20 798 20L798 20Q454 20 269 -170Q84 -361 84 -711L84 -711Q84 -1059 270 -1244Q456 -1430 805 -1430L805 -1430Q1301 -1430 1436 -1063L1436 -1063L1164 -981Q1120 -1088 1026 -1143Q932 -1198 805 -1198L805 -1198Q597 -1198 489 -1072Q381 -946 381 -711L381 -711Q381 -472 493 -341Q604 -211 806 -211Z"], "H": [1479, "M1341 0L1046 0L1046 -604L432 -604L432 0L137 0L137 -1409L432 -1409L432 -848L1046 -848L1046 -1409L1341 -1409L1341 0Z"], "I": [569, "M432 0L137 0L137 -1409L432 -1409L432 0Z"], "J": [1139, "M524 20L524 20Q305 20 188 -75Q70 -170 31 -382L31 -382L324 -425Q342 -316 391 -263Q440 -211 526 -211L526 -211Q614 -211 660 -270Q705 -329 705 -439L705 -439L705 -1178L424 -1178L424 -1409L999 -1409L999 -446Q999 -226 874 -103Q749 20 524 20Z"], "K": [1479, "M1460 0L1112 0L606 -647L432 -514L432 0L137 0L137 -1409L432 -1409L432 -770L1067 -1409L1411 -1409L809 -813L1460 0Z"], "L": [1251, "M1188 0L137 0L137 -1409L432 -1409L432 -228L1188 -228L1188 0Z"], "M": [1706, "M1569 0L1307 0L1307 -854Q1307 -883 1308 -912Q1308 -941 1317 -1161L1317 -1161Q1246 -892 1212 -786L1212 -786L958 0L748 0L494 -786L387 -1161Q399 -929 399 -854L399 -854L399 0L137 0L137 -1409L532 -1409L784 -621L806 -545L854 -356L917 -582L1176 -1409L1569 -1409L1569 0Z"], "N": [1479, "M1341 0L995 0L381 -1085Q399 -927 399 -831L399 -831L399 0L137 0L137 -1409L474 -1409L1097 -315Q1079 -466 1079 -590L1079 -590L1079 -1409L1341 -1409L1341 0Z"], "O": [1593, "M1507 -711L1507 -711Q1507 -491 1420 -324Q1333 -157 1171 -68Q1009 20 793 20L793 20Q461 20 273 -175Q84 -371 84 -711L84 -711Q84 -1050 272 -1240Q460 -1430 795 -1430L795 -1430Q1130 -1430 1319 -1238Q1507 -1046 1507 -711ZM1206 -711L1206 -711Q1206 -939 1098 -1068Q990 -1198 795 -1198L795 -1198Q597 -1198 489 -1069Q381 -941 381 -711L381 -711Q381 -479 492 -345Q602 -212 793 -212L793 -212Q991 -212 1099 -342Q1206 -472 1206 -711Z"], "P": [1366, "M1296 -963L1296 -963Q1296 -827 1234 -720Q1172 -613 1057 -554Q941 -496 782 -496L782 -496L432 -496L432 0L137 0L137 -1409L770 -1409Q1023 -1409 1160 -1292Q1296 -1176 1296 -963ZM999 -958L999 -958Q999 -1180 737 -1180L737 -1180L432 -1180L432 -723L745 -723Q867 -723 933 -783Q999 -844 999 -958Z"], "Q": [1593, "M1507 -711L1507 -711Q1507 -429 1369 -241Q1230 -54 983 -4L983 -4Q1017 95 1079 139Q1140 183 1251 183L1251 183Q1310 183 1370 173L1370 173L1368 375Q1242 403 1126 403L1126 403Q963 403 856 312Q749 221 684 10L684 10Q399 -17 242 -207Q84 -398 84 -711L84 -711Q84 -1050 272 -1240Q460 -1430 795 -1430L795 -1430Q1130 -1430 1319 -1238Q1507 -1046 1507 -711ZM1206 -711L1206 -711Q1206 -939 1098 -1068Q990 -1198 795 -1198L795 -1198Q597 -1198 489 -1069Q381 -941 381 -711L381 -711Q381 -479 491 -345Q601 -211 793 -211L793 -211Q991 -211 1099 -341Q1206 -471 1206 -711Z"], "R": [1479, "M1437 0L1105 0L778 -535L432 -535L432 0L137 0L137 -1409L841 -1409Q1093 -1409 1230 -1300Q1367 -1192 1367 -989L1367 -989Q1367 -841 1283 -733Q1199 -626 1056 -592L1056 -592L1437 0ZM1070 -977L1070 -977Q1070 -1180 810 -1180L810 -1180L432 -1180L432 -764L818 -764Q942 -764 1006 -820Q1070 -876 1070 -977Z"], "S": [1366, "M1286 -406L1286 -406Q1286 -199 1133 -89Q979 20 682 20L682 20Q411 20 257 -76Q103 -172 59 -367L59 -367L344 -414Q373 -302 457 -251Q541 -201 690 -201L690 -201Q999 -201 999 -389L999 -389Q999 -449 964 -488Q928 -527 864 -553Q799 -579 616 -616L616 -616Q458 -653 396 -675Q334 -698 284 -728Q234 -759 199 -802Q164 -845 145 -903Q125 -961 125 -1036L125 -1036Q125 -1227 269 -1328Q412 -1430 686 -1430L686 -1430Q948 -1430 1080 -1348Q1211 -1266 1249 -1077L1249 -1077L963 -1038Q941 -1129 874 -1175Q806 -1221 680 -1221L680 -1221Q412 -1221 412 -1053L412 -1053Q412 -998 441 -963Q469 -928 525 -903Q581 -879 752 -842L752 -842Q955 -799 1043 -762Q1130 -726 1181 -677Q1232 -629 1259 -561Q1286 -494 1286 -406Z"], "T": [1251, "M1229 -1181L773 -1181L773 0L478 0L478 -1181L23 -1181L23 -1409L1229 -1409L1229 -1181Z"], "U": [1479, "M723 20L723 20Q432 20 278 -122Q123 -264 123 -528L123 -528L123 -1409L418 -1409L418 -551Q418 -384 498 -297Q577 -211 731 -211L731 -211Q889 -211 974 -301Q1059 -392 1059 -561L1059 -561L1059 -1409L1354 -1409L1354 -543Q1354 -275 1189 -127Q1023 20 723 20Z"], "V": [1366, "M1352 -1409L834 0L535 0L14 -1409L322 -1409L612 -504Q639 -416 686 -238L686 -238L707 -324L758 -504L1047 -1409L1352 -1409Z"], "W": [1933, "M1931 -1409L1567 0L1217 0L1026 -815Q991 -959 967 -1116L967 -1116Q943 -985 928 -916Q913 -848 715 0L715 0L365 0L2 -1409L301 -1409L505 -499L551 -279Q579 -418 606 -544Q632 -671 805 -1409L805 -1409L1135 -1409L1313 -659Q1334 -575 1384 -279L1384 -279L1409 -395L1462 -625L1632 -1409L1931 -1409Z"], "X": [1366, "M1348 0L1038 0L684 -561L330 0L18 0L506 -741L59 -1409L371 -1409L684 -911L997 -1409L1307 -1409L879 -741L1348 0Z"], "Y": [1366, "M1333 -1409L831 -578L831 0L537 0L537 -578L35 -1409L344 -1409L682 -813L1024 -1409L1333 -1409Z"], "Z": [1251, "M1192 -231L1192 0L61 0L61 -209L823 -1178L137 -1178L137 -1409L1151 -1409L1151 -1204L389 -231L1192 -231Z"], "[": [682, "M657 425L115 425L115 -1484L657 -1484L657 -1294L381 -1294L381 234L657 234L657 425Z"], "\\": [569, "M550 41L307 41L21 -1485L259 -1485L550 41Z"], "]": [682, "M567 425L25 425L25 234L303 234L303 -1294L25 -1294L25 -1484L567 -1484L567 425Z"], "^": [1196, "M1151 -514L922 -514L596 -1266L272 -514L45 -514L436 -1409L758 -1409L1151 -514Z"], "_": [1139, "M1157 250L-20 250L-20 172L1157 172L1157 250Z"], "`": [682, "M575 -1183L406 -1183L66 -1459L66 -1502L324 -1502L575 -1214L575 -1183Z"], "a": [1139, "M393 20L393 20Q236 20 148 -65Q60 -151 60 -306L60 -306Q60 -474 170 -562Q279 -650 487 -652L487 -652L720 -656L720 -711Q720 -817 683 -868Q646 -920 562 -920L562 -920Q484 -920 448 -884Q411 -849 402 -767L402 -767L109 -781Q136 -939 254 -1020Q371 -1102 574 -1102L574 -1102Q779 -1102 890 -1001Q1001 -900 1001 -714L1001 -714L1001 -320Q1001 -229 1022 -194Q1042 -160 1090 -160L1090 -160Q1122 -160 1152 -166L1152 -166L1152 -14Q1127 -8 1107 -3Q1087 2 1067 5Q1047 8 1025 10Q1002 12 972 12L972 12Q866 12 816 -40Q765 -92 755 -193L755 -193L749 -193Q631 20 393 20ZM720 -446L720 -501L576 -499Q478 -495 437 -477Q396 -460 375 -424Q353 -388 353 -328L353 -328Q353 -251 389 -213Q424 -176 483 -176L483 -176Q549 -176 604 -212Q658 -248 689 -311Q720 -375 720 -446L720 -446Z"], "b": [1251, "M1167 -545L1167 -545Q1167 -277 1060 -128Q952 20 752 20L752 20Q637 20 553 -30Q469 -80 424 -174L424 -174L422 -174Q422 -139 418 -78Q413 -17 408 0L408 0L135 0Q143 -93 143 -247L143 -247L143 -1484L424 -1484L424 -1070L420 -894L424 -894Q519 -1102 770 -1102L770 -1102Q962 -1102 1065 -956Q1167 -811 1167 -545ZM874 -545L874 -545Q874 -729 820 -818Q766 -907 653 -907L653 -907Q539 -907 480 -811Q420 -716 420 -536L420 -536Q420 -364 479 -268Q537 -172 651 -172L651 -172Q874 -172 874 -545Z"], "c": [1139, "M594 20L594 20Q348 20 214 -126Q80 -273 80 -535L80 -535Q80 -803 215 -952Q350 -1102 598 -1102L598 -1102Q789 -1102 914 -1006Q1039 -910 1071 -741L1071 -741L788 -727Q776 -810 728 -859Q680 -909 592 -909L592 -909Q375 -909 375 -546L375 -546Q375 -172 596 -172L596 -172Q676 -172 730 -222Q784 -273 797 -373L797 -373L1079 -360Q1064 -249 1000 -162Q935 -75 830 -27Q725 20 594 20Z"], "d": [1251, "M1116 0L844 0Q840 -15 835 -75Q829 -136 829 -176L829 -176L825 -176Q734 20 479 20L479 20Q290 20 187 -127Q84 -275 84 -540L84 -540Q84 -809 193 -955Q301 -1102 500 -1102L500 -1102Q615 -1102 699 -1054Q782 -1006 827 -911L827 -911L829 -911L827 -1089L827 -1484L1108 -1484L1108 -236Q1108 -136 1116 0L1116 0ZM831 -547L831 -547Q831 -722 773 -816Q714 -911 600 -911L600 -911Q487 -911 432 -819Q377 -728 377 -540L377 -540Q377 -172 598 -172L598 -172Q709 -172 770 -269Q831 -367 831 -547Z"], "e": [1139, "M586 20L586 20Q342 20 211 -124Q80 -269 80 -546L80 -546Q80 -814 213 -958Q346 -1102 590 -1102L590 -1102Q823 -1102 946 -947Q1069 -793 1069 -495L1069 -495L1069 -487L375 -487Q375 -329 434 -248Q492 -168 600 -168L600 -168Q749 -168 788 -297L788 -297L1053 -274Q938 20 586 20ZM586 -925L586 -925Q487 -925 434 -856Q380 -787 377 -663L377 -663L797 -663Q789 -794 734 -859Q679 -925 586 -925Z"], "f": [682, "M686 -892L473 -892L473 0L193 0L193 -892L35 -892L35 -1082L193 -1082L193 -1195Q193 -1342 271 -1413Q349 -1484 508 -1484L508 -1484Q587 -1484 686 -1468L686 -1468L686 -1287Q645 -1296 604 -1296L604 -1296Q532 -1296 503 -1267Q473 -1239 473 -1167L473 -1167L473 -1082L686 -1082L686 -892Z"], "g": [1251, "M596 434L596 434Q398 434 278 359Q157 283 129 143L129 143L410 110Q425 175 475 212Q524 249 604 249L604 249Q721 249 775 177Q829 105 829 -37L829 -37L829 -94L831 -201L829 -201Q736 -2 481 -2L481 -2Q292 -2 188 -144Q84 -286 84 -550L84 -550Q84 -815 191 -959Q298 -1103 502 -1103L502 -1103Q738 -1103 829 -908L829 -908L834 -908Q834 -943 839 -1003Q843 -1063 848 -1082L848 -1082L1114 -1082Q1108 -974 1108 -832L1108 -832L1108 -33Q1108 198 977 316Q846 434 596 434ZM831 -556L831 -556Q831 -723 772 -816Q712 -910 602 -910L602 -910Q377 -910 377 -550L377 -550Q377 -197 600 -197L600 -197Q712 -197 772 -290Q831 -384 831 -556Z"], "h": [1251, "M416 -866L420 -866Q477 -990 563 -1046Q649 -1102 768 -1102L768 -1102Q940 -1102 1032 -996Q1124 -890 1124 -686L1124 -686L1124 0L844 0L844 -606Q844 -891 651 -891L651 -891Q549 -891 487 -803Q424 -716 424 -579L424 -579L424 0L143 0L143 -1484L424 -1484L424 -1079Q424 -970 416 -866L416 -866Z"], "i": [569, "M424 -1277L143 -1277L143 -1484L424 -1484L424 -1277ZM424 0L143 0L143 -1082L424 -1082L424 0Z"], "j": [569, "M425 -1277L144 -1277L144 -1484L425 -1484L425 -1277ZM138 425L138 425Q38 425 -32 416L-32 416L-32 218L19 222Q91 222 118 191Q144 159 144 60L144 60L144 -1082L425 -1082L425 128Q425 271 353 348Q280 425 138 425Z"], "k": [1139, "M1141 0L834 0L545 -490L424 -406L424 0L143 0L143 -1484L424 -1484L424 -634L810 -1082L1112 -1082L732 -660L1141 0Z"], "l": [569, "M424 0L143 0L143 -1484L424 -1484L424 0Z"], "m": [1821, "M1059 0L780 0L780 -607Q780 -892 616 -892L616 -892Q531 -892 478 -805Q424 -718 424 -580L424 -580L424 0L143 0L143 -840Q143 -927 141 -982Q138 -1038 135 -1082L135 -1082L403 -1082Q406 -1063 411 -980Q416 -898 416 -867L416 -867L420 -867Q472 -991 550 -1047Q627 -1103 735 -1103L735 -1103Q983 -1103 1036 -867L1036 -867L1042 -867Q1097 -993 1174 -1048Q1251 -1103 1370 -1103L1370 -1103Q1528 -1103 1611 -995Q1694 -888 1694 -687L1694 -687L1694 0L1415 0L1415 -607Q1415 -892 1251 -892L1251 -892Q1169 -892 1117 -812Q1064 -733 1059 -593L1059 -593L1059 0Z"], "n": [1251, "M1124 0L844 0L844 -607Q844 -892 651 -892L651 -892Q549 -892 487 -804Q424 -717 424 -580L424 -580L424 0L143 0L143 -840Q143 -927 141 -982Q138 -1038 135 -1082L135 -1082L403 -1082Q406 -1063 411 -980Q416 -898 416 -867L416 -867L420 -867Q477 -991 563 -1047Q649 -1103 768 -1103L768 -1103Q940 -1103 1032 -997Q1124 -891 1124 -687L1124 -687L1124 0Z"], "o": [1251, "M1171 -542L1171 -542Q1171 -279 1025 -129Q879 20 621 20L621 20Q368 20 224 -130Q80 -280 80 -542L80 -542Q80 -803 224 -952Q368 -1102 627 -1102L627 -1102Q892 -1102 1032 -957Q1171 -813 1171 -542ZM877 -542L877 -542Q877 -735 814 -822Q751 -909 631 -909L631 -909Q375 -909 375 -542L375 -542Q375 -361 438 -266Q500 -172 618 -172L618 -172Q877 -172 877 -542Z"], "p": [1251, "M1167 -546L1167 -546Q1167 -275 1059 -127Q950 20 752 20L752 20Q638 20 554 -29Q469 -79 424 -172L424 -172L418 -172Q424 -142 424 10L424 10L424 425L143 425L143 -833Q143 -986 135 -1082L135 -1082L408 -1082Q413 -1064 417 -1011Q420 -958 420 -906L420 -906L424 -906Q519 -1105 770 -1105L770 -1105Q959 -1105 1063 -959Q1167 -814 1167 -546ZM874 -546L874 -546Q874 -910 651 -910L651 -910Q539 -910 480 -812Q420 -714 420 -538L420 -538Q420 -363 480 -267Q539 -172 649 -172L649 -172Q874 -172 874 -546Z"], "q": [1251, "M84 -540L84 -540Q84 -808 194 -955Q303 -1103 502 -1103L502 -1103Q738 -1103 829 -908L829 -908Q829 -954 835 -1010Q840 -1067 844 -1082L844 -1082L1114 -1082Q1108 -974 1108 -833L1108 -833L1108 425L829 425L829 -25L834 -180L832 -180Q739 20 479 20L479 20Q290 20 187 -127Q84 -275 84 -540ZM831 -546L831 -546Q831 -719 773 -814Q715 -910 602 -910L602 -910Q377 -910 377 -540L377 -540Q377 -172 600 -172L600 -172Q710 -172 771 -269Q831 -367 831 -546Z"], "r": [797, "M424 0L143 0L143 -828Q143 -917 141 -976Q138 -1036 135 -1082L135 -1082L403 -1082Q406 -1064 411 -972Q416 -881 416 -851L416 -851L420 -851Q461 -965 493 -1011Q525 -1058 569 -1080Q613 -1103 679 -1103L679 -1103Q733 -1103 766 -1088L766 -1088L766 -853Q698 -868 646 -868L646 -868Q541 -868 483 -783Q424 -698 424 -531L424 -531L424 0Z"], "s": [1139, "M1055 -316L1055 -316Q1055 -159 927 -69Q798 20 571 20L571 20Q348 20 230 -50Q111 -121 72 -270L72 -270L319 -307Q340 -230 392 -198Q443 -166 571 -166L571 -166Q689 -166 743 -196Q797 -226 797 -290L797 -290Q797 -342 754 -372Q710 -403 606 -424L606 -424Q368 -471 285 -511Q202 -552 159 -616Q115 -681 115 -775L115 -775Q115 -930 235 -1016Q354 -1103 573 -1103L573 -1103Q766 -1103 884 -1028Q1001 -953 1030 -811L1030 -811L781 -785Q769 -851 722 -883Q675 -916 573 -916L573 -916Q473 -916 423 -890Q373 -865 373 -805L373 -805Q373 -758 412 -730Q450 -703 541 -685L541 -685Q668 -659 767 -631Q865 -604 925 -566Q984 -528 1020 -468Q1055 -409 1055 -316Z"], "t": [682, "M420 18L420 18Q296 18 229 -49Q162 -117 162 -254L162 -254L162 -892L25 -892L25 -1082L176 -1082L264 -1336L440 -1336L440 -1082L645 -1082L645 -892L440 -892L440 -330Q440 -251 470 -213Q500 -176 563 -176L563 -176Q596 -176 657 -190L657 -190L657 -16Q553 18 420 18Z"], "u": [1251, "M127 -1082L408 -1082L408 -475Q408 -190 600 -190L600 -190Q702 -190 765 -277Q827 -365 827 -502L827 -502L827 -1082L1108 -1082L1108 -242Q1108 -104 1116 0L1116 0L848 0Q836 -144 836 -215L836 -215L831 -215Q775 -92 689 -36Q602 20 483 20L483 20Q311 20 219 -85Q127 -191 127 -395L127 -395L127 -1082Z"], "v": [1139, "M1130 -1082L731 0L395 0L8 -1082L305 -1082L494 -477Q509 -427 565 -227L565 -227Q575 -268 606 -371Q637 -474 836 -1082L836 -1082L1130 -1082Z"], "w": [1593, "M1597 -1082L1313 0L1016 0L844 -660Q832 -705 797 -882L797 -882L745 -658L571 0L274 0L-6 -1082L258 -1082L436 -255L450 -329L475 -446L645 -1082L946 -1082L1112 -446Q1126 -394 1153 -255L1153 -255L1181 -387L1337 -1082L1597 -1082Z"], "x": [1139, "M1124 0L819 0L567 -392L313 0L14 0L410 -559L33 -1082L336 -1082L567 -728L797 -1082L1102 -1082L725 -562L1124 0Z"], "y": [1139, "M283 425L283 425Q182 425 106 412L106 412L106 212Q159 220 203 220L203 220Q263 220 303 201Q342 182 374 138Q405 94 444 -11L444 -11L16 -1082L313 -1082L483 -575Q523 -466 584 -241L584 -241L609 -336L674 -571L834 -1082L1128 -1082L700 57Q614 265 522 345Q429 425 283 425Z"], "z": [1024, "M950 0L82 0L82 -199L591 -879L123 -879L123 -1082L901 -1082L901 -881L395 -205L950 -205L950 0Z"], "{": [797, "M754 425L557 425Q423 425 343 347Q262 268 262 126L262 126L262 -202Q262 -316 207 -372Q152 -429 33 -431L33 -431L33 -626Q154 -631 208 -687Q262 -744 262 -857L262 -857L262 -1185Q262 -1331 341 -1407Q419 -1484 557 -1484L557 -1484L754 -1484L754 -1294L696 -1294Q605 -1294 565 -1242Q524 -1190 524 -1085L524 -1085L524 -784Q524 -689 467 -620Q409 -551 317 -532L317 -532L317 -528Q412 -506 468 -437Q524 -369 524 -276L524 -276L524 25Q524 131 565 183Q605 234 696 234L696 234L754 234L754 425Z"], "|": [573, "M418 455L156 455L156 -1484L418 -1484L418 455Z"], "}": [797, "M43 425L43 234L100 234Q193 234 233 183Q272 131 272 25L272 25L272 -276Q272 -368 329 -437Q385 -506 479 -528L479 -528L479 -532Q388 -551 330 -619Q272 -688 272 -784L272 -784L272 -1085Q272 -1190 233 -1242Q193 -1294 100 -1294L100 -1294L43 -1294L43 -1484L240 -1484Q378 -1484 457 -1407Q535 -1331 535 -1185L535 -1185L535 -857Q535 -745 590 -688Q645 -631 766 -626L766 -626L766 -431Q645 -429 590 -371Q535 -313 535 -202L535 -202L535 126Q535 267 455 346Q375 425 240 425L240 425L43 425Z"], "~": [1196, "M852 -516L852 -516Q777 -516 705 -537Q632 -558 557 -584L557 -584Q422 -631 336 -631L336 -631Q265 -631 206 -609Q146 -588 81 -543L81 -543L81 -756Q194 -840 352 -840L352 -840Q457 -840 594 -793L594 -793Q726 -747 776 -735Q826 -723 871 -723L871 -723Q1005 -723 1119 -815L1119 -815L1119 -596Q1055 -552 997 -534Q938 -516 852 -516Z"], "\xE4": [1139, "M385 20L385 20Q228 20 140 -65Q52 -151 52 -306L52 -306Q52 -474 162 -562Q271 -650 479 -652L479 -652L712 -656L712 -711Q712 -817 675 -868Q638 -920 554 -920L554 -920Q476 -920 440 -884Q403 -849 394 -767L394 -767L101 -781Q128 -939 246 -1020Q363 -1102 566 -1102L566 -1102Q771 -1102 882 -1001Q993 -900 993 -714L993 -714L993 -320Q993 -229 1014 -194Q1034 -160 1082 -160L1082 -160Q1114 -160 1144 -166L1144 -166L1144 -14Q1119 -8 1099 -3Q1079 2 1059 5Q1039 8 1017 10Q994 12 964 12L964 12Q858 12 808 -40Q757 -92 747 -193L747 -193L741 -193Q623 20 385 20ZM712 -446L712 -501L568 -499Q470 -495 429 -477Q388 -460 367 -424Q345 -388 345 -328L345 -328Q345 -251 381 -213Q416 -176 475 -176L475 -176Q541 -176 596 -212Q650 -248 681 -311Q712 -375 712 -446L712 -446ZM882 -1199L665 -1199L665 -1418L882 -1418L882 -1199ZM445 -1199L231 -1199L231 -1418L445 -1418L445 -1199Z"], "\xF6": [1251, "M1171 -542L1171 -542Q1171 -279 1025 -129Q879 20 621 20L621 20Q368 20 224 -130Q80 -280 80 -542L80 -542Q80 -803 224 -952Q368 -1102 627 -1102L627 -1102Q892 -1102 1032 -957Q1171 -813 1171 -542ZM877 -542L877 -542Q877 -735 814 -822Q751 -909 631 -909L631 -909Q375 -909 375 -542L375 -542Q375 -361 438 -266Q500 -172 618 -172L618 -172Q877 -172 877 -542ZM951 -1199L734 -1199L734 -1418L951 -1418L951 -1199ZM514 -1199L300 -1199L300 -1418L514 -1418L514 -1199Z"], "\xE5": [1139, "M385 20L385 20Q228 20 140 -65Q52 -151 52 -306L52 -306Q52 -474 162 -562Q271 -650 479 -652L479 -652L712 -656L712 -711Q712 -817 675 -868Q638 -920 554 -920L554 -920Q476 -920 440 -884Q403 -849 394 -767L394 -767L101 -781Q128 -939 246 -1020Q363 -1102 566 -1102L566 -1102Q771 -1102 882 -1001Q993 -900 993 -714L993 -714L993 -320Q993 -229 1014 -194Q1034 -160 1082 -160L1082 -160Q1114 -160 1144 -166L1144 -166L1144 -14Q1119 -8 1099 -3Q1079 2 1059 5Q1039 8 1017 10Q994 12 964 12L964 12Q858 12 808 -40Q757 -92 747 -193L747 -193L741 -193Q623 20 385 20ZM712 -446L712 -501L568 -499Q470 -495 429 -477Q388 -460 367 -424Q345 -388 345 -328L345 -328Q345 -251 381 -213Q416 -176 475 -176L475 -176Q541 -176 596 -212Q650 -248 681 -311Q712 -375 712 -446L712 -446ZM813 -1431L813 -1431Q813 -1326 740 -1251Q666 -1177 559 -1177L559 -1177Q452 -1177 379 -1251Q305 -1326 305 -1431L305 -1431Q305 -1536 380 -1610Q454 -1685 559 -1685L559 -1685Q664 -1685 739 -1610Q813 -1536 813 -1431ZM686 -1431L686 -1431Q686 -1482 650 -1519Q613 -1556 559 -1556L559 -1556Q508 -1556 471 -1520Q434 -1484 434 -1431L434 -1431Q434 -1375 471 -1339Q508 -1303 559 -1303L559 -1303Q612 -1303 649 -1340Q686 -1377 686 -1431Z"], "\xFC": [1251, "M127 -1082L408 -1082L408 -475Q408 -190 600 -190L600 -190Q702 -190 765 -277Q827 -365 827 -502L827 -502L827 -1082L1108 -1082L1108 -242Q1108 -104 1116 0L1116 0L848 0Q836 -144 836 -215L836 -215L831 -215Q775 -92 689 -36Q602 20 483 20L483 20Q311 20 219 -85Q127 -191 127 -395L127 -395L127 -1082ZM949 -1199L732 -1199L732 -1418L949 -1418L949 -1199ZM512 -1199L298 -1199L298 -1418L512 -1418L512 -1199Z"], "\xF5": [1251, "M1171 -542L1171 -542Q1171 -279 1025 -129Q879 20 621 20L621 20Q368 20 224 -130Q80 -280 80 -542L80 -542Q80 -803 224 -952Q368 -1102 627 -1102L627 -1102Q892 -1102 1032 -957Q1171 -813 1171 -542ZM877 -542L877 -542Q877 -735 814 -822Q751 -909 631 -909L631 -909Q375 -909 375 -542L375 -542Q375 -361 438 -266Q500 -172 618 -172L618 -172Q877 -172 877 -542ZM791 -1183L791 -1183Q747 -1183 703 -1202Q658 -1221 616 -1244Q574 -1268 537 -1287Q499 -1306 469 -1306L469 -1306Q428 -1306 407 -1283Q385 -1260 371 -1183L371 -1183L234 -1183Q242 -1296 267 -1352Q291 -1409 337 -1442Q383 -1476 459 -1476L459 -1476Q504 -1476 549 -1457Q594 -1438 636 -1414Q678 -1391 715 -1372Q751 -1353 780 -1353L780 -1353Q820 -1353 843 -1377Q865 -1402 879 -1476L879 -1476L1014 -1476Q1007 -1319 951 -1251Q894 -1183 791 -1183Z"], "\xC4": [1479, "M1425 0L1133 0L1008 -360L471 -360L346 0L51 0L565 -1409L913 -1409L1425 0ZM760 -1123L739 -1192L733 -1170Q723 -1134 709 -1088Q695 -1042 537 -582L537 -582L942 -582L803 -987L760 -1123ZM1065 -1530L868 -1530L868 -1749L1065 -1749L1065 -1530ZM608 -1530L414 -1530L414 -1749L608 -1749L608 -1530Z"], "\xD6": [1593, "M1507 -711L1507 -711Q1507 -491 1420 -324Q1333 -157 1171 -68Q1009 20 793 20L793 20Q461 20 273 -175Q84 -371 84 -711L84 -711Q84 -1050 272 -1240Q460 -1430 795 -1430L795 -1430Q1130 -1430 1319 -1238Q1507 -1046 1507 -711ZM1206 -711L1206 -711Q1206 -939 1098 -1068Q990 -1198 795 -1198L795 -1198Q597 -1198 489 -1069Q381 -941 381 -711L381 -711Q381 -479 492 -345Q602 -212 793 -212L793 -212Q991 -212 1099 -342Q1206 -472 1206 -711ZM1120 -1530L923 -1530L923 -1749L1120 -1749L1120 -1530ZM663 -1530L469 -1530L469 -1749L663 -1749L663 -1530Z"], "\xC5": [1479, "M1425 0L1133 0L1008 -360L471 -360L346 0L51 0L565 -1409L913 -1409L1425 0ZM760 -1123L739 -1192L733 -1170Q723 -1134 709 -1088Q695 -1042 537 -582L537 -582L942 -582L803 -987L760 -1123ZM993 -1552L993 -1552Q993 -1447 920 -1372Q846 -1298 739 -1298L739 -1298Q632 -1298 559 -1372Q485 -1447 485 -1552L485 -1552Q485 -1657 560 -1731Q634 -1806 739 -1806L739 -1806Q844 -1806 919 -1731Q993 -1657 993 -1552ZM866 -1552L866 -1552Q866 -1603 830 -1640Q793 -1677 739 -1677L739 -1677Q688 -1677 651 -1641Q614 -1605 614 -1552L614 -1552Q614 -1496 651 -1460Q688 -1424 739 -1424L739 -1424Q792 -1424 829 -1461Q866 -1498 866 -1552Z"], "\xDC": [1479, "M723 20L723 20Q432 20 278 -122Q123 -264 123 -528L123 -528L123 -1409L418 -1409L418 -551Q418 -384 498 -297Q577 -211 731 -211L731 -211Q889 -211 974 -301Q1059 -392 1059 -561L1059 -561L1059 -1409L1354 -1409L1354 -543Q1354 -275 1189 -127Q1023 20 723 20ZM1064 -1530L867 -1530L867 -1749L1064 -1749L1064 -1530ZM607 -1530L413 -1530L413 -1749L607 -1749L607 -1530Z"], "\xD5": [1593, "M1507 -711L1507 -711Q1507 -491 1420 -324Q1333 -157 1171 -68Q1009 20 793 20L793 20Q461 20 273 -175Q84 -371 84 -711L84 -711Q84 -1050 272 -1240Q460 -1430 795 -1430L795 -1430Q1130 -1430 1319 -1238Q1507 -1046 1507 -711ZM1206 -711L1206 -711Q1206 -939 1098 -1068Q990 -1198 795 -1198L795 -1198Q597 -1198 489 -1069Q381 -941 381 -711L381 -711Q381 -479 492 -345Q602 -212 793 -212L793 -212Q991 -212 1099 -342Q1206 -472 1206 -711ZM954 -1530L954 -1530Q910 -1530 866 -1549Q821 -1568 779 -1591Q737 -1615 700 -1634Q662 -1653 632 -1653L632 -1653Q591 -1653 570 -1630Q548 -1607 534 -1530L534 -1530L397 -1530Q405 -1643 430 -1699Q454 -1756 500 -1789Q546 -1823 622 -1823L622 -1823Q667 -1823 712 -1804Q757 -1785 799 -1761Q841 -1738 878 -1719Q914 -1700 943 -1700L943 -1700Q983 -1700 1006 -1724Q1028 -1749 1042 -1823L1042 -1823L1177 -1823Q1170 -1666 1114 -1598Q1057 -1530 954 -1530Z"], "\u0161": [1139, "M1055 -316L1055 -316Q1055 -159 927 -69Q798 20 571 20L571 20Q348 20 230 -50Q111 -121 72 -270L72 -270L319 -307Q340 -230 392 -198Q443 -166 571 -166L571 -166Q689 -166 743 -196Q797 -226 797 -290L797 -290Q797 -342 754 -372Q710 -403 606 -424L606 -424Q368 -471 285 -511Q202 -552 159 -616Q115 -681 115 -775L115 -775Q115 -930 235 -1016Q354 -1103 573 -1103L573 -1103Q766 -1103 884 -1028Q1001 -953 1030 -811L1030 -811L781 -785Q769 -851 722 -883Q675 -916 573 -916L573 -916Q473 -916 423 -890Q373 -865 373 -805L373 -805Q373 -758 412 -730Q450 -703 541 -685L541 -685Q668 -659 767 -631Q865 -604 925 -566Q984 -528 1020 -468Q1055 -409 1055 -316ZM942 -1500L692 -1183L463 -1183L205 -1500L205 -1529L365 -1529L576 -1336L580 -1336L783 -1529L942 -1529L942 -1500Z"], "\u017E": [1024, "M950 0L82 0L82 -199L591 -879L123 -879L123 -1082L901 -1082L901 -881L395 -205L950 -205L950 0ZM880 -1500L630 -1183L401 -1183L143 -1500L143 -1529L303 -1529L514 -1336L518 -1336L721 -1529L880 -1529L880 -1500Z"], "\u0160": [1366, "M1286 -406L1286 -406Q1286 -199 1133 -89Q979 20 682 20L682 20Q411 20 257 -76Q103 -172 59 -367L59 -367L344 -414Q373 -302 457 -251Q541 -201 690 -201L690 -201Q999 -201 999 -389L999 -389Q999 -449 964 -488Q928 -527 864 -553Q799 -579 616 -616L616 -616Q458 -653 396 -675Q334 -698 284 -728Q234 -759 199 -802Q164 -845 145 -903Q125 -961 125 -1036L125 -1036Q125 -1227 269 -1328Q412 -1430 686 -1430L686 -1430Q948 -1430 1080 -1348Q1211 -1266 1249 -1077L1249 -1077L963 -1038Q941 -1129 874 -1175Q806 -1221 680 -1221L680 -1221Q412 -1221 412 -1053L412 -1053Q412 -998 441 -963Q469 -928 525 -903Q581 -879 752 -842L752 -842Q955 -799 1043 -762Q1130 -726 1181 -677Q1232 -629 1259 -561Q1286 -494 1286 -406ZM1056 -1806L806 -1530L577 -1530L319 -1806L319 -1835L479 -1835L690 -1683L694 -1683L897 -1835L1056 -1835L1056 -1806Z"], "\u017D": [1251, "M1192 -231L1192 0L61 0L61 -209L823 -1178L137 -1178L137 -1409L1151 -1409L1151 -1204L389 -231L1192 -231ZM1011 -1806L761 -1530L532 -1530L274 -1806L274 -1835L434 -1835L645 -1683L649 -1683L852 -1835L1011 -1835L1011 -1806Z"], "\u2212": [1196, "M1112 -569L85 -569L85 -793L1112 -793L1112 -569Z"], "\u2026": [2048, "M1816 0L1528 0L1528 -305L1816 -305L1816 0ZM1166 0L880 0L880 -305L1166 -305L1166 0ZM513 0L225 0L225 -305L513 -305L513 0Z"], "\xB0": [819, "M731 -1110L731 -1110Q731 -980 638 -887Q544 -795 410 -795L410 -795Q278 -795 184 -886Q90 -977 90 -1110L90 -1110Q90 -1196 133 -1269Q175 -1342 249 -1383Q322 -1425 410 -1425L410 -1425Q545 -1425 638 -1332Q731 -1240 731 -1110ZM573 -1110L573 -1110Q573 -1180 527 -1228Q480 -1276 410 -1276L410 -1276Q339 -1276 292 -1227Q244 -1179 244 -1110L244 -1110Q244 -1041 293 -991Q342 -942 410 -942L410 -942Q477 -942 525 -991Q573 -1040 573 -1110Z"], "\u20AC": [1139, "M658 -199L658 -199Q730 -199 773 -245Q816 -291 826 -373L826 -373L1103 -357Q1072 -169 958 -74Q843 20 654 20L654 20Q428 20 298 -113Q168 -246 139 -510L139 -510L10 -510L50 -659L127 -659L125 -710L127 -766L10 -766L50 -915L137 -915Q200 -1430 654 -1430L654 -1430Q836 -1430 950 -1336Q1064 -1242 1093 -1071L1093 -1071L813 -1055Q803 -1129 761 -1170Q719 -1211 645 -1211L645 -1211Q546 -1211 494 -1140Q441 -1069 426 -915L426 -915L753 -915L724 -766L421 -766L419 -710L422 -659L762 -659L732 -510L428 -510Q456 -199 658 -199Z"] } } };

  // src/svg-render.js
  var ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
  var decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (whole, e) => e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)) : ENTITIES[e] ?? whole);
  var parseXml = (src) => {
    const root = { tag: "#root", attrs: {}, children: [], parent: null };
    const stack = [root];
    const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<\/([\w:-]+)\s*>|<([\w:-]+)((?:\s+[\w:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
    let m;
    while (m = re.exec(src)) {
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
      } else if (m[5] && top.tag !== "#root") {
        top.children.push({ tag: "#text", text: top.tag === "style" ? m[5] : decode(m[5]), parent: top });
      }
    }
    return root;
  };
  var textOf = (el) => el.children.filter((c) => c.tag === "#text").map((c) => c.text).join("");
  var walk = (el, fn) => {
    fn(el);
    for (const c of el.children ?? []) walk(c, fn);
  };
  var parseDecls = (body) => {
    const out = {};
    for (const decl of body.split(";")) {
      const i = decl.indexOf(":");
      if (i > 0) out[decl.slice(0, i).trim()] = decl.slice(i + 1).trim();
    }
    return out;
  };
  var parseCompound = (s) => {
    const m = s.match(/^([a-zA-Z][\w-]*|\*)?((?:\.[\w-]+)*)$/);
    if (!m) return null;
    return { tag: m[1] && m[1] !== "*" ? m[1] : null, classes: m[2] ? m[2].slice(1).split(".") : [] };
  };
  var parseCss = (css) => {
    const rules = [];
    css = css.replace(/\/\*[\s\S]*?\*\//g, "");
    let order = 0;
    for (const [, selectors, body] of css.matchAll(/([^{}]+){([^{}]*)}/g)) {
      const decls = parseDecls(body);
      for (const sel of selectors.split(",")) {
        const parts = sel.trim().split(/\s+/).map(parseCompound);
        if (parts.some((p) => !p)) continue;
        const spec = parts.reduce((s, p) => s + p.classes.length * 100 + (p.tag ? 1 : 0), 0);
        rules.push({ parts, decls, spec, order: order++ });
      }
    }
    return rules.sort((a, b) => a.spec - b.spec || a.order - b.order);
  };
  var classesOf = (el) => (el.attrs?.class ?? "").split(/\s+/).filter(Boolean);
  var compoundMatches = (p, el) => {
    if (p.tag && p.tag !== el.tag) return false;
    if (!p.classes.length) return true;
    const cls = classesOf(el);
    return p.classes.every((c) => cls.includes(c));
  };
  var selectorMatches = (parts, el) => {
    if (!compoundMatches(parts[parts.length - 1], el)) return false;
    let i = parts.length - 2;
    for (let a = el.parent; i >= 0 && a; a = a.parent) {
      if (a.tag !== "#root" && compoundMatches(parts[i], a)) i--;
    }
    return i < 0;
  };
  var INHERITED = [
    "fill",
    "fill-opacity",
    "stroke",
    "stroke-opacity",
    "stroke-width",
    "stroke-dasharray",
    "stroke-linecap",
    "stroke-linejoin",
    "font-size",
    "font-weight",
    "text-anchor",
    "font-family"
  ];
  var PRESENTATION = [...INHERITED, "opacity"];
  var DEFAULT_STYLE = {
    fill: "#000",
    "fill-opacity": "1",
    stroke: "none",
    "stroke-opacity": "1",
    "stroke-width": "1",
    "stroke-dasharray": "none",
    "stroke-linecap": "butt",
    "stroke-linejoin": "miter",
    "font-size": "16",
    "font-weight": "400",
    "text-anchor": "start",
    "font-family": "sans-serif"
  };
  var computeStyle = (el, parentStyle, rules) => {
    const style = {};
    for (const k of INHERITED) style[k] = parentStyle[k];
    style.opacity = "1";
    for (const k of PRESENTATION) if (el.attrs[k] != null) style[k] = el.attrs[k];
    for (const r of rules) if (selectorMatches(r.parts, el)) Object.assign(style, r.decls);
    if (el.attrs.style) Object.assign(style, parseDecls(el.attrs.style));
    return style;
  };
  var styleChain = (el, rules) => {
    const chain = [];
    for (let a = el; a && a.tag !== "#root"; a = a.parent) chain.unshift(a);
    return chain.reduce((s, e) => computeStyle(e, s, rules), DEFAULT_STYLE);
  };
  var NAMED = { white: "#ffffff", black: "#000000", red: "#ff0000", transparent: "rgba(0,0,0,0)" };
  var parseColor = (s) => {
    if (!s || s === "none") return null;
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
  var withAlpha = (c, a) => c && { ...c, a: c.a * a };
  var num = (v, fallback = 0) => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  };
  var IDENTITY = [1, 0, 0, 1, 0, 0];
  var mul = (m, n) => [
    m[0] * n[0] + m[2] * n[1],
    m[1] * n[0] + m[3] * n[1],
    m[0] * n[2] + m[2] * n[3],
    m[1] * n[2] + m[3] * n[3],
    m[0] * n[4] + m[2] * n[5] + m[4],
    m[1] * n[4] + m[3] * n[5] + m[5]
  ];
  var apply = (m, [x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
  var invert = (m) => {
    const det = m[0] * m[3] - m[1] * m[2];
    return [
      m[3] / det,
      -m[1] / det,
      -m[2] / det,
      m[0] / det,
      (m[2] * m[5] - m[3] * m[4]) / det,
      (m[1] * m[4] - m[0] * m[5]) / det
    ];
  };
  var scaleOf = (m) => Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
  var parseTransform = (s) => {
    let m = IDENTITY;
    for (const [, fn, argStr] of (s ?? "").matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
      const a = argStr.split(/[\s,]+/).filter(Boolean).map(Number);
      let t = IDENTITY;
      if (fn === "matrix") t = a;
      else if (fn === "translate") t = [1, 0, 0, 1, a[0], a[1] ?? 0];
      else if (fn === "scale") t = [a[0], 0, 0, a[1] ?? a[0], 0, 0];
      else if (fn === "rotate") {
        const r = a[0] * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r);
        t = [c, sn, -sn, c, 0, 0];
        if (a.length >= 3) t = mul(mul([1, 0, 0, 1, a[1], a[2]], t), [1, 0, 0, 1, -a[1], -a[2]]);
      }
      m = mul(m, t);
    }
    return m;
  };
  var arcSteps = (r, sweep, tol) => {
    if (r <= tol) return Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2)));
    const step = 2 * Math.acos(Math.max(-1, 1 - tol / r));
    return Math.max(1, Math.ceil(Math.abs(sweep) / Math.max(step, 1e-3)));
  };
  var ellipsePts = (cx, cy, rx, ry, tol) => {
    const n = Math.max(8, arcSteps(Math.max(rx, ry), 2 * Math.PI, tol));
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = 2 * Math.PI * i / n;
      pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
    }
    return pts;
  };
  var arcPts = (x1, y1, rx, ry, phiDeg, large, sweep, x2, y2, tol) => {
    if (rx === 0 || ry === 0 || x1 === x2 && y1 === y2) return [[x2, y2]];
    rx = Math.abs(rx);
    ry = Math.abs(ry);
    const phi = phiDeg * Math.PI / 180, cos = Math.cos(phi), sin = Math.sin(phi);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2;
    const x1p = cos * dx + sin * dy, y1p = -sin * dx + cos * dy;
    const lambda = x1p * x1p / (rx * rx) + y1p * y1p / (ry * ry);
    if (lambda > 1) {
      rx *= Math.sqrt(lambda);
      ry *= Math.sqrt(lambda);
    }
    const num_ = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
    const den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
    let coef = Math.sqrt(Math.max(0, num_ / den));
    if (large === sweep) coef = -coef;
    const cxp = coef * rx * y1p / ry, cyp = -coef * ry * x1p / rx;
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
      const t = t1 + dt * i / n;
      const ex = rx * Math.cos(t), ey = ry * Math.sin(t);
      pts.push([cos * ex - sin * ey + cx, sin * ex + cos * ey + cy]);
    }
    pts[pts.length - 1] = [x2, y2];
    return pts;
  };
  var curveSteps = (pts, tol) => {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    return Math.max(1, Math.min(64, Math.ceil(Math.sqrt(len / (tol * 8)) * 2)));
  };
  var cubicPts = (p0, p1, p2, p3, tol) => {
    const n = curveSteps([p0, p1, p2, p3], tol);
    const pts = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]
      ]);
    }
    return pts;
  };
  var quadPts = (p0, p1, p2, tol) => {
    const n = curveSteps([p0, p1, p2], tol);
    const pts = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return pts;
  };
  var PARAMS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  var flattenPath = (d, tol) => {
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
      else if (!cmd) {
        i++;
        continue;
      }
      const up = cmd.toUpperCase(), rel = cmd !== up;
      const n = PARAMS[up];
      if (up === "Z") {
        if (cur) {
          cur.closed = true;
          x = sx;
          y = sy;
          cur = null;
        }
        lastCmd = "Z";
        lastCtrl = null;
        continue;
      }
      if (i + n > tokens.length) break;
      const a = tokens.slice(i, i + n).map(Number);
      i += n;
      const ox = rel ? x : 0, oy = rel ? y : 0;
      switch (up) {
        case "M":
          x = a[0] + ox;
          y = a[1] + oy;
          sx = x;
          sy = y;
          startSub(x, y);
          cmd = rel ? "l" : "L";
          lastCtrl = null;
          break;
        case "L":
          x = a[0] + ox;
          y = a[1] + oy;
          add([[x, y]]);
          lastCtrl = null;
          break;
        case "H":
          x = a[0] + ox;
          add([[x, y]]);
          lastCtrl = null;
          break;
        case "V":
          y = a[0] + oy;
          add([[x, y]]);
          lastCtrl = null;
          break;
        case "C":
        case "S": {
          let c1;
          let c2, end;
          if (up === "C") {
            c1 = [a[0] + ox, a[1] + oy];
            c2 = [a[2] + ox, a[3] + oy];
            end = [a[4] + ox, a[5] + oy];
          } else {
            c1 = lastCtrl && /[CS]/i.test(lastCmd) ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
            c2 = [a[0] + ox, a[1] + oy];
            end = [a[2] + ox, a[3] + oy];
          }
          add(cubicPts([x, y], c1, c2, end, tol));
          lastCtrl = c2;
          x = end[0];
          y = end[1];
          break;
        }
        case "Q":
        case "T": {
          let c1, end;
          if (up === "Q") {
            c1 = [a[0] + ox, a[1] + oy];
            end = [a[2] + ox, a[3] + oy];
          } else {
            c1 = lastCtrl && /[QT]/i.test(lastCmd) ? [2 * x - lastCtrl[0], 2 * y - lastCtrl[1]] : [x, y];
            end = [a[0] + ox, a[1] + oy];
          }
          add(quadPts([x, y], c1, end, tol));
          lastCtrl = c1;
          x = end[0];
          y = end[1];
          break;
        }
        case "A": {
          const ex = a[5] + ox, ey = a[6] + oy;
          add(arcPts(x, y, a[0], a[1], a[2], a[3] !== 0, a[4] !== 0, ex, ey, tol));
          x = ex;
          y = ey;
          lastCtrl = null;
          break;
        }
      }
      lastCmd = up;
    }
    return subpaths;
  };
  var pointsAttr = (s) => {
    const n = (s ?? "").split(/[\s,]+/).filter(Boolean).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    return pts;
  };
  var roundRectPts = (x, y, w, h, rx, ry, tol) => {
    rx = Math.min(rx, w / 2);
    ry = Math.min(ry, h / 2);
    if (rx <= 0 || ry <= 0) return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const corner = (cx, cy, a0) => {
      const n = Math.max(2, arcSteps(Math.max(rx, ry), Math.PI / 2, tol));
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = a0 + Math.PI / 2 * (i / n);
        pts.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]);
      }
      return pts;
    };
    return [
      ...corner(x + w - rx, y + ry, -Math.PI / 2),
      ...corner(x + w - rx, y + h - ry, 0),
      ...corner(x + rx, y + h - ry, Math.PI / 2),
      ...corner(x + rx, y + ry, Math.PI)
    ];
  };
  var shapeSubpaths = (el, tol) => {
    const A = el.attrs;
    switch (el.tag) {
      case "path":
        return flattenPath(A.d ?? "", tol);
      case "circle": {
        const r = num(A.r);
        return r > 0 ? [{ pts: ellipsePts(num(A.cx), num(A.cy), r, r, tol), closed: true }] : [];
      }
      case "ellipse": {
        const rx = num(A.rx), ry = num(A.ry);
        return rx > 0 && ry > 0 ? [{ pts: ellipsePts(num(A.cx), num(A.cy), rx, ry, tol), closed: true }] : [];
      }
      case "rect": {
        const w = num(A.width), h = num(A.height);
        if (w <= 0 || h <= 0) return [];
        const rx = num(A.rx ?? A.ry), ry = num(A.ry ?? A.rx);
        return [{ pts: roundRectPts(num(A.x), num(A.y), w, h, rx, ry, tol), closed: true }];
      }
      case "line":
        return [{ pts: [[num(A.x1), num(A.y1)], [num(A.x2), num(A.y2)]], closed: false }];
      case "polygon":
        return [{ pts: pointsAttr(A.points), closed: true }];
      case "polyline":
        return [{ pts: pointsAttr(A.points), closed: false }];
      default:
        return null;
    }
  };
  var transformSubpaths = (subs, m) => subs.map((s) => ({ pts: s.pts.map((p) => apply(m, p)), closed: s.closed }));
  var signedArea = (pts) => {
    let a = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] - pts[i][0]) * (pts[j][1] + pts[i][1]);
    return a / 2;
  };
  var positive = (pts) => signedArea(pts) < 0 ? pts.slice().reverse() : pts;
  var clipPolygon = (subject, clip) => {
    let out = subject;
    const area = signedArea(clip);
    const sign = area >= 0 ? 1 : -1;
    for (let i = 0; i < clip.length && out.length; i++) {
      const a = clip[i], b = clip[(i + 1) % clip.length];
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
  var clipPolyline = (pts, clip) => {
    const sign = signedArea(clip) >= 0 ? 1 : -1;
    const runs = [];
    let run = null;
    for (let i = 0; i + 1 < pts.length; i++) {
      const p = pts[i], q = pts[i + 1];
      let t0 = 0, t1 = 1;
      for (let k = 0; k < clip.length && t0 <= t1; k++) {
        const a2 = clip[k], b2 = clip[(k + 1) % clip.length];
        const f = (pt) => -sign * ((b2[0] - a2[0]) * (pt[1] - a2[1]) - (b2[1] - a2[1]) * (pt[0] - a2[0]));
        const fp = f(p), fq = f(q);
        if (fp > 0 && fq > 0) {
          t0 = 2;
          break;
        }
        if (fp > 0) t0 = Math.max(t0, fp / (fp - fq));
        else if (fq > 0) t1 = Math.min(t1, fp / (fp - fq));
      }
      if (t0 > t1) {
        run = null;
        continue;
      }
      const a = [p[0] + (q[0] - p[0]) * t0, p[1] + (q[1] - p[1]) * t0];
      const b = [p[0] + (q[0] - p[0]) * t1, p[1] + (q[1] - p[1]) * t1];
      if (!run || t0 > 0) {
        run = [a];
        runs.push(run);
      }
      run.push(b);
      if (t1 < 1) run = null;
    }
    return runs;
  };
  var dashSubpaths = (subs, dashes, scale) => {
    if (!dashes) return subs;
    const pattern = dashes.map((d) => d * scale);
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
          x += (qx - x) * t;
          y += (qy - y) * t;
          segLen -= step;
          left -= step;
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
  var circlePoly = ([x, y], r, tol) => ellipsePts(x, y, r, r, Math.max(tol, r / 20));
  var strokePolygons = (subs, w, cap, join, tol) => {
    const h = w / 2;
    const polys = [];
    for (const s of subs) {
      const pts = s.pts.filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-6);
      if (s.closed && pts.length > 2 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) <= 1e-6) pts.pop();
      if (pts.length < 2) {
        if (pts.length === 1 && cap === "round") polys.push(positive(circlePoly(pts[0], h, tol)));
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
        if (!s.closed && cap === "square") {
          if (i === 0) p = [p[0] - ux * h, p[1] - uy * h];
          if (i === segs.length - 1) q = [q[0] + ux * h, q[1] + uy * h];
        }
        polys.push(positive([[p[0] + nx, p[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny], [p[0] - nx, p[1] - ny]]));
      }
      const joinCount = s.closed ? segs.length : segs.length - 1;
      for (let i = 0; i < joinCount; i++) {
        const a = segs[i], b = segs[(i + 1) % segs.length];
        const v = a.q;
        const crossZ = a.ux * b.uy - a.uy * b.ux;
        if (Math.abs(crossZ) < 1e-9 && a.ux * b.ux + a.uy * b.uy > 0) continue;
        const sgn = crossZ > 0 ? -1 : 1;
        const p1 = [v[0] + sgn * a.nx, v[1] + sgn * a.ny];
        const p2 = [v[0] + sgn * b.nx, v[1] + sgn * b.ny];
        const cosTheta = -(a.ux * b.ux + a.uy * b.uy);
        const theta = Math.acos(Math.max(-1, Math.min(1, cosTheta)));
        if (join === "round") {
          const turn = Math.PI - theta;
          if (h * (1 - Math.cos(turn / 2)) <= tol) polys.push(positive([v, p1, p2]));
          else polys.push(positive(circlePoly(v, h, tol)));
          continue;
        }
        const miterRatio = 1 / Math.sin(theta / 2);
        if (join === "miter" && miterRatio <= 4) {
          const det = a.ux * b.uy - a.uy * b.ux;
          const t = ((p2[0] - p1[0]) * b.uy - (p2[1] - p1[1]) * b.ux) / det;
          polys.push(positive([v, p1, [p1[0] + a.ux * t, p1[1] + a.uy * t], p2]));
        } else {
          polys.push(positive([v, p1, p2]));
        }
      }
      if (!s.closed && cap === "round") {
        polys.push(positive(circlePoly(pts[0], h, tol)));
        polys.push(positive(circlePoly(pts[pts.length - 1], h, tol)));
      }
    }
    return polys;
  };
  var glyphCache = /* @__PURE__ */ new Map();
  var glyphSubpaths = (weight, ch) => {
    const key = `${weight}:${ch}`;
    if (!glyphCache.has(key)) {
      const font = GLYPHS[weight];
      const g = font.glyphs[ch] ?? font.glyphs["?"];
      glyphCache.set(key, { advance: g[0], subs: flattenPath(g[1], font.unitsPerEm / 150) });
    }
    return glyphCache.get(key);
  };
  var fontWeight = (w) => w === "bold" || w === "bolder" || num(w, 400) >= 600 ? 700 : 400;
  var lengthAttr = (v, fontSize) => {
    if (v == null) return 0;
    const s = String(v).trim();
    return s.endsWith("em") ? parseFloat(s) * fontSize : num(s);
  };
  var textSubpaths = (str, x, y, size, weight, anchor) => {
    const font = GLYPHS[weight];
    const k = size / font.unitsPerEm;
    const chars = [...str];
    const width = chars.reduce((w, ch) => w + glyphSubpaths(weight, ch).advance, 0) * k;
    let pen = x - (anchor === "middle" ? width / 2 : anchor === "end" ? width : 0);
    const subs = [];
    for (const ch of chars) {
      const g = glyphSubpaths(weight, ch);
      for (const s of g.subs) subs.push({ pts: s.pts.map(([gx, gy]) => [pen + gx * k, y + gy * k]), closed: true });
      pen += g.advance * k;
    }
    return subs;
  };
  var renderSvg = (svg, backend, rect, { tolerance = 0.15 } = {}) => {
    const doc = parseXml(svg);
    const root = doc.children.find((c) => c.tag === "svg");
    if (!root) throw new Error("no <svg> element");
    let css = "";
    const ids = {};
    walk(root, (el) => {
      if (el.tag === "style") css += textOf(el);
      if (el.attrs?.id) ids[el.attrs.id] = el;
    });
    const rules = parseCss(css);
    const vb = (root.attrs.viewBox ?? `0 0 ${num(root.attrs.width, rect.width)} ${num(root.attrs.height, rect.height)}`).split(/[\s,]+/).map(Number);
    const s = Math.min(rect.width / vb[2], rect.height / vb[3]);
    const base = [s, 0, 0, s, rect.x + (rect.width - vb[2] * s) / 2 - vb[0] * s, rect.y + (rect.height - vb[3] * s) / 2 - vb[1] * s];
    const refId = (v) => (v ?? "").match(/url\(\s*#([^)\s]+)\s*\)/)?.[1];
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
    const intersectClip = (a, b) => !a ? b : !b ? a : positive(clipPolygon(a, b));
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
      const regions = rings.map((r) => clip ? clipPolygon(r, clip) : r).filter((r) => r.length >= 3);
      if (!regions.length) return;
      const pw = num(pattern.attrs.width), ph = num(pattern.attrs.height);
      if (pw <= 0 || ph <= 0) return;
      const m = mul(ctm, parseTransform(pattern.attrs.patternTransform));
      const inv = invert(m);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const r of regions) for (const p of r) {
        const [u, v] = apply(inv, p);
        x0 = Math.min(x0, u);
        y0 = Math.min(y0, v);
        x1 = Math.max(x1, u);
        y1 = Math.max(y1, v);
      }
      const tileTol = tolerance / scaleOf(m);
      for (const child of pattern.children) {
        if (child.tag === "#text") continue;
        const st = styleChain(child, rules);
        const subs = shapeSubpaths(child, tileTol);
        if (!subs?.length) continue;
        const local = transformSubpaths(subs, parseTransform(child.attrs.transform));
        const fill = withAlpha(parseColor(st.fill), num(st["fill-opacity"], 1) * opacity);
        const stroke = withAlpha(parseColor(st.stroke), num(st["stroke-opacity"], 1) * opacity);
        const tile = [[0, 0], [pw, 0], [pw, ph], [0, ph]];
        const A = child.attrs;
        if (child.tag === "rect" && fill && num(A.x) <= 0 && num(A.y) <= 0 && num(A.width) >= pw && num(A.height) >= ph && !A.transform) {
          backend.fill(regions, fill);
        } else if (fill) {
          for (let i = Math.floor(x0 / pw); i <= Math.floor(x1 / pw); i++) {
            for (let j = Math.floor(y0 / ph); j <= Math.floor(y1 / ph); j++) {
              const t = mul(m, [1, 0, 0, 1, i * pw, j * ph]);
              const pieces = [];
              for (const sp of local) {
                const inTile = clipPolygon(positive(sp.pts), tile);
                if (inTile.length < 3) continue;
                const dev = positive(inTile.map((p) => apply(t, p)));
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
          const w = num(st["stroke-width"], 1);
          const outline = strokePolygons(local, w, st["stroke-linecap"], st["stroke-linejoin"], tileTol);
          const pieces = [];
          for (let i = Math.floor(x0 / pw); i <= Math.floor(x1 / pw); i++) {
            for (let j = Math.floor(y0 / ph); j <= Math.floor(y1 / ph); j++) {
              const t = mul(m, [1, 0, 0, 1, i * pw, j * ph]);
              for (const poly of outline) {
                const inTile = clipPolygon(poly, tile);
                if (inTile.length < 3) continue;
                const dev = positive(inTile.map((p) => apply(t, p)));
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
      const color = withAlpha(parseColor(st.stroke), num(st["stroke-opacity"], 1) * opacity);
      const w = num(st["stroke-width"], 1);
      if (!color || color.a <= 0 || w <= 0) return;
      const k = scaleOf(ctm);
      const dashArr = st["stroke-dasharray"] && st["stroke-dasharray"] !== "none" ? st["stroke-dasharray"].split(/[\s,]+/).filter(Boolean).map(Number) : null;
      const dashes = dashArr && (dashArr.length % 2 ? [...dashArr, ...dashArr] : dashArr);
      const dev = dashSubpaths(transformSubpaths(subs, ctm), dashes, k);
      const cap = st["stroke-linecap"], join = st["stroke-linejoin"];
      if (cap === "round" || join === "round" || cap === "square") {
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
      lines = lines.filter((l) => l.pts.length >= 2);
      if (lines.length) backend.stroke(lines, w * k, color);
    };
    const draw = (subs, st, ctm, opacity, clip) => {
      if (!subs.length) return;
      const fillRef = refId(st.fill);
      if (fillRef && ids[fillRef]?.tag === "pattern") {
        const rings = transformSubpaths(subs, ctm).map((sp) => sp.pts).filter((p) => p.length >= 3);
        fillPattern(ids[fillRef], rings, ctm, num(st["fill-opacity"], 1) * opacity, clip);
      } else {
        const fill = withAlpha(parseColor(st.fill), num(st["fill-opacity"], 1) * opacity);
        if (fill) fillRings(transformSubpaths(subs, ctm).map((sp) => sp.pts).filter((p) => p.length >= 3), fill, clip);
      }
      strokeSubs(subs, st, ctm, opacity, clip);
    };
    const SKIP = /* @__PURE__ */ new Set(["defs", "clipPath", "pattern", "style", "title", "desc", "metadata", "mask", "linearGradient", "radialGradient", "symbol", "#text"]);
    const visit = (el, parentStyle, parentCtm, opacity, clip) => {
      if (SKIP.has(el.tag)) return;
      const st = computeStyle(el, parentStyle, rules);
      if (st.display === "none" || st.visibility === "hidden") return;
      const ctm = el === root ? parentCtm : mul(parentCtm, parseTransform(el.attrs.transform));
      const op = opacity * num(st.opacity, 1);
      const clipRef = refId(el.attrs["clip-path"] ?? st["clip-path"]);
      const elClip = clipRef ? intersectClip(clip, clipWindow(clipRef, ctm)) : clip;
      if (clipRef && !elClip) return;
      if (el.tag === "svg" || el.tag === "g" || el.tag === "a") {
        for (const c of el.children) visit(c, st, ctm, op, elClip);
        return;
      }
      if (el.tag === "text") {
        const size = num(st["font-size"], 16);
        const x = num(el.attrs.x) + lengthAttr(el.attrs.dx, size);
        const y = num(el.attrs.y) + lengthAttr(el.attrs.dy, size);
        const str = textOf(el).replace(/\s+/g, " ").trim();
        if (str) draw(textSubpaths(str, x, y, size, fontWeight(st["font-weight"]), st["text-anchor"]), st, ctm, op, elClip);
        return;
      }
      const subs = shapeSubpaths(el, tolerance / scaleOf(ctm));
      if (subs) draw(subs, st, ctm, op, elClip);
    };
    visit(root, DEFAULT_STYLE, base, 1, null);
    return { scale: s, viewBox: vb };
  };

  // src/widget.js
  var URL_PRICES = "https://vartit.fi/api/prices";
  var URL_SITE = "https://vartit.fi";
  var CACHE_FILE = "vartit-prices.json";
  var PUBLISH_HOUR = 14;
  var RETRY_MINUTES = 25;
  var hasTomorrow = (json) => !/"next"\s*:\s*null/.test(json);
  var needsRefresh = (json, cachedAtMs, nowMs) => {
    if (json == null || cachedAtMs == null) return true;
    if (helsinkiDateKey(cachedAtMs) < helsinkiDateKey(nowMs)) return true;
    if (helsinkiParts(nowMs).hour >= PUBLISH_HOUR && !hasTomorrow(json)) {
      return cachedAtMs + RETRY_MINUTES * 6e4 < nowMs;
    }
    return false;
  };
  var cache = () => {
    const fm = FileManager.local();
    const path = fm.joinPath(fm.cacheDirectory(), CACHE_FILE);
    return {
      read: () => fm.fileExists(path) ? fm.readString(path) : null,
      cachedAt: () => fm.fileExists(path) ? fm.modificationDate(path).getTime() : null,
      write: (s) => fm.writeString(path, s)
    };
  };
  var download = async () => {
    const req = new Request(URL_PRICES);
    req.timeoutInterval = 15;
    req.headers = { "User-Agent": `vartit-iphone/${"0.3.0"}` };
    const body = await req.loadString();
    const status = req.response?.statusCode;
    if (status !== 200) throw new Error(`HTTP ${status}`);
    if (!body.includes('"current"')) throw new Error("unexpected response");
    return body;
  };
  var loadPrices = async (nowMs = Date.now()) => {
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
  var SIZES = {
    "440x956": { small: [170, 170], medium: [364, 170], large: [364, 382] },
    "430x932": { small: [170, 170], medium: [364, 170], large: [364, 382] },
    "428x926": { small: [170, 170], medium: [364, 170], large: [364, 382] },
    "414x896": { small: [169, 169], medium: [360, 169], large: [360, 379] },
    "414x736": { small: [159, 159], medium: [348, 157], large: [348, 357] },
    "402x874": { small: [162, 162], medium: [345, 162], large: [345, 363] },
    "393x852": { small: [158, 158], medium: [338, 158], large: [338, 354] },
    "390x844": { small: [158, 158], medium: [338, 158], large: [338, 354] },
    "375x812": { small: [155, 155], medium: [329, 155], large: [329, 345] },
    "375x667": { small: [148, 148], medium: [321, 148], large: [321, 324] },
    "360x780": { small: [155, 155], medium: [329, 155], large: [329, 345] },
    "320x568": { small: [141, 141], medium: [292, 141], large: [292, 311] }
  };
  var widgetSize = (family, screen) => {
    const w = Math.round(Math.min(screen.width, screen.height));
    const h = Math.round(Math.max(screen.width, screen.height));
    let entry = SIZES[`${w}x${h}`];
    if (!entry) {
      const ref = SIZES["390x844"];
      const k = w / 390;
      entry = Object.fromEntries(Object.entries(ref).map(([f, [a, b]]) => [f, [Math.round(a * k), Math.round(b * k)]]));
    }
    const [width, height] = entry[family] ?? entry.large;
    return { width, height };
  };
  var PAD = 8;
  var GAP = 6;
  var layoutFor = (family, { width, height }) => {
    if (family === "small") {
      const s2 = Math.min(width, height) - 2 * 4;
      return { clock: { x: (width - s2) / 2, y: (height - s2) / 2, width: s2, height: s2 }, layout: "square" };
    }
    if (family === "medium") {
      const s2 = height - 2 * PAD;
      const gw = Math.min(width - 2 * PAD - s2 - 2 * GAP, s2 * GRID_WIDTH / GRID_HEIGHT);
      const gh = gw * GRID_HEIGHT / GRID_WIDTH;
      const x0 = (width - (s2 + 2 * GAP + gw)) / 2;
      return {
        clock: { x: x0, y: PAD, width: s2, height: s2 },
        grid: { x: x0 + s2 + 2 * GAP, y: (height - gh) / 2, width: gw, height: gh },
        layout: "tall"
      };
    }
    const ratio = HEADER_HEIGHT / HEADER_WIDTH;
    const s = Math.min(width - 2 * PAD, (height - 2 * PAD - GAP) / (1 + ratio));
    const hh = s * ratio;
    const y0 = (height - (hh + GAP + s)) / 2;
    return {
      header: { x: (width - s) / 2, y: y0, width: s, height: hh },
      clock: { x: (width - s) / 2, y: y0 + hh + GAP, width: s, height: s },
      layout: "tall"
    };
  };
  var hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  var toColor = (c) => new Color(`#${hex2(c.r)}${hex2(c.g)}${hex2(c.b)}`, c.a);
  var drawContextBackend = (ctx) => ({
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
    }
  });
  var MESSAGES = {
    fi: { error: "Hintoja ei saatu", retry: "Yritet\xE4\xE4n pian uudelleen" },
    en: { error: "Couldn\u2019t load prices", retry: "Retrying soon" },
    sv: { error: "Kunde inte h\xE4mta priser", retry: "F\xF6rs\xF6ker igen snart" },
    et: { error: "Hindu ei saadud", retry: "Proovin varsti uuesti" }
  };
  var pickLanguage = (parameter, deviceLanguage) => {
    const p = (parameter ?? "").trim().toLowerCase();
    return languageOf(p || (deviceLanguage ?? "").slice(0, 2).toLowerCase());
  };
  var nextQuarter = (nowMs) => Math.floor(nowMs / 9e5) * 9e5 + 9e5 + 3e4;
  var drawWidget = (json, lang, family, size, nowMs, scale) => {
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
  var main = async () => {
    const nowMs = Date.now();
    const lang = pickLanguage(args.widgetParameter, Device.language());
    const family = config.widgetFamily ?? "large";
    const widget = new ListWidget();
    widget.url = URL_SITE;
    widget.backgroundColor = Color.dynamic(new Color("#ffffff"), new Color("#1c1c1e"));
    widget.setPadding(0, 0, 0, 0);
    const json = await loadPrices(nowMs);
    if (json && family.startsWith("accessory")) {
      const rows = nowText(json, lang, family === "accessoryRectangular" ? 3 : 1);
      if (family === "accessoryInline") {
        widget.addText(rows[0] ? `${rows[0].label} ${rows[0].price} c/kWh` : "\u2013");
      } else if (family === "accessoryCircular") {
        widget.addSpacer();
        const label = widget.addText(rows[0]?.label ?? "");
        label.font = Font.systemFont(10);
        label.centerAlignText();
        const price = widget.addText(rows[0]?.price ?? "\u2013");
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
      title.textColor = Color.dynamic(new Color("#1a1a1a"), new Color("#f1f2f6"));
      title.centerAlignText();
      const sub = widget.addText(m.retry);
      sub.font = Font.systemFont(11);
      sub.textColor = Color.gray();
      sub.centerAlignText();
      widget.addSpacer();
      widget.refreshAfterDate = new Date(nowMs + 10 * 6e4);
    }
    if (config.runsInWidget) {
      Script.setWidget(widget);
    } else if (family === "small") {
      await widget.presentSmall();
    } else if (family === "medium") {
      await widget.presentMedium();
    } else {
      await widget.presentLarge();
    }
    Script.complete();
  };
  return __toCommonJS(widget_exports);
})();
await vartit.main();
