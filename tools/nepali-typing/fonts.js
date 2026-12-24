// Old Nepali fonts <-> Unicode. Every key map was read off the font itself.

const ZWJ = '\u200d';
const REPH = '\ue000'; // marks a र् that these fonts type after its letter
const HOOK = '\ue001'; // the "m" key: turns प into फ, भ into झ, उ into ऊ, त्त into क्त, त्र into क्र

// The keyboard part that Preeti, Kantipur, Sagarmatha, Himalb and Aakriti share.
const BASE = {
  a: 'ब', b: 'द', c: 'अ', d: 'म', e: 'भ', f: 'ा', g: 'न', h: 'ज', i: 'ष्', j: 'व', k: 'प', l: 'ि', m: HOOK,
  n: 'ल', o: 'य', p: 'उ', q: 'त्र', r: 'च', s: 'क', t: 'त', u: 'ग', v: 'ख', w: 'ध', x: 'ह', y: 'थ', z: 'श',
  A: 'ब्', B: 'द्य', C: 'ऋ', D: 'म्', E: 'भ्', F: 'ँ', G: 'न्', H: 'ज्', I: 'क्ष्', J: 'व्', K: 'प्', L: 'ी', M: 'ः',
  N: 'ल्', O: 'इ', P: 'ए', Q: 'त्त', R: 'च्', S: 'क्', T: 'त्', U: 'ग्', V: 'ख्', W: 'ध्', X: 'ह्', Y: 'थ्', Z: 'श्',
  0: 'ण्', 1: 'ज्ञ', 2: 'द्द', 3: 'घ', 4: 'द्ध', 5: 'छ', 6: 'ट', 7: 'ठ', 8: 'ड', 9: 'ढ',
  '!': '१', '@': '२', '#': '३', $: '४', '%': '५', '^': '६', '&': '७', '*': '८', '(': '९', ')': '०',
  '"': 'ू', "'": 'ु', '+': 'ं', '-': '(', _: ')', '=': '.', '.': '।', '/': 'र', ':': 'स्', ';': 'स', '<': '?', '>': 'श्र', '?': 'रु',
  '[': 'ृ', '\\': '्', ']': 'े', '`': 'ञ', '{': REPH, '|': '्र', '}': 'ै', '~': 'ञ्',
};

const DIGITS = { 0: '०', 1: '१', 2: '२', 3: '३', 4: '४', 5: '५', 6: '६', 7: '७', 8: '८', 9: '९' };

