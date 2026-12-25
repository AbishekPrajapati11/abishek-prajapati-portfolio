import { hex, cmyk, printed, dullsInPrint, inkOn, ase } from '../color-picker/color.js?v=3';
import { make, versions, contrast, directions, ORDER } from './make.js?v=7';
import { BUSINESS, MOOD, PRICE, AUDIENCE, HARMONY, AVOID, USE, PRINTED, ROLE, WHERE, LOOK } from './data.js?v=4';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };

const START = { use: 'brand', business: 'tea', mood: [], price: 'any', audience: 'all', harmony: 'best', ground: 'light', count: 6, print: false, avoid: [], own: '', way: 0, look: 'base', keep: {}, title: '' };
let o = structuredClone(START);
let now = null;

/* ---------- Choices ---------- */

// One answer per question.
function fill(id, list) {
  $(id).append(...Object.entries(list).map(([v, t]) => {
    const b = el('button', 'chip', Array.isArray(t) ? t[0] : t.name ?? t);
    b.type = 'button';
    b.dataset.value = v;
    b.addEventListener('click', () => {
      if (o[id] === v) return;
      o[id] = v;
      if (id === 'business') { o.way = 0; o.look = 'base'; o.keep = {}; }
      if (id === 'use') o.print = PRINTED.has(o.use);
      draw();
    });
    return b;
  }));
}
// On phones the buttons are a row to swipe, so bring the chosen one into view.
function reveal(row) {
  const b = row.querySelector('[aria-pressed="true"]');
  if (!b || row.scrollWidth <= row.clientWidth) return;
  const r = row.getBoundingClientRect(), c = b.getBoundingClientRect();
  if (c.left < r.left + 16 || c.right > r.right - 16) row.scrollLeft += c.left - r.left - (r.width - c.width) / 2;
}
fill('use', USE); fill('business', BUSINESS); fill('price', PRICE); fill('audience', AUDIENCE); fill('harmony', HARMONY);
fill('ground', { light: 'Soft white', white: 'Pure white', color: 'Light tint', dark: 'Dark' });

function chips(id, list, key, most) {
  $(id).append(...Object.entries(list).map(([v, [name]]) => {
    const b = el('button', 'chip', name);
    b.type = 'button';
    b.dataset.value = v;
    b.addEventListener('click', () => {
      const has = o[key].includes(v);
      o[key] = has ? o[key].filter((x) => x !== v) : [...o[key], v].slice(-most);
      o.way = 0;
      draw();
    });
    return b;
  }));
}
chips('mood', MOOD, 'mood', 2);
chips('avoid', AVOID, 'avoid', 4);

$('count').addEventListener('input', (e) => { o.count = Number(e.target.value); draw(); });
$('print').addEventListener('change', (e) => { o.print = e.target.checked; draw(); });
$('title').addEventListener('input', (e) => { o.title = e.target.value.slice(0, 28); draw(); });
$('ownOn').addEventListener('change', (e) => { o.own = e.target.checked ? $('own').value.toUpperCase() : ''; delete o.keep.main; draw(); });
$('own').addEventListener('input', (e) => { $('ownOn').checked = true; o.own = e.target.value.toUpperCase(); delete o.keep.main; draw(); });
$('reset').addEventListener('click', () => { o = structuredClone(START); draw(); });

/* ---------- Palette ---------- */

const inks = (rgb) => cmyk(rgb).map((v, i) => `${'CMYK'[i]}${v}`).join(' ');
const paper = (rgb) => printed(cmyk(rgb)); // how the CMYK version looks

