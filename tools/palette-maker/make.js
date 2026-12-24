// Turns the choices into a palette. Same choices always give the same palette: nothing here is random.
import { oklab, dullsInPrint } from '../color-picker/color.js?v=3';
import { BUSINESS, MOOD, PRICE, AUDIENCE, HARMONY, AVOID, ROLE, LOOK } from './data.js?v=4';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const spin = (h) => ((h % 360) + 360) % 360;

function linearRgb([L, C, H]) {
  const l0 = L / 100, a = (C / 100) * Math.cos((H * Math.PI) / 180), b = (C / 100) * Math.sin((H * Math.PI) / 180);
  const l = (l0 + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (l0 - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (l0 - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
const inside = (lch) => linearRgb(lch).every((v) => v > -0.0005 && v < 1.0005);
export function toRgb(lch) {
  const c = [clamp(lch[0], 0, 100), Math.max(0, lch[1]), spin(lch[2])];
  if (!inside(c)) { let lo = 0, hi = c[1]; for (let i = 0; i < 18; i++) { c[1] = (lo + hi) / 2; if (inside(c)) lo = c[1]; else hi = c[1]; } c[1] = lo; }
  return linearRgb(c).map((v) => { const x = clamp(v, 0, 1); return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)); });
}
export function toLch(rgb) {
  const [l, a, b] = oklab(rgb);
  return [l * 100, Math.hypot(a, b) * 100, spin((Math.atan2(b, a) * 180) / Math.PI)];
}
export const fromHex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

const light = (rgb) => { const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const apart = (a, b) => { const [x, y] = [oklab(a), oklab(b)]; return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };

// Changes only the lightness until the color can be read on that background.
function readable(lch, on, need) {
  const up = light(on) < 0.18;
  let c = [...lch];
  for (let i = 0; i < 100 && contrast(toRgb(c), on) < need; i++) c = [clamp(c[0] + (up ? 1 : -1), 0, 100), c[1], c[2]];
  return c;
}
// Lowers the strength until ink can print it.
function printable(lch) {
  const c = [...lch];
  for (let i = 0; i < 40 && c[1] > 0.5 && dullsInPrint(toRgb(c)); i++) c[1] *= 0.94;
  return c;
}

const isAvoided = ([, c, h], avoid) => c > 3.5 && avoid.some((id) => { const [, from, to] = AVOID[id]; return (h >= from && h < to) || (h + 360 >= from && h + 360 < to); });

// The directions that fit, best first. Directions with an unwanted main color are left out.
export function directions(o) {
  const all = BUSINESS[o.business].ways;
  const fit = all.filter((w) => !isAvoided(w[1], o.avoid));
  return fit.length ? fit : all;
}

// Moves a hue part of the way toward another one, the short way around the wheel.
const toward = (h, goal, by) => { const d = ((goal - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), by); };

// The lightness where a hue can be strongest on a screen, and how strong it gets there.
const peaks = {};
function peak(h, from, to) {
  const id = [Math.round(spin(h)), from, to].join();
  if (peaks[id]) return peaks[id];
  let best = [from, 0];
  for (let l = from; l <= to; l++) {
    let c = 0;
    while (c < 34 && inside([l, c + 0.5, h])) c += 0.5;
    if (c > best[1]) best = [l, c];
  }
  return (peaks[id] = best);
}

function restyle(look, main, accent, fixed) {
  const m = [...main], a = [...accent];
  if (look === 'light') { m[0] = Math.min(80, m[0] + 13); m[1] *= 0.95; a[0] = a[0] > 60 ? a[0] : a[0] - 6; }
  if (look === 'deep') { m[0] = Math.max(18, m[0] - 12); a[0] = Math.max(30, a[0] - 4); }
  if (look === 'soft') { m[1] *= 0.55; a[1] *= 0.6; }
  if (look === 'vivid' || look === 'funky') {
    // A black or grey main color stays: next to it, the accent looks even brighter.
    if (m[1] >= 2) { const [l, c] = peak(m[2], 42, m[2] > 60 && m[2] < 125 ? 86 : 64); m[0] = l; m[1] = c * 0.96; }
    if (look === 'funky') {
      // A third of the way around the wheel clashes on purpose. Take the side that is farther from the usual accent.
      const usual = a[1] < 3 ? m[2] : a[2];
      const from = m[1] < 2 ? usual : m[2];
      const far = (h) => Math.abs(((h - usual + 540) % 360) - 180);
      const sides = [from + 118, from - 118].sort((x, y) => far(y) - far(x));
      // Bright violet with everything looks the same everywhere, so step past it to pink or aqua.
      const violet = spin(sides[0]) > 262 && spin(sides[0]) < 322;
      a[2] = !violet ? sides[0] : far(sides[1]) > 50 ? sides[1] : spin(sides[0]) > 290 ? 345 : 210;
    } else if (a[1] < 3) a[2] = m[1] < 2 ? 40 : m[2] + 165;
    const [l, c] = peak(a[2], 50, 90); a[0] = l; a[1] = c * 0.96;
  }
  if (look === 'warm') a[2] = toward(a[2], 48, 32);
  if (look === 'cool') a[2] = toward(a[2], 235, 38);
  if ((look === 'warm' || look === 'cool') && a[1] < 6) a[1] = 9;
  if (look === 'tone') { a[0] = m[0] > 56 ? m[0] - 30 : m[0] + 34; a[1] = m[1] < 2 ? 1 : m[1] * 0.8; a[2] = m[2]; }
  return [fixed ? main : m, a];
}

export const ORDER = ['main', 'accent', 'bg', 'text', 'soft', 'deep', 'second', 'line'];

// Versions that really look different from each other for these choices.
export function versions(o) {
  const out = [];
  for (const look of Object.keys(LOOK)) {
    const p = make({ ...o, look, count: Math.max(6, o.count) });
    const at = (id) => p.colors.find((c) => c.id === id).rgb;
    const twin = out.some((x) => apart(x.at('main'), at('main')) + apart(x.at('accent'), at('accent')) < 0.075);
    if (look === 'base' || look === 'vivid' || look === 'funky' || look === o.look || !twin) out.push({ look, at, colors: p.colors });
  }
  return out;
}

export function make(o) {
  const ways = directions(o);
  const [name, main0, accent0, why] = ways[((o.way % ways.length) + ways.length) % ways.length];
  const moods = o.mood.map((m) => MOOD[m]);
  const [, pl, pc] = PRICE[o.price];
  const [, al, ac, need] = AUDIENCE[o.audience];
  const dl = moods.reduce((a, m) => a + m[1], 0) / Math.max(1, moods.length) + pl * 0.8 + al * 0.6;
  const mc = moods.reduce((a, m) => a * m[2], 1) ** (1 / Math.max(1, moods.length)) * pc * ac * (o.use === 'social' || o.use === 'poster' ? 1.05 : 1);
  const tune = ([l, c, h], share = 1) => [clamp(l + dl * share, 16, 88), clamp(c * (1 + (mc - 1) * share), 0, 27), h];
  const ink = (c) => (o.print ? printable(c) : c);

  let main = o.own ? toLch(fromHex(o.own)) : ink(tune(main0));
  const [, turn] = HARMONY[o.harmony];
  let accent;
  if (turn === null) accent = tune(accent0, 0.6);
  else if (turn === 0) accent = [main[0] > 58 ? main[0] - 32 : main[0] + 30, main[1] * 0.85, main[2]];
  else accent = [main[0] > 62 ? 46 : 72, clamp(Math.max(main[1], 11) * (turn < 60 ? 1 : 1.05), 8, 19), main[2] + turn];
  if (o.own && turn === null) accent = [main[0] > 62 ? 44 : 74, clamp(Math.max(main[1], 11), 8, 17), main[2] + (main[1] < 3 ? 0 : 165)];
  [main, accent] = restyle(o.look, main, accent, Boolean(o.own));
  // An accent in an unwanted color moves to the nearest color that is allowed.
  if (isAvoided([accent[0], accent[1], spin(accent[2])], o.avoid)) {
    const h = spin(accent[2]);
    const ok = [...Array(36).keys()].map((i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 10).find((d) => !isAvoided([accent[0], accent[1], spin(h + d)], o.avoid));
    accent = ok === undefined ? [accent[0], 2, h] : [accent[0], accent[1], h + ok];
  }
  if (o.look === 'swap' && !o.own) [main, accent] = [accent[0] > 74 ? [70, accent[1], accent[2]] : accent, main];
  if (!o.own) main = ink(main);
  accent = ink(accent);

  const tint = main[1] < 2 ? accent[2] : main[2];
  const bg = o.ground === 'dark' ? [17, Math.min(3, main[1] * 0.25), tint] : o.ground === 'color' ? [clamp(main[0] > 60 ? 95 : 93, 0, 100), clamp(main[1] * 0.28, 1.2, 4), tint] : o.ground === 'white' ? [100, 0, 0] : [97.5, clamp(main[1] * 0.07, 0.3, 0.9), tint];
  const bgRgb = toRgb(bg);
  const dark = o.ground === 'dark';
  if (!o.own) main = readable(main, bgRgb, main[0] > 70 && !dark ? 1.35 : 3);
  if (contrast(toRgb(accent), bgRgb) < 1.35) accent = readable(accent, bgRgb, 1.6);
  if (!o.own) main = ink(main);
  accent = ink(accent);
  // The accent must stand apart from both the main color and the background: use the nearest lightness that does.
  const works = (l) => { const c = toRgb(ink([l, accent[1], accent[2]])); return apart(c, toRgb(main)) >= 0.125 && apart(c, bgRgb) >= 0.13; };
  if (!works(accent[0])) {
    const l = [...Array(34).keys()].map((i) => 20 + i * 2).filter(works).sort((x, y) => Math.abs(x - accent[0]) - Math.abs(y - accent[0]))[0];
    if (l !== undefined) accent = ink([l, accent[1], accent[2]]);
  }
  const text = readable(dark ? [95, 0.8, tint] : [21, Math.min(2.4, 0.6 + main[1] * 0.12), tint], bgRgb, need);

  const list = {
    main, accent, bg, text,
    soft: dark ? [27, clamp(main[1] * 0.35, 0.8, 5), tint] : [90, clamp(main[1] * 0.3, 1, 4.5), tint],
    deep: dark ? [clamp(main[0] - 14, 20, 40), main[1] * 0.75, main[2]] : [clamp(main[0] - 20, 14, 30), clamp(main[1] * 0.65, 0.5, 9), tint],
    second: o.look === 'funky' ? ink([peak(main[2] - 60, 50, 85)[0], peak(main[2] - 60, 50, 85)[1] * 0.85, main[2] - 60]) : ink([clamp(accent[0] - 14, 34, 66), clamp(accent[1] * 0.75, 3, 13), accent[2] + (HARMONY[o.harmony][1] === 0 ? 0 : 32)]),
    line: dark ? [38, 1, tint] : [82, clamp(main[1] * 0.1, 0.4, 1.4), tint],
  };
  if (isAvoided([list.second[0], list.second[1], spin(list.second[2])], o.avoid)) list.second = [list.second[0], accent[1] * 0.7, accent[2]];
  if (apart(toRgb(list.second), toRgb(main)) < 0.08) list.second = [clamp(list.second[0] + (main[0] > 50 ? -14 : 16), 20, 85), list.second[1], list.second[2]];

  const roles = ORDER.slice(0, o.count);
  const colors = roles.map((id) => ({ id, rgb: o.keep[id] ? fromHex(o.keep[id]) : id === 'main' && o.own ? fromHex(o.own) : toRgb(list[id]), kept: Boolean(o.keep[id]) }));
  // Shares always add up to 100, whatever the number of colors.
  const sum = roles.reduce((a, id) => a + ROLE[id][1], 0);
  let left = 100;
  colors.forEach((c) => { c.share = Math.round((ROLE[c.id][1] / sum) * 100); left -= c.share; });
  colors.find((c) => c.id === 'bg').share += left;
  return { name, why, ways: ways.length, index: ((o.way % ways.length) + ways.length) % ways.length, colors };
}
