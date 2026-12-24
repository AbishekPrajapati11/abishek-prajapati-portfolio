// Color math: conversions, finding a palette, and the Adobe swatch file.

export const hex = ([r, g, b]) => `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()}`;

export function hsl([r, g, b]) {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z), min = Math.min(x, y, z), d = max - min, l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = !d ? 0 : max === x ? ((y - z) / d + 6) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  return [Math.round(h * 60) % 360, Math.round(s * 100), Math.round(l * 100)];
}

const linear = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const LINEAR = Float64Array.from({ length: 256 }, (_, i) => linear(i));

// OKLab: distances in it match how different two colors look.
export function oklab([r, g, b]) {
  const R = LINEAR[r], G = LINEAR[g], B = LINEAR[b];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// How a CMYK mix looks when printed on coated paper, as RGB. This is the well-known
// polynomial fit of the US Web Coated (SWOP) press standard that PDF viewers use.
function press([C, M, Y, K]) {
  const [c, m, y, k] = [C / 100, M / 100, Y / 100, K / 100];
  const r = 255 + c * (-4.387332384609988 * c + 54.48615194189176 * m + 18.82290502165302 * y + 212.25662451639585 * k - 285.2331026137004)
    + m * (1.7149763477362134 * m - 5.6096736904047315 * y - 17.873870861415444 * k - 5.497006427196366)
    + y * (-2.5217340131683033 * y - 21.248923337353073 * k + 17.5119270841813) + k * (-21.86122147463605 * k - 189.48180835922747);
  const g = 255 + c * (8.841041422036149 * c + 60.118027045597366 * m + 6.871425592049007 * y + 31.159100130055922 * k - 79.2970844816548)
    + m * (-15.310361306967817 * m + 17.575251261109482 * y + 131.35250912493976 * k - 190.9453302588951)
    + y * (4.444339102852739 * y + 9.8632861493405 * k - 24.86741582555878) + k * (-20.737325471181034 * k - 187.80453709719578);
  const b = 255 + c * (0.8842522430003296 * c + 8.078677503112928 * m + 30.89978309703729 * y - 0.23883238689178934 * k - 14.183576799673286)
    + m * (10.49593273432072 * m + 63.02378494754052 * y + 50.606957656360734 * k - 112.23884253719248)
    + y * (0.03296041114873217 * y + 115.60384449646641 * k - 193.58209356861505) + k * (-22.33816807309886 * k - 180.12613974708367);
  return [r, g, b];
}
export const printed = (ink) => press(ink).map((v) => Math.min(255, Math.max(0, Math.round(v))));

const MAX_INK = 300; // more ink than this in one spot dries badly on most presses

// Finds the ink mix whose printed look is closest to this color.
const known = new Map();
export function cmyk(rgb) {
  const id = rgb.join();
  if (known.has(id)) return known.get(id);
  const want = oklab(rgb);
  const dark = 1 - Math.max(...rgb) / 255;
  const wantK = Math.max(0, (dark - 0.25) / 0.75) * 85; // dark colors get their depth from black ink
  const cost = (v) => {
    const ink = v[0] + v[1] + v[2] + v[3];
    const raw = press(v);
    const past = raw.reduce((a, x) => a + Math.max(0, -x) + Math.max(0, x - 255), 0); // darker than black is wasted ink
    return dist(oklab(raw.map((x) => Math.min(255, Math.max(0, Math.round(x))))), want) + past * 0.0004 + Math.abs(v[3] - wantK) * 0.00012 + Math.max(0, ink - MAX_INK) * 0.002 + ink * 0.000004;
  };
  let best = null, score = Infinity;
  for (const k of [0, wantK, 90]) {
    const rest = Math.max(0.05, 1 - k / 100);
    let v = [...rgb.map((x) => Math.min(100, Math.max(0, ((1 - x / 255 - k / 100) / rest) * 100))), k].map(Math.round);
    let now = cost(v);
    for (const step of [16, 8, 4, 2, 1]) {
      for (let better = true; better;) {
        better = false;
        for (let i = 0; i < 4; i++) for (const d of [step, -step]) for (let j = i; j < 4; j++) for (const e of j === i ? [0] : [0, step, -step]) {
          const t = [...v];
          t[i] += d; if (j !== i) t[j] += e;
          if (t.some((x) => x < 0 || x > 100)) continue;
          const c = cost(t);
          if (c < now - 1e-9) { v = t; now = c; better = true; }
        }
      }
    }
    if (now < score) { score = now; best = v; }
  }
  best = best.map((v) => (v < 3 ? 0 : v)); // traces of ink only add dirt
  if (Math.min(...rgb) >= 254) best = [0, 0, 0, 0];
  if (Math.max(...rgb) <= 6) best = [75, 68, 67, 90]; // the usual rich black
  known.set(id, best);
  return best;
}

// True when ink can't get close, like neon green or strong blue.
export const dullsInPrint = (rgb) => Math.max(...rgb) > 40 && dist(oklab(printed(cmyk(rgb))), oklab(rgb)) > 0.06;

// White or black text, whichever is easier to read on this color.
export const inkOn = ([r, g, b]) => (0.2126 * LINEAR[r] + 0.7152 * LINEAR[g] + 0.0722 * LINEAR[b] > 0.179 ? '#000000' : '#FFFFFF');

// Finds the groups of similar colors in a picture, biggest first.
export function groups(data) {
  const bins = new Map();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 128) continue; // see-through
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3);
    let b = bins.get(key);
    if (!b) bins.set(key, (b = [0, 0, 0, 0]));
    b[0] += data[i]; b[1] += data[i + 1]; b[2] += data[i + 2]; b[3]++;
  }
  const points = [...bins.values()].map(([r, g, b, n]) => { const rgb = [r, g, b].map((v) => Math.round(v / n)); return { rgb, n, lab: oklab(rgb) }; }).sort((a, b) => b.n - a.n);
  if (!points.length) return [];

  // Start from colors that are far apart, so small bright spots get a chance.
  const centers = [points[0].lab];
  const near = points.map((p) => dist(p.lab, centers[0]));
  while (centers.length < Math.min(18, points.length)) {
    let best = -1, score = 0;
    points.forEach((p, i) => { const s = near[i] ** 2 * Math.sqrt(p.n); if (s > score) { score = s; best = i; } });
    if (best < 0) break;
    centers.push(points[best].lab);
    points.forEach((p, i) => { near[i] = Math.min(near[i], dist(p.lab, points[best].lab)); });
  }
  let sets = [];
  for (let round = 0; round < 12; round++) {
    sets = centers.map(() => ({ n: 0, lab: [0, 0, 0], items: [] }));
    points.forEach((p) => {
      let at = 0, d = Infinity;
      centers.forEach((c, i) => { const e = dist(p.lab, c); if (e < d) { d = e; at = i; } });
      const s = sets[at];
      s.n += p.n; s.items.push(p);
      p.lab.forEach((v, i) => { s.lab[i] += v * p.n; });
    });
    sets.forEach((s, i) => { if (s.n) centers[i] = s.lab.map((v) => v / s.n); });
  }
  // Use a color that is really in the picture, not an average that may be nowhere in it.
  return sets.map((s, i) => ({ s, c: centers[i] })).filter(({ s }) => s.n).map(({ s, c }) => {
    const real = s.items.reduce((a, b) => (dist(b.lab, c) - Math.log(b.n + 1) * 0.004 < dist(a.lab, c) - Math.log(a.n + 1) * 0.004 ? b : a));
    return { rgb: real.rgb, lab: real.lab, n: s.n };
  }).sort((a, b) => b.n - a.n);
}

