import { hex, hsl, cmyk, printed, dullsInPrint, inkOn, groups, palette, ase } from './color.js?v=3';

const $ = (id) => document.getElementById(id);
const canvas = $('photo');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const loupe = $('loupe');
const zoom = loupe.getContext('2d');
let found = [];
let colors = [];
let spot = null;
let print = false;
let fileName = 'palette';

const say = (text) => { $('note').textContent = text; };

/* ---------- Photo ---------- */

async function open(source, name = 'palette') {
  let bitmap;
  try {
    bitmap = await createImageBitmap(source);
  } catch {
    say("That file didn't open. Use a JPG, PNG, WebP or GIF. iPhone HEIC photos need to be saved as JPG first.");
    return;
  }
  const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const small = Math.min(1, 220 / Math.max(canvas.width, canvas.height));
  const mini = document.createElement('canvas');
  mini.width = Math.max(1, Math.round(canvas.width * small));
  mini.height = Math.max(1, Math.round(canvas.height * small));
  const m = mini.getContext('2d');
  m.imageSmoothingQuality = 'high';
  m.drawImage(bitmap, 0, 0, mini.width, mini.height);
  bitmap.close();
  found = groups(m.getImageData(0, 0, mini.width, mini.height).data);

  fileName = name.replace(/\.[^.]+$/, '').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '') || 'palette';
  document.body.classList.add('has-photo');
  say(found.length ? '' : 'This picture is fully see-through, so there are no colors to find.');
  makePalette();
  pick(canvas.width / 2, canvas.height / 2);
}

/* ---------- One color ---------- */

const FORMATS = {
  HEX: (c) => hex(c),
  RGB: (c) => `rgb(${c.join(', ')})`,
  HSL: (c) => { const [h, s, l] = hsl(c); return `hsl(${h}, ${s}%, ${l}%)`; },
  CMYK: (c) => cmyk(c).join(', '),
};

function show(rgb) {
  $('swatch').style.background = hex(rgb);
  $('swatch').style.color = inkOn(rgb);
  $('swatchHex').textContent = hex(rgb);
  const paper = printed(cmyk(rgb));
  $('paper').style.background = hex(paper);
  $('paper').style.color = inkOn(paper);
  $('paperText').textContent = dullsInPrint(rgb) ? 'Printed, about like this. Ink cannot get this bright.' : 'Printed, about like this';
  Object.entries(FORMATS).forEach(([name, make]) => { $(`value-${name}`).textContent = make(rgb); });
}

function pick(x, y) {
  x = Math.min(canvas.width - 1, Math.max(0, Math.floor(x)));
  y = Math.min(canvas.height - 1, Math.max(0, Math.floor(y)));
  spot = [x, y];
  const [r, g, b, a] = ctx.getImageData(x, y, 1, 1).data;
  if (a < 128) { say('That spot is see-through. Pick another one.'); return; }
  say('');
  show([r, g, b]);
}

// A round zoom beside the pointer, with the exact pixel in the middle.
function look(x, y) {
  const n = 11, size = loupe.width / n;
  zoom.imageSmoothingEnabled = false;
  zoom.fillStyle = '#fff';
  zoom.fillRect(0, 0, loupe.width, loupe.height);
  zoom.drawImage(canvas, x - 5, y - 5, n, n, 0, 0, loupe.width, loupe.height);
  zoom.lineWidth = 4; zoom.strokeStyle = '#fff'; zoom.strokeRect(5 * size, 5 * size, size, size);
  zoom.lineWidth = 2; zoom.strokeStyle = '#000'; zoom.strokeRect(5 * size, 5 * size, size, size);
  const box = canvas.getBoundingClientRect();
  const left = box.left + ((x + 0.5) / canvas.width) * box.width;
  const top = box.top + ((y + 0.5) / canvas.height) * box.height;
  const wrap = $('stage').getBoundingClientRect();
  const w = loupe.offsetWidth || 132;
  loupe.style.left = `${Math.min(wrap.width - w, Math.max(0, left - wrap.left - w / 2))}px`;
  loupe.style.top = `${top - wrap.top - w - 22 < -40 ? top - wrap.top + 26 : top - wrap.top - w - 22}px`;
  loupe.classList.add('is-on');
}
const place = (e) => {
  const r = canvas.getBoundingClientRect();
  return [Math.floor(((e.clientX - r.left) / r.width) * canvas.width), Math.floor(((e.clientY - r.top) / r.height) * canvas.height)];
};
canvas.addEventListener('pointermove', (e) => { const [x, y] = place(e); look(x, y); if (e.buttons) pick(x, y); });
canvas.addEventListener('pointerdown', (e) => { const [x, y] = place(e); look(x, y); pick(x, y); });
['pointerleave', 'pointercancel', 'blur'].forEach((n) => canvas.addEventListener(n, () => loupe.classList.remove('is-on')));
canvas.addEventListener('keydown', (e) => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!step || !spot) return;
  e.preventDefault();
  const by = e.shiftKey ? 10 : 1;
  pick(spot[0] + step[0] * by, spot[1] + step[1] * by);
  look(...spot);
});