function column(c) {
  const name = ROLE[c.id][0];
  const li = el('li', 'color');
  const head = el('h3', '', name);
  head.append(el('small', '', `${c.share}%`));

  const tile = (kind, rgb, label, value) => {
    const b = el('button', 'tile');
    b.type = 'button';
    b.style.background = hex(rgb);
    b.style.color = inkOn(rgb);
    b.setAttribute('aria-label', `Copy ${name.toLowerCase()} ${kind}: ${value}`);
    const code = el('strong', '', label);
    b.append(el('small', '', kind), code);
    b.addEventListener('click', () => copy(value, code));
    return b;
  };
  const tiles = el('div', 'tiles');
  tiles.append(tile('RGB', c.rgb, hex(c.rgb), hex(c.rgb)), tile('CMYK', paper(c.rgb), inks(c.rgb), cmyk(c.rgb).join(', ')));

  const act = el('div', 'color__act');
  const change = el('label', 'text-btn', 'Change');
  const input = el('input');
  input.type = 'color';
  input.value = hex(c.rgb).toLowerCase();
  input.setAttribute('aria-label', `Change ${name.toLowerCase()}`);
  // "change" and not "input": the list is rebuilt, which would close the color window while dragging.
  input.addEventListener('change', () => { if (c.id === 'main' && o.own) o.own = input.value.toUpperCase(); else o.keep[c.id] = input.value.toUpperCase(); draw(); });
  change.append(input);
  const lock = el('button', 'text-btn color__lock', c.kept ? 'Kept' : 'Keep');
  lock.type = 'button';
  lock.setAttribute('aria-pressed', String(c.kept));
  lock.title = c.kept ? 'Let this color change again' : 'Hold this color while you try other choices';
  lock.addEventListener('click', () => { if (c.kept) delete o.keep[c.id]; else o.keep[c.id] = hex(c.rgb); draw(); });
  act.append(change, lock);

  li.append(head, tiles, el('p', '', WHERE[o.use][c.id]), act);
  return li;
}

// A small picture of a palette on a button.
function strip(at) {
  const s = el('span', 'strip');
  ['bg', 'main', 'accent', 'text'].forEach((id) => { const i = el('i'); i.style.background = hex(at(id)); s.append(i); });
  return s;
}

function draw() {
  now = make(o);
  const get = Object.fromEntries(now.colors.map((c) => [c.id, c.rgb]));

  ['use', 'business', 'price', 'audience', 'harmony', 'ground'].forEach((id) => { $(id).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === o[id]))); reveal($(id)); });
  $('count').value = o.count; $('countText').textContent = o.count; $('print').checked = o.print;
  if (document.activeElement !== $('title')) $('title').value = o.title;
  $('ownOn').checked = Boolean(o.own); if (o.own) $('own').value = o.own.toLowerCase();
  [['mood', 'mood'], ['avoid', 'avoid']].forEach(([id, key]) => $(id).querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(o[key].includes(b.dataset.value)))));
  $('harmonyNote').textContent = HARMONY[o.harmony][2];

  $('ways').hidden = Boolean(o.own);
  $('ways').replaceChildren(...directions(o).map((w, i) => {
    const b = el('button', 'way');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(i === now.index));
    const p = make({ ...o, way: i, look: 'base', keep: {}, count: 8 });
    b.append(strip((id) => p.colors.find((c) => c.id === id).rgb), el('span', '', w[0]));
    b.addEventListener('click', () => { o.way = i; o.look = 'base'; draw(); $('ways').children[i]?.focus({ preventScroll: true }); });
    return b;
  }));
  $('why').textContent = o.own ? 'Your color stays the main color. The others are chosen to support it and stay readable.' : now.why;

  const byShare = [...now.colors].sort((a, b) => b.share - a.share);
  $('bar').replaceChildren(...byShare.map((c) => {
    const i = el('i');
    i.style.flexGrow = c.share;
    i.style.background = hex(c.rgb);
    return i;
  }));
  const dull = byShare.filter((c) => dullsInPrint(c.rgb)).map((c) => ROLE[c.id][0].toLowerCase());
  $('dull').textContent = dull.length ? `Ink can't get as bright as the screen here, so this will look duller on paper: ${dull.join(', ')}.` : '';
  $('colors').replaceChildren(...byShare.map(column));

  $('versions').replaceChildren(...versions(o).map((x) => {
    const li = el('li');
    const b = el('button', 'version');
    b.type = 'button';
    b.setAttribute('aria-pressed', String(x.look === o.look));
    b.append(strip(x.at), el('span', '', LOOK[x.look][0]));
    b.addEventListener('click', () => { o.look = x.look; draw(); $('versions').querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true }); });
    li.append(b);
    return li;
  }));
  $('lookNote').textContent = LOOK[o.look][1];

  const v = { ...get };
  v.soft ??= get.bg; v.deep ??= get.main; v.second ??= get.accent; v.line ??= get.text;
  const p = $('preview');
  Object.entries(v).forEach(([k, rgb]) => p.style.setProperty(`--p-${k}`, hex(rgb)));
  const on = (rgb) => hex([get.bg, get.text].sort((a, b) => contrast(b, rgb) - contrast(a, rgb))[0]);
  ['main', 'accent', 'deep', 'soft'].forEach((k) => p.style.setProperty(`--p-on-${k}`, on(v[k])));
  p.dataset.use = o.use;
  p.querySelectorAll('[data-name]').forEach((n) => { n.textContent = o.title.trim() || 'Your Brand'; });
  p.querySelectorAll('[data-first]').forEach((n) => { n.textContent = [...(o.title.trim() || 'Your Brand')][0].toUpperCase(); });
  p.querySelectorAll('[data-line]').forEach((n) => { n.textContent = BUSINESS[o.business].line; });

  const bestOnMain = contrast(get.bg, get.main) >= contrast(get.text, get.main) ? ['bg', 'Background color'] : ['text', 'Text color'];
  const bestOnAccent = contrast(get.bg, get.accent) >= contrast(get.text, get.accent) ? ['bg', 'Background color'] : ['text', 'Text color'];
  const tests = [['Text on background', get.text, get.bg], [`${bestOnMain[1]} on main color`, get[bestOnMain[0]], get.main], [`${bestOnAccent[1]} on accent`, get[bestOnAccent[0]], get.accent], ['Main color on background', get.main, get.bg], ['Accent on background', get.accent, get.bg]];
  $('tests').replaceChildren(...tests.map(([name, a, b]) => {
    const r = contrast(a, b);
    const li = el('li');
    const s = el('span', 'tests__sample', 'Aa');
    s.style.color = hex(a); s.style.background = hex(b);
    li.append(s, el('span', '', name), el('strong', '', r >= 4.5 ? 'Good for all text' : r >= 3 ? 'Big text only' : 'Not for text, only shapes'));
    return li;
  }));
  history.replaceState(null, '', write() ? `#${write()}` : location.pathname);
}