// caret / slash: the two shapes of ्र. colon: the font has separate keys for : and ः.
// readOnly: keys that are understood but never written, because the font draws them badly.
export const FONTS = {
  preeti: { name: 'Preeti', caret: '«', slash: '|', keys: { ...BASE,
  '¡': 'ज्ञ्', '¢': 'द्घ', '£': 'घ्', '¥': `र्${ZWJ}`, '§': 'ट्ट', ª: 'ङ', '«': '्र', '°': 'ड्ढ', '±': '+', '´': 'झ', '¶': 'ठ्ठ', '¿': 'रू',
  Å: 'हृ', Æ: '”', Ë: 'ङ्ग', Ì: 'न्न', Í: 'ङ्क', Î: 'ङ्ख', Ò: '…', Ö: '=', Ø: '्य', Ù: ';', Ú: '’', Û: '!', Ü: '%', Ý: 'ट्ठ',
  ß: 'द्म', å: 'द्व', æ: '“', ç: 'ॐ', '÷': '/', 'ˆ': 'फ्', '˜': 'ऽ', '‘': 'ॅ', '„': 'ध्र', '•': 'ड्ड', '…': '‘', '‰': 'झ्', '‹': 'ङ्घ', '›': 'द्र',
  } },
  kantipur: { name: 'Kantipur', caret: '«', slash: '|', keys: { ...BASE,
    F: 'ा', X: 'हृ', '“': 'ँ',
    '¡': 'ज्ञ्', '¢': 'द्घ', '£': 'घ्', '¤': 'झ्', '¥': `र्${ZWJ}`, '§': 'ट्ट', '¨': 'ङ्ग', '©': 'र', ª: 'ङ', '«': '्र', '¬': '…', '®': 'र', '°': 'ड्ढ', '±': '+',
    '´': 'झ', µ: 'र', '¶': 'ठ्ठ', º: 'फ्', '¿': 'रू', Â: 'र', Æ: '”', È: 'ष', Ë: 'ङ्ग', Ì: 'न्न', Í: 'ङ्क', Î: 'फ्', Ï: 'फ्', Ò: '…', Ô: 'क्ष', Ø: '्य', Ú: '’',
    ß: 'द्म', å: 'द्व', æ: '“', ç: 'ॐ', '÷': '/', ø: 'य्', ı: 'द्र', Œ: 'त्त्', œ: 'त्र्', '˚': 'फ', '˜': 'ऽ', '‘': 'ॅ', '„': 'ध्र', '†': '!', '•': 'ड्ड', '…': '‘', '‰': 'झ्', '‹': 'ङ्घ', '›': 'ऽ', '™': 'र',
  } },
  sagarmatha: { name: 'Sagarmatha', readOnly: '¸', caret: '«', slash: '|', keys: { ...BASE,
    X: 'हृ',
    '¡': 'ज्ञ्', '¢': 'द्घ', '£': 'घ्', '¤': '!', '¥': `र्${ZWJ}`, '§': 'ट्ट', ª: 'ङ', '«': '्र', '¬': 'ु', '®': 'र', '°': 'ङ्क', '±': '+', '´': 'झ', µ: 'झ्', '¶': 'ठ्ठ', '·': 'ङ्ग', '¸': 'ड्ड', '»': '…', '¿': 'रू',
    Å: 'फ', Æ: '”', Ç: 'फ्', È: 'ष', É: 'स', Ò: 'ू', Ô: 'क्ष', Ø: '्य', Ù: 'ह', Ü: '%', Þ: 'ह्', ß: 'द्म', å: 'द्व', æ: '“', ç: 'ॐ', '÷': '/', ø: 'य्', ı: 'द्र', Œ: 'त्त्', œ: 'त्र्', Š: REPH, ƒ: 'द्र',
    'ˆ': 'ृ', '˚': 'फ', '‘': '‘', '’': '’', '‚': ')', '“': 'ँ', '„': '्', '†': ';', '‡': 'े', '…': '…', '‰': 'झ्', '‹': 'ै',
  } },
  himalb: { name: 'Himalb', readOnly: '°·', caret: '«', slash: '|', keys: { ...BASE,
    F: 'ा', X: 'हृ', '“': 'ँ',
    '¡': 'ज्ञ्', '¢': 'द्घ', '£': 'घ्', '¥': `र्${ZWJ}`, '§': 'ट्ट', ª: 'ङ', '«': '्र', '¬': 'ु', '°': 'ङ्क', '±': '+', '´': 'झ', '¶': 'ठ्ठ', '·': 'ङ्ग', '»': '…', '¿': 'रू', Æ: '”', È: 'ष', Í: 'क्त', Ò: 'ू', Ô: 'क्ष', Ø: '्य', Ù: 'ह',
    ß: 'द्म', å: 'द्व', æ: '“', ç: 'ॐ', '÷': '/', ø: 'य्', ı: 'द्र', Œ: 'त्त्', œ: 'त्र्', '˚': 'फ', '‘': '‘', '’': '’', '…': '…', '‰': 'झ्',
  } },
  aakriti: { name: 'Aakriti', caret: '«', slash: '|', keys: { ...BASE,
    X: 'हृ',
    '¡': 'ज्ञ्', '£': 'घ्', '¥': `र्${ZWJ}`, ª: 'ङ', '«': '्र', '°': 'ङ्क', '´': 'झ', '·': 'ङ्ग', '¿': 'रू', Æ: '”', È: 'ष', Ú: '”', Û: '!', Ü: '%', ß: 'द्म', å: 'द्व', æ: '“', ç: 'ॐ', '÷': '/', ø: 'य्', Œ: 'त्त्', œ: 'त्र्',
    'ˆ': 'फ्', '˛': 'ह', '˜': 'ळ', '‘': '‘', '’': '’', '“': 'ँ', '…': '“', '‰': 'झ्',
  } },
  pcs: { name: 'PCS Nepali', caret: '<', slash: '|', keys: { ...BASE, ...DIGITS,
    '!': 'ज्ञ', '@': 'द्द', '#': 'घ', $: 'द्ध', '%': 'छ', '^': 'ट', '&': 'ठ', '*': 'ड', '(': 'ढ', ')': 'ण्', F: 'ा', '?': 'रू', C: `र्${ZWJ}`, '<': '्र', '~': 'ङ', '`': 'ञ्',
    '¡': 'ज्ञ्', '¢': 'द्घ', '£': 'घ्', '¤': 'ँ', '¥': 'ऋ', '§': 'ट्ट', '©': '?', ª: 'ञ', '®': '+', '°': 'ङ्क', '´': 'झ', '·': 'ठ्ठ', '»': '…', '¿': 'रु', Æ: '”', Ò: 'ू', Ô: 'क्ष', Ø: '्य', Ù: 'ह', Ú: 'ु',
    ß: 'द्म', å: 'द्व', æ: '“', ç: 'ॐ', é: 'ङ्ग', í: 'ष', ñ: 'ङ', '÷': '/', ø: 'य्', ú: 'ू',
  } },
  himali: { name: 'Fontasy Himali', caret: 's', slash: 'S', colon: true, keys: { ...DIGITS,
    a: 'क', b: 'ख', c: 'ग', d: 'घ', e: 'ङ्ग', f: 'द्द', g: 'ज', h: 'झ', i: 'ञ', j: 'ढ', k: 'ण', l: 'त', n: 'थ', o: 'द्व', p: 'म', q: 'य', r: 'च', s: '्र', u: 'ल', v: 'स', w: 'हृ', y: 'क्ष', z: 'ज्ञ',
    A: 'क्', B: 'ख्', C: 'ग्', D: 'घ्', E: 'ङ्क', F: 'छ', G: 'ज्', H: 'झ', I: 'ञ्', K: 'ण्', L: 'त्', M: 'त्त', N: 'थ्', O: 'द्ध', P: 'म्', Q: 'य्', S: '्र', T: 'रू', U: 'ल्', V: 'स्', W: 'ह', X: 'ह', Y: 'क्ष्', Z: 'ज्ञ्',
    '"': '”', "'": '’', '-': '–', '|': '।', '¡': 'अ', '¢': 'ा', '£': 'ॐ', '¤': '्', '¦': 'इ', '§': 'ि', '¨': 'ई', '©': 'ी', ª: 'उ', '«': 'ु', '¬': 'ु', '®': 'ू', '¯': 'ू', '°': 'ऋ', '±': 'ृ', '²': 'ए', '³': 'े', '´': 'ऐ', µ: 'ै', '¶': 'ओ', '¸': 'औ', '¹': 'ौ',
    '¼': '…', '½': 'ँ', '¾': 'ं', '¿': 'ः', É: 'च्', Ì: 'ट', Î: 'ठ', Ð: 'ङ', Ñ: 'द', Ò: 'ध्', Ó: 'द्म', Ô: 'न्', Õ: 'फ्', Ö: 'प्', Ø: 'ब्', Ù: 'श्', Ú: 'व्', Ü: 'ष्', ß: 'रु', é: 'च', ì: 'ट्ट', î: 'ठ्ठ', ï: 'ड', ð: 'ङ', ñ: 'द्घ', ò: 'ध', ó: 'द्य', ô: 'न', õ: 'फ', ö: 'प', ø: 'ब', ù: 'श', ú: 'व', û: 'श्र', ü: 'ष', ý: 'त्र',
    Œ: 'भ्', œ: 'भ', Š: REPH, š: 'र', Ÿ: `र्${ZWJ}`, '∙': 'ो', '·': 'ो', '\u009e': HOOK, ž: HOOK,
  } },
};

