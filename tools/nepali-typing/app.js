import { romanToUnicode } from './roman.js?v=5';
import { FONTS, fromUnicode, toUnicode } from './fonts.js?v=2';
import { store } from '/assets/js/consent.js?v=1';

const $ = (id) => document.getElementById(id);
const input = $('input'), output = $('output'), note = $('note');

const GREETING = 'नमस्ते, तपाईंलाई कस्तो छ?';
let fontId = 'preeti';
const fontName = () => FONTS[fontId].name;

const MODES = {
  type: {
    labels: () => ['English letters', 'Nepali Unicode'],
    hint: () => 'Write here',
    sample: () => 'namaste, tapailai kasto chha?',
    run: (t) => ({ text: romanToUnicode(t, $('words').checked) }),
    back: 'to-preeti', backLabel: () => `Turn into ${fontName()}`,
  },
  'to-preeti': {
    labels: () => ['Unicode', fontName()],
    hint: () => 'यहाँ लेख्नुहोस्',
    sample: () => GREETING,
    run: (t) => fromUnicode(t, fontId),
    back: 'to-unicode', backLabel: () => 'Convert this back',
  },
  'to-unicode': {
    labels: () => [fontName(), 'Unicode'],
    hint: () => `Paste ${fontName()} text here`,
    sample: () => fromUnicode(GREETING, fontId).text,
    run: (t) => ({ text: toUnicode(t, fontId) }),
    back: 'to-preeti', backLabel: () => 'Convert this back',
  },
};
const names = Object.keys(MODES);
const texts = { type: '', 'to-preeti': '', 'to-unicode': '' };
// Text from last time, kept only in this browser and only after "Accept".
try { Object.assign(texts, JSON.parse(store.get('nepali-text') || '{}')); } catch { /* unreadable, start empty */ }
let saveTimer;
const save = () => {
  if (names.some((n) => texts[n])) store.keep('nepali-text', JSON.stringify(texts));
  else store.remove('nepali-text');
};
addEventListener('pagehide', save);
document.addEventListener('storage-answer', save);
let mode = 'type';

function convert() {
  texts[mode] = input.value;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 400);
  const { text, left = [] } = MODES[mode].run(input.value);
  output.value = text;
  $('swap').hidden = $('copy').disabled = !text;
  const signs = left.filter((c) => !/[a-z]/i.test(c));
  if (signs.length < left.length) signs.unshift('English letters');
  note.textContent = signs.length
    ? `${fontName()} has no key for: ${signs.slice(0, 10).join(' ')}. They were left as they are, so set them in another font.`
    : '';
}

function showFont() {
  const on = $('font').checked && !$('fontRow').hidden;
  input.classList.toggle('is-font', on && mode === 'to-unicode');
  output.classList.toggle('is-font', on && mode === 'to-preeti');
  document.documentElement.style.setProperty('--old-font', `'Old ${fontName()}'`);
}

function moveLine() {
  const tab = $(`tab-${mode}`);
  tab.parentElement.style.setProperty('--x', `${tab.offsetLeft}px`);
  tab.parentElement.style.setProperty('--w', tab.offsetWidth / 100);
}

// Offer the real look only when the chosen font is on this computer.
let hasFont = false;
async function checkFont() {
  const id = fontId;
  const found = await document.fonts.load(`20px 'Old ${fontName()}'`, 'k').catch(() => []);
  if (id !== fontId) return;
  hasFont = found.length > 0 && found[0].status === 'loaded';
  $('fontRow').hidden = mode === 'type' || !hasFont;
  showFont();
}

function setFont(id) {
  fontId = id;
  $('pick').querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === id)));
  document.querySelectorAll('[data-font-name]').forEach((el) => { el.textContent = fontName(); });
  hasFont = false;
  setMode(mode);
  checkFont();
}

