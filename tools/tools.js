// Small working versions of the tools, using the same code as the full pages.
import { romanToUnicode } from './nepali-typing/roman.js?v=5';
import { toUnicode, fromUnicode } from './nepali-typing/fonts.js?v=2';
import { hex, inkOn } from './color-picker/color.js?v=3';
import { make } from './palette-maker/make.js?v=7';
import { BUSINESS, ROLE } from './palette-maker/data.js?v=4';

const $ = (id) => document.getElementById(id);

/* Text */
const link = (input, output, run) => {
  const show = () => { $(output).textContent = run($(input).value); };
  $(input).addEventListener('input', show);
  return show;
};
const showRoman = link('roman', 'romanOut', (t) => romanToUnicode(t));
link('uni', 'uniOut', (t) => fromUnicode(t).text)();
link('old', 'oldOut', (t) => toUnicode(t))();
showRoman();

// On arrival the first example types itself once. It stops when the visitor takes over.
const roman = $('roman');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && document.activeElement !== roman) {
  const line = roman.defaultValue;
  let n = 0;
  roman.value = '';
  showRoman();
  const timer = setInterval(() => {
    roman.value = line.slice(0, ++n);
    showRoman();
    if (n >= line.length) clearInterval(timer);
  }, 90);
  ['focus', 'pointerdown'].forEach((e) => roman.addEventListener(e, () => clearInterval(timer), { once: true }));
}

/* Photo */
const photo = $('photo'), img = photo.querySelector('img'), code = $('code');
let ctx;
function pick(px, py) {
  if (!img.naturalWidth) return;
  if (!ctx) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
  }
  // The picture is cropped to fill its frame, so undo that crop.
  const w = photo.clientWidth, h = photo.clientHeight, s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const at = (p, box, full) => Math.min(full - 1, Math.max(0, Math.floor((p - (box - full * s) / 2) / s)));
  const rgb = [...ctx.getImageData(at(px, w, img.naturalWidth), at(py, h, img.naturalHeight), 1, 1).data].slice(0, 3);
  photo.style.setProperty('--x', `${px}px`);
  photo.style.setProperty('--y', `${py}px`);
  code.querySelector('i').style.background = hex(rgb);
  code.querySelector('b').textContent = hex(rgb);
}
const follow = (e) => { const r = photo.getBoundingClientRect(); pick(e.clientX - r.left, e.clientY - r.top); };
photo.addEventListener('pointermove', follow);
photo.addEventListener('pointerdown', follow);
const first = () => pick(photo.clientWidth * 0.5, photo.clientHeight * 0.88);
if (img.complete) first(); else img.addEventListener('load', first, { once: true });

/* Palette */
const BASE = { use: 'brand', mood: [], price: 'any', audience: 'all', harmony: 'best', ground: 'light', count: 5, print: false, avoid: [], own: '', way: 0, look: 'base', keep: {}, title: '' };
function palette(business) {
  const p = make({ ...BASE, business });
  $('swatches').replaceChildren(...[...p.colors].sort((a, b) => b.share - a.share).map((c) => {
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
    li.style.background = hex(c.rgb);
    li.style.color = inkOn(c.rgb);
    b.textContent = ROLE[c.id][0].replace(' color', '');
    s.textContent = hex(c.rgb);
    li.append(b, s);
    return li;
  }));
  $('reason').textContent = p.why;
  $('makerLink').href = `/tools/palette-maker/#business=${business}`;
  $('kinds').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === business)));
}
$('kinds').append(...['luxury', 'tea', 'kids', 'sport', 'travel'].map((id) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.dataset.value = id;
  b.textContent = BUSINESS[id].name;
  b.addEventListener('click', () => palette(id));
  return b;
}));
palette('luxury');