/* ---------- Font to Unicode ---------- */

const CLUSTER = `(?:[क-ह]़?्${ZWJ}?)*[क-ह]़?`;
const SIGNS = '[ािीुूृेैोौॅॉँंः]*';

// Words that really end in ः. After any other word the M key is taken as a colon.
const VISARGA = new Set('अत स्वत फलत मूलत विशेषत सामान्यत वस्तुत अन्तत पूर्णत अंशत प्रात मुख्यत साधारणत स्वभावत सम्भवत प्रथमत तत्त्वत तत्वत सर्वत कानुनत कानूनत अनिवार्यत यथार्थत संक्षेपत अधिकांशत प्रत्यक्षत परोक्षत स्पष्टत आंशिकत मूख्यत निश्चितत क्रमश शतश अक्षरश बहुश पुन प्राय नम अन्त निसन्देह निःसन्देह'.split(' '));

// Files from Word can hold the same keys under other codes (symbol fonts and old Windows codes).
const CP1252 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
const tidy = (text) => text
  .replace(/[\uf020-\uf0ff]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xf000))
  .replace(/[\u0080-\u009f]/g, (c) => CP1252[c.charCodeAt(0) - 0x80])
  .replace(/\u00ad/g, '');

export function toUnicode(text, id = 'preeti') {
  const { keys, colon } = FONTS[id];
  let s = [...tidy(text)].map((ch) => (Object.hasOwn(keys, ch) ? keys[ch] : ch)).join('');
  s = s
    // The hook can come after a below-mark (फ्र is typed k|m).
    .replace(new RegExp(`प((?:्र)?)${HOOK}`, 'g'), 'फ$1')
    .replace(new RegExp(`भ${HOOK}`, 'g'), 'झ')
    .replace(new RegExp(`प्${HOOK}`, 'g'), 'फ्')
    .replace(new RegExp(`भ्${HOOK}`, 'g'), 'झ्')
    .replace(new RegExp(`उ${HOOK}`, 'g'), 'ऊ')
    .replace(new RegExp(`त्त${HOOK}`, 'g'), 'क्त')
    .replace(new RegExp(`त्र${HOOK}`, 'g'), 'क्र')
    .replace(new RegExp(HOOK, 'g'), '')
    // Half letter + stem makes the whole letter (0f = ण).
    .replace(/्ा/g, '')
    // Doubled marks from messy typing.
    .replace(/([ािीुूृेैँं])\1+/g, '$1')
    .replace(new RegExp(`इ${REPH}`, 'g'), 'ई')
    // ि is typed before its letter.
    .replace(new RegExp(`ि(${CLUSTER})`, 'g'), '$1ि')
    // र् is typed after its letter.
    .replace(new RegExp(`(${CLUSTER}${SIGNS})${REPH}(${SIGNS})`, 'g'), 'र्$1$2')
    .replace(new RegExp(REPH, 'g'), 'र्')
    .replace(/([ँंः]+)([ािीुूृेैॅ]+)/g, '$2$1')
    .replace(/ाे|ेा/g, 'ो').replace(/ाै|ैा/g, 'ौ').replace(/ाॅ|ॅा/g, 'ॉ')
    .replace(/अा/g, 'आ').replace(/अो|आे/g, 'ओ').replace(/अौ|आै/g, 'औ').replace(/अॉ|आॅ/g, 'ऑ').replace(/एे/g, 'ऐ')
    .replace(/।।(?!।)/g, (m, i, all) => (all[i - 1] === '।' ? m : '॥'));

  if (colon) return s;
  // The M key is both ः and a colon. Inside a word, or right before । and commas, it is ः.
  return s.replace(/ः/g, (m, i, all) => {
    const next = all[i + 1] || '';
    const word = all.slice(0, i).match(/[ऀ-ॣ\u200d]*$/)[0];
    if (!word) return ':';
    return /[ऄ-ह।,]/.test(next) || VISARGA.has(word) ? m : ':';
  });
}