/* ---------- Palette ---------- */

const inks = (c) => cmyk(c).map((v, i) => `${'CMYK'[i]}${v}`).join(' ');

function makePalette() {
  const want = Number($('count').value);
  colors = palette(found, want);
  $('countText').textContent = want;
  $('palette').replaceChildren(...colors.map((rgb, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    const look = print ? printed(cmyk(rgb)) : rgb;
    const name = print ? inks(rgb) : hex(rgb);
    b.style.background = hex(look);
    b.style.color = inkOn(look);
    b.style.setProperty('--i', i);
    b.textContent = name;
    b.setAttribute('aria-label', `Copy ${name}`);
    b.addEventListener('click', () => { show(rgb); copy(print ? cmyk(rgb).join(', ') : name, b); });
    li.append(b);
    return li;
  }));
  $('css').hidden = print;
  $('ase').textContent = print ? 'Save CMYK for Adobe (.ase)' : 'Save RGB for Adobe (.ase)';
  $('dull').textContent = print && colors.some(dullsInPrint) ? 'Some colors here are brighter than ink can print, so they look duller on paper.' : '';
  ['css', 'png', 'ase'].forEach((id) => { $(id).disabled = !colors.length; });
}
$('count').addEventListener('input', makePalette);
document.querySelectorAll('[name="use"]').forEach((r) => r.addEventListener('change', () => { print = r.value === 'print'; makePalette(); }));

/* ---------- Copy and save ---------- */

async function copy(text, button) {
  const before = button.dataset.label ?? (button.dataset.label = button.textContent);
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    say(`Your browser blocked copying. Copy it by hand: ${text}`);
  }
  clearTimeout(button.timer);
  button.timer = setTimeout(() => { button.textContent = before; }, 1200);
}
document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', () => copy($(`value-${b.dataset.copy}`).textContent, b)));
$('css').addEventListener('click', (e) => copy(`:root {\n${colors.map((c, i) => `  --color-${i + 1}: ${hex(c)};`).join('\n')}\n}`, e.currentTarget));

function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
$('ase').addEventListener('click', () => save(new Blob([ase(colors, print)], { type: 'application/octet-stream' }), `${fileName}-${print ? 'cmyk' : 'rgb'}.ase`));
$('png').addEventListener('click', () => {
  const c = document.createElement('canvas');
  c.width = colors.length * 240; c.height = 420;
  const x = c.getContext('2d');
  colors.forEach((rgb, i) => {
    const look = print ? printed(cmyk(rgb)) : rgb;
    x.fillStyle = hex(look); x.fillRect(i * 240, 0, 240, 420);
    x.fillStyle = inkOn(look); x.font = "600 34px 'Anek Devanagari', sans-serif";
    if (print) cmyk(rgb).forEach((v, n) => x.fillText(`${'CMYK'[n]} ${v}`, i * 240 + 26, 258 + n * 42));
    else x.fillText(hex(rgb), i * 240 + 26, 384);
  });
  c.toBlob((blob) => save(blob, `${fileName}-${print ? 'cmyk' : 'rgb'}.png`), 'image/png');
});

/* ---------- Getting a photo in ---------- */

const first = (files) => [...(files || [])].find((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|avif|bmp|heic)$/i.test(f.name));
const take = (files) => { const f = first(files); if (f) open(f, f.name); else if (files?.length) say('That is not a picture. Use a JPG, PNG, WebP or GIF.'); };
$('file').addEventListener('change', (e) => { take(e.target.files); e.target.value = ''; });
document.querySelectorAll('[data-choose]').forEach((b) => b.addEventListener('click', () => $('file').click()));
$('example').addEventListener('click', async () => open(await (await fetch('/tools/color-picker/example.webp')).blob(), 'chiya'));
addEventListener('paste', (e) => { if (e.clipboardData?.files.length) take(e.clipboardData.files); });
let over = 0;
addEventListener('dragenter', (e) => { e.preventDefault(); over++; document.body.classList.add('is-drop'); });
addEventListener('dragleave', () => { over = Math.max(0, over - 1); if (!over) document.body.classList.remove('is-drop'); });
addEventListener('dragover', (e) => e.preventDefault());
addEventListener('drop', (e) => { e.preventDefault(); over = 0; document.body.classList.remove('is-drop'); take(e.dataTransfer.files); });