function setMode(next, text) {
  mode = next;
  const m = MODES[mode];
  document.body.dataset.mode = mode; // each mode has its own color
  if (text !== undefined) texts[mode] = text;
  names.forEach((n) => {
    const on = n === mode;
    $(`tab-${n}`).setAttribute('aria-selected', String(on));
    $(`tab-${n}`).tabIndex = on ? 0 : -1;
    $(`help-${n}`).hidden = !on;
  });
  $('panel').setAttribute('aria-labelledby', `tab-${mode}`);
  [$('inputLabel').textContent, $('outputLabel').textContent] = m.labels();
  $('swap').textContent = m.backLabel();
  input.placeholder = m.hint();
  input.lang = mode === 'to-preeti' ? 'ne' : 'en';
  output.lang = mode === 'to-preeti' ? 'en' : 'ne';
  $('wordsRow').hidden = mode !== 'type';
  $('pickRow').hidden = mode === 'type';
  $('fontRow').hidden = mode === 'type' || !hasFont;
  input.value = texts[mode];
  moveLine();
  showFont();
  convert();
  history.replaceState(null, '', mode === 'type' ? location.pathname : `#${mode}`);
}

names.forEach((n, i) => {
  const tab = $(`tab-${n}`);
  tab.addEventListener('click', () => setMode(n));
  tab.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const to = names[(i + step + names.length) % names.length];
    setMode(to);
    $(`tab-${to}`).focus();
  });
});

input.addEventListener('input', convert);
$('words').addEventListener('change', convert);
$('font').addEventListener('change', showFont);
$('sample').addEventListener('click', () => { input.value = MODES[mode].sample(); convert(); input.focus(); });
$('clear').addEventListener('click', () => { input.value = ''; convert(); input.focus(); });
$('swap').addEventListener('click', () => { setMode(MODES[mode].back, output.value); input.focus(); });

let timer;
$('copy').addEventListener('click', async () => {
  let ok = true;
  try {
    await navigator.clipboard.writeText(output.value);
  } catch {
    output.select();
    ok = document.execCommand('copy');
  }
  $('copy').textContent = ok ? 'Copied' : 'Copy';
  if (!ok) note.textContent = 'Your browser blocked copying. The text is selected, so press Ctrl+C.';
  clearTimeout(timer);
  timer = setTimeout(() => { $('copy').textContent = 'Copy'; }, 1600);
});

// Key list. Pressing one adds it to the text.
const KEYS = `ka क|kha ख|ga ग|gha घ|Nga ङ|cha च|chha छ|ja ज|jha झ|Ya ञ|Ta ट|Tha ठ|Da ड|Dha ढ|Na ण|ta त|tha थ|da द|dha ध|na न|pa प|pha फ|ba ब|bha भ|ma म|ya य|ra र|la ल|wa व|sha श|Sha ष|sa स|ha ह|ksha क्ष|tra त्र|gya ज्ञ|a अ|aa आ|i इ|ee ई|u उ|oo ऊ|Ri ऋ|e ए|ai ऐ|o ओ|au औ|kaM कं|ka~ कँ|kaH कः|k\\ क्`;
$('keys').append(...KEYS.split('|').map((pair) => {
  const [roman, nepali] = pair.split(' ');
  const b = document.createElement('button');
  b.type = 'button';
  b.append(Object.assign(document.createElement('b'), { textContent: nepali }), Object.assign(document.createElement('span'), { textContent: roman }));
  b.addEventListener('click', () => {
    input.setRangeText(roman, input.selectionStart, input.selectionEnd, 'end');
    convert();
    input.focus();
  });
  return b;
}));

const fromHash = () => { const h = location.hash.slice(1); return MODES[h] ? h : 'type'; };
$('pick').append(...Object.entries(FONTS).map(([id, f]) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.textContent = f.name;
  b.dataset.value = id;
  b.addEventListener('click', () => setFont(id));
  return b;
}));
mode = fromHash();
setFont('preeti');
addEventListener('hashchange', () => { if (fromHash() !== mode) setMode(fromHash()); });
addEventListener('resize', moveLine);
document.fonts.ready.then(moveLine);