/* ---------- Unicode to font ---------- */

const JOINED = ['क्ष', 'ज्ञ', 'त्र', 'श्र', 'क्त', 'क्र', 'त्त', 'द्द', 'द्ध', 'द्घ', 'द्य', 'द्म', 'द्व', 'द्र', 'ट्ट', 'ट्ठ', 'ठ्ठ', 'ड्ड', 'ड्ढ', 'ङ्क', 'ङ्ख', 'ङ्ग', 'ङ्घ', 'न्न'];
const SOFT = new Set(['क्त', 'त्त', 'न्न', 'ङ्क', 'ङ्ख', 'ङ्ग', 'ङ्घ']); // better built from pieces when another letter follows
const ROUND = 'टठडढछङ';
const LETTERS = 'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह';

// Turns a key map around: for each letter, which key or keys make it in this font.
const cache = {};
function tableFor(id) {
  if (cache[id]) return cache[id];
  const { keys, caret, slash, colon, readOnly = '' } = FONTS[id];
  const key = {};
  Object.keys(keys).filter((k) => !readOnly.includes(k)).sort((a, b) => (a > '~') - (b > '~') || (a < 'a') - (b < 'a')).forEach((k) => { key[keys[k]] ??= k; });
  const both = (...parts) => (parts.every((p) => key[p]) ? parts.map((p) => key[p]).join('') : undefined);
  const stem = (x) => both(`${x}्`, 'ा');
  const hooked = { फ: both('प', HOOK), झ: both('भ', HOOK), ऊ: both('उ', HOOK), 'क्त': both('त्त', HOOK), 'क्र': both('त्र', HOOK) };
  const whole = (x) => (id === 'himali' ? key[x] ?? hooked[x] : hooked[x] ?? key[x]) ?? stem(x);

  const t = { full: {}, half: {}, joined: {}, joinedHalf: {}, key, caret, slash, reph: key[REPH], halant: key['्'], ya: key['्य'], eyelash: key[`र्${ZWJ}`], hook: key[HOOK], other: {}, matra: {}, sign: {} };
  [...LETTERS].forEach((c) => { t.full[c] = whole(c); t.half[c] = key[`${c}्`]; });
  t.full['ळ'] = key['ळ'] ?? t.full['ल'];
  JOINED.forEach((j) => { const k = whole(j); if (k) t.joined[j] = k; if (key[`${j}्`]) t.joinedHalf[j] = key[`${j}्`]; });

  Object.assign(t.matra, { 'ा': key['ा'], 'ी': key['ी'], 'ु': key['ु'], 'ू': key['ू'], 'ृ': key['ृ'], 'े': key['े'], 'ै': key['ै'], 'ॅ': key['ॅ'], 'ि': '',
    'ो': key['ो'] ?? both('ा', 'े'), 'ौ': key['ौ'] ?? both('ा', 'ै'), 'ॉ': key['ॉ'] ?? both('ा', 'ॅ') });
  const colonKey = key['ः'];
  Object.assign(t.sign, { 'ं': key['ं'], 'ँ': key['ँ'], 'ः': colonKey });

  const vowels = { आ: ['अ', 'ा'], ई: ['इ', REPH], ऐ: ['ए', 'े'], ओ: ['अ', 'ा', 'े'], औ: ['अ', 'ा', 'ै'], ऑ: ['अ', 'ा', 'ॅ'], ऍ: ['ए', 'ॅ'] };
  [...'अआइईउऊऋएऐओऔऑऍॐऽ।०१२३४५६७८९'].forEach((c) => { t.other[c] = hooked[c] ?? key[c] ?? (vowels[c] && both(...vowels[c])); });
  t.other['॥'] = key['।'] && key['।'] + key['।'];
  Object.entries(DIGITS).forEach(([n, d]) => { t.other[n] = key[d]; });
  [...'().,?!;%/+=×–—’‘“”…'].forEach((c) => { t.other[c] = key[c]; });
  t.other[','] ??= ',';
  t.other['–'] ??= '–'; t.other['—'] ??= '—'; t.other['-'] = t.other['–'];
  t.other["'"] = t.other['’'];
  t.other[':'] = colon ? ':' : colonKey;
  if (colon) [...'().?!;%/+='].forEach((c) => { t.other[c] ??= c; });
  Object.assign(t.other, t.matra, { 'ि': key['ि'], '्': key['्'], '़': '' }, t.sign);
  return (cache[id] = t);
}