/* ---------- Link that remembers the choices ---------- */

function write() {
  const q = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => {
    if (JSON.stringify(v) === JSON.stringify(START[k])) return;
    q.set(k, k === 'keep' ? Object.entries(v).map(([r, c]) => `${r}${c.slice(1)}`).join('.') : Array.isArray(v) ? v.join('.') : String(v).replace('#', ''));
  });
  return q.toString();
}
function read() {
  const q = new URLSearchParams(location.hash.slice(1));
  const s = structuredClone(START);
  const lists = { use: USE, business: BUSINESS, price: PRICE, audience: AUDIENCE, harmony: HARMONY, look: LOOK, ground: { light: 1, white: 1, color: 1, dark: 1 } };
  Object.entries(lists).forEach(([k, list]) => { if (Object.hasOwn(list, q.get(k) ?? '')) s[k] = q.get(k); });
  s.mood = (q.get('mood') || '').split('.').filter((m) => Object.hasOwn(MOOD, m)).slice(0, 2);
  s.avoid = (q.get('avoid') || '').split('.').filter((m) => Object.hasOwn(AVOID, m)).slice(0, 4);
  const count = Number(q.get('count')); if (count >= 4 && count <= 8) s.count = Math.round(count);
  const way = Number(q.get('way')); if (Number.isInteger(way) && Math.abs(way) < 1000) s.way = way;
  s.print = q.get('print') === 'true';
  if (/^[0-9A-F]{6}$/i.test(q.get('own') || '')) s.own = `#${q.get('own').toUpperCase()}`;
  (q.get('keep') || '').split('.').forEach((t) => { const m = t.match(/^([a-z]+)([0-9A-F]{6})$/); if (m && ORDER.includes(m[1])) s.keep[m[1]] = `#${m[2]}`; });
  s.title = (q.get('title') || '').slice(0, 28);
  return s;
}

/* ---------- Copy and save ---------- */