// Picks colors that matter and look different from each other, then sorts dark to light.
export function palette(found, count) {
  const total = found.reduce((a, g) => a + g.n, 0);
  const rank = (g) => Math.sqrt(g.n / total) * (1 + 3.5 * Math.hypot(g.lab[1], g.lab[2]));
  const left = [...found].filter((g) => g.n / total > 0.0008).sort((a, b) => rank(b) - rank(a));
  const picked = [];
  for (const gap of [0.13, 0.08, 0.045, 0]) {
    for (const g of left) {
      if (picked.length >= count) break;
      if (!picked.includes(g) && picked.every((p) => dist(p.lab, g.lab) > gap)) picked.push(g);
    }
  }
  return picked.sort((a, b) => a.lab[0] - b.lab[0]).map((g) => g.rgb);
}

// Adobe Swatch Exchange, for Illustrator, Photoshop and InDesign.
export function ase(colors, print = false, labels = []) {
  const names = colors.map((c) => (print ? `C=${cmyk(c).join(' ').replace(' ', ' M=').replace(/ (\d+) (\d+)$/, ' Y=$1 K=$2')}` : hex(c)));
  labels.forEach((l, i) => { names[i] = `${l} ${names[i]}`; });
  const sizes = names.map((n) => 2 + (n.length + 1) * 2 + 4 + (print ? 16 : 12) + 2);
  const view = new DataView(new ArrayBuffer(12 + sizes.reduce((a, b) => a + b + 6, 0)));
  let at = 0;
  const u16 = (v) => { view.setUint16(at, v); at += 2; };
  const u32 = (v) => { view.setUint32(at, v); at += 4; };
  const f32 = (v) => { view.setFloat32(at, v); at += 4; };
  const word = (t) => [...t].forEach((c) => view.setUint8(at++, c.charCodeAt(0)));
  word('ASEF'); u16(1); u16(0); u32(colors.length);
  colors.forEach((rgb, i) => {
    u16(1); u32(sizes[i]); u16(names[i].length + 1);
    [...names[i]].forEach((c) => u16(c.charCodeAt(0))); u16(0);
    if (print) { word('CMYK'); cmyk(rgb).forEach((v) => f32(v / 100)); } else { word('RGB '); rgb.forEach((v) => f32(v / 255)); }
    u16(2);
  });
  return view.buffer;
}