function encodeCluster(s, t) {
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s.startsWith(`र्${ZWJ}`, i)) { out += t.eyelash ?? t.full['र'] + t.halant; i += 3; continue; }
    const three = s.slice(i, i + 3);
    const more = s[i + 3] === '्';
    if (t.joined[three] && !(more && SOFT.has(three)) && !(more && s[i + 4] === 'र' && three[2] !== 'र')) {
      if (more) { out += t.joinedHalf[three] ?? t.joined[three] + t.halant; i += 4; if (s[i] === ZWJ) i++; }
      else { out += t.joined[three]; i += 3; }
      continue;
    }
    const c = s[i];
    if (s[i + 1] !== '्') { out += t.full[c]; i += 1; continue; }
    if (s[i + 2] === 'र') {
      const hookedPha = c === 'फ' && t.hook && t.full[c].endsWith(t.hook);
      out += ROUND.includes(c) ? t.full[c] + t.caret : hookedPha ? t.full[c].slice(0, -1) + t.slash + t.hook : t.full[c] + t.slash;
      i += 3;
      if (s[i] === '्') { out += t.halant; i += 1; }
      continue;
    }
    if (s[i + 2] === 'य' && ROUND.includes(c) && t.ya) { out += t.full[c] + t.ya; i += 3; if (s[i] === '्') { out += t.halant; i += 1; } continue; }
    const last = i + 2 >= s.length;
    out += t.half[c] && !last ? t.half[c] : t.full[c] + t.halant;
    i += 2;
    if (s[i] === ZWJ) i++;
  }
  return out;
}