async function copy(text, button) {
  const before = button.dataset.label ?? (button.dataset.label = button.textContent);
  try { await navigator.clipboard.writeText(text); button.textContent = 'Copied'; $('note').textContent = ''; } catch { $('note').textContent = `Your browser blocked copying. Copy it by hand: ${text}`; }
  clearTimeout(button.timer);
  button.timer = setTimeout(() => { button.textContent = before; }, 1200);
}
function save(blob, name) {
  const a = el('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const file = (kind) => `${(o.title.trim() || heading()).toLowerCase().replace(/[^\w]+/g, '-').replace(/^-+|-+$/g, '') || 'palette'}-${kind}`;
[['ase', false, 'rgb'], ['aseCmyk', true, 'cmyk']].forEach(([id, print, kind]) => $(id).addEventListener('click', () => save(new Blob([ase(now.colors.map((c) => c.rgb), print, now.colors.map((c) => ROLE[c.id][0]))], { type: 'application/octet-stream' }), `${file(kind)}.ase`)));
$('css').addEventListener('click', (e) => copy(`:root {\n${now.colors.map((c) => `  --${c.id}: ${hex(c.rgb)};`).join('\n')}\n}`, e.currentTarget));
$('link').addEventListener('click', (e) => copy(location.href, e.currentTarget));

const heading = () => `${o.own ? 'Built around your color' : now.name}${o.look === 'base' ? '' : `, ${LOOK[o.look][0].toLowerCase()}`}`;

// A one-page guide to send to a client.
$('png').addEventListener('click', () => {
  const list = [...now.colors].sort((a, b) => b.share - a.share);
  const c = el('canvas');
  c.width = 1600; c.height = 510 + list.length * 130;
  const x = c.getContext('2d');
  const font = (w, s) => { x.font = `${w} ${s}px 'Anek Devanagari', sans-serif`; };
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#1c1517'; font(700, 72); x.fillText(o.title.trim() || heading(), 80, 130);
  x.fillStyle = '#5b5153'; font(400, 32);
  let line = '', y = 186;
  `${$('why').textContent}${o.look === 'base' ? '' : ` ${LOOK[o.look][1]}`}`.split(' ').forEach((w) => { if (x.measureText(`${line}${w}`).width > 1400) { x.fillText(line, 80, y); y += 42; line = ''; } line += `${w} `; });
  x.fillText(line, 80, y);
  let at = 80;
  list.forEach((k) => { const w = (k.share / 100) * 1440; x.fillStyle = hex(k.rgb); x.fillRect(at, 270, w + 1, 110); at += w; });
  x.strokeStyle = '#d5cfd0'; x.strokeRect(80, 270, 1440, 110);
  list.forEach((k, i) => {
    const top = 430 + i * 130;
    x.fillStyle = hex(k.rgb); x.fillRect(80, top, 75, 100); x.fillStyle = hex(paper(k.rgb)); x.fillRect(155, top, 75, 100); x.strokeRect(80, top, 150, 100);
    x.fillStyle = '#1c1517'; font(700, 36); x.fillText(`${ROLE[k.id][0]}, ${k.share}%`, 265, top + 44);
    x.fillStyle = '#5b5153'; font(400, 28); x.fillText(WHERE[o.use][k.id], 265, top + 84, 800);
    x.fillStyle = '#1c1517'; font(600, 28); x.textAlign = 'right'; x.fillText(hex(k.rgb), 1520, top + 44); x.fillText(cmyk(k.rgb).map((v, n) => `${'CMYK'[n]}${v}`).join(' '), 1520, top + 84); x.textAlign = 'left';
  });
  x.fillStyle = '#5b5153'; font(400, 24); x.fillText('Each square: left half is the screen color (RGB), right half is about how it prints (CMYK).', 80, c.height - 34);
  c.toBlob((b) => save(b, `${file('color-guide')}.png`), 'image/png');
});

o = read();
draw();
// A shared link can carry advanced settings, so show where it came from.
if (['mood', 'price', 'audience', 'harmony', 'ground', 'count', 'avoid', 'own'].some((k) => JSON.stringify(o[k]) !== JSON.stringify(START[k]))) $('tune').open = true;
addEventListener('hashchange', () => { if (location.hash.slice(1) !== write()) { o = read(); draw(); } });