const SYLLABLE = new RegExp(`((?:[क-ह]्${ZWJ}?)*[क-ह])(्${ZWJ}?)?([ािीुूृेैोौॅॉ]*)([ँंः]*)`, 'g');

// Returns the text and the characters this font has no key for (they are left as they are).
export function fromUnicode(text, id = 'preeti') {
  const t = tableFor(id);
  const left = new Set();
  let quoteOpen = false;
  const src = text.normalize('NFC').replace(/ऱ्/g, `र्${ZWJ}`).replace(/[\u200b\u200c\ufeff]/g, '').normalize('NFD').replace(/़/g, '').normalize('NFC');
  const put = (code, ch) => { if (code === undefined) { left.add(ch); return ch; } return code; };

  const plain = (part) => [...part].map((ch) => {
    if (ch === '"') { quoteOpen = !quoteOpen; return put(t.other[quoteOpen ? '“' : '”'], ch); }
    if (/\s/.test(ch)) return ch;
    if (ch === ZWJ) return '';
    return put(Object.hasOwn(t.other, ch) ? t.other[ch] : undefined, ch);
  }).join('');

  let out = '';
  let at = 0;
  for (const m of src.matchAll(SYLLABLE)) {
    out += plain(src.slice(at, m.index));
    at = m.index + m[0].length;
    let [, body, halant, matras, signs] = m;
    let reph = '';
    if (/^र्[क-ह]/.test(body)) { reph = t.reph; body = body.slice(2); }
    let code = encodeCluster(body + (halant ? '्' : ''), t);
    const whole = !halant && /(?:^|[^्])र$/.test(body) ? 'र' : body === 'ह' ? 'ह' : '';
    if (whole && t.key[whole + matras[0]]) { code = code.slice(0, -1) + t.key[whole + matras[0]]; matras = matras.slice(1); }
    out += (matras.includes('ि') ? t.key['ि'] : '') + code + [...matras].map((v) => put(t.matra[v], v)).join('') + reph + [...signs].map((v) => put(t.sign[v], v)).join('');
  }
  out += plain(src.slice(at));
  return { text: out, left: [...left] };
}

export const preetiToUnicode = (text) => toUnicode(text, 'preeti');
export const unicodeToPreeti = (text) => fromUnicode(text, 'preeti');
