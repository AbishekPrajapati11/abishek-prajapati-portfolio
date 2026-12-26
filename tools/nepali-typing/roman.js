// Nepali typed with English letters: "namaste" becomes नमस्ते.

const ZWJ = '\u200d';
const CONSONANTS = {
  kSh: 'क्ष', ksh: 'क्ष', chh: 'छ', Chh: 'छ', ngh: 'ङ्घ',
  kh: 'ख', gh: 'घ', Ng: 'ङ', ch: 'च', jh: 'झ', Th: 'ठ', Dh: 'ढ', th: 'थ', dh: 'ध', ph: 'फ', bh: 'भ', sh: 'श', Sh: 'ष', gy: 'ज्ञ',
  k: 'क', q: 'क', g: 'ग', c: 'च', j: 'ज', z: 'ज', Y: 'ञ', T: 'ट', D: 'ड', N: 'ण', t: 'त', d: 'द', n: 'न', p: 'प', f: 'फ', b: 'ब', m: 'म',
  y: 'य', r: 'र', l: 'ल', v: 'व', w: 'व', s: 'स', S: 'ष', h: 'ह', x: 'क्ष',
};
// spelling: [sign after a consonant, letter on its own]
const VOWELS = {
  aa: ['ा', 'आ'], ai: ['ै', 'ऐ'], au: ['ौ', 'औ'], ee: ['ी', 'ई'], ii: ['ी', 'ई'], oo: ['ू', 'ऊ'], uu: ['ू', 'ऊ'], Ri: ['ृ', 'ऋ'],
  a: ['', 'अ'], A: ['ा', 'आ'], i: ['ि', 'इ'], I: ['ी', 'ई'], u: ['ु', 'उ'], U: ['ू', 'ऊ'], e: ['े', 'ए'], o: ['ो', 'ओ'],
};
const DIGITS = '०१२३४५६७८९';

// Everyday words people spell the short way.
const WORDS = Object.fromEntries(`nepal नेपाल|nepali नेपाली|kathmandu काठमाडौं|bhaktapur भक्तपुर|lalitpur ललितपुर|pokhara पोखरा|ma म|malai मलाई|mero मेरो|hamro हाम्रो|hami हामी|timi तिमी|timilai तिमीलाई|timro तिम्रो|tapai तपाईं|tapailai तपाईंलाई|tapaiko तपाईंको|uni उनी|yo यो|tyo त्यो|ra र|cha छ|chha छ|chhan छन्|chan छन्|chhaina छैन|chaina छैन|ho हो|hoina होइन|hunchha हुन्छ|huncha हुन्छ|thiyo थियो|garnu गर्नु|garna गर्न|garnuhos गर्नुहोस्|garnus गर्नुस्|dinus दिनुस्|kasto कस्तो|ramro राम्रो|naramro नराम्रो|sano सानो|thulo ठूलो|dherai धेरै|thorai थोरै|sabai सबै|aja आज|aaja आज|hijo हिजो|bholi भोलि|ahile अहिले|kina किन|kahile कहिले|kaha कहाँ|yaha यहाँ|tyaha त्यहाँ|kasari कसरी|kati कति|dhanyabad धन्यवाद|dhanyabaad धन्यवाद|namaskar नमस्कार|maya माया|sathi साथी|saathi साथी|bhai भाइ|dai दाइ|didi दिदी|bahini बहिनी|ama आमा|aama आमा|baba बाबा|buwa बुवा|ghar घर|pani पनि|paani पानी|khana खाना|chiya चिया|bhat भात|kam काम|kaam काम|naam नाम|nam नाम|din दिन|rat रात|raat रात|barsa वर्ष|barsha वर्ष|mahina महिना|samaya समय|paisa पैसा|rupaiya रुपैयाँ|pasal पसल|byapar व्यापार|sarkar सरकार|desh देश|bidyalaya विद्यालय|vidyalaya विद्यालय|shree श्री|shri श्री|lai लाई|bata बाट|sanga सँग|garchu गर्छु|garchha गर्छ|garcha गर्छ|garyo गर्‍यो|paryo पर्‍यो|bhayo भयो|aayo आयो|gayo गयो|ek एक|dui दुई|tin तीन|char चार|panch पाँच|dashain दशैं|tihar तिहार|shubhakamana शुभकामना|suvakamana शुभकामना|om ॐ`
  .split('|').map((p) => p.split(' ')));

const pick = (table, s, i) => {
  for (let n = 3; n > 0; n--) { const k = s.slice(i, i + n); if (k.length === n && Object.hasOwn(table, k)) return k; }
  return null;
};

function word(s) {
  let out = '';
  let open = false; // last thing written is a consonant still waiting for its vowel
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    // M, H and ~ go on top of what is already there, so they can't start a word.
    if (i && ch === 'M') { out += 'ं'; open = false; i++; continue; }
    if (i && ch === 'H') { out += 'ः'; open = false; i++; continue; }
    if (ch === '~') { out += 'ँ'; open = false; i++; continue; }
    if (ch === '\\') { if (open) out += '्'; open = false; i++; continue; }
    if (ch === '_') { i++; continue; }
    if (ch === "'") { out += '’'; open = false; i++; continue; }

    const v = pick(VOWELS, s, i);
    if (v) { out += VOWELS[v][open ? 0 : 1]; open = false; i += v.length; continue; }

    let k = pick(CONSONANTS, s, i);
    let c = CONSONANTS[k];
    if (!k) {
      const low = ch.toLowerCase();
      k = pick(CONSONANTS, low, 0);
      c = CONSONANTS[k];
      if (!k) { const lv = VOWELS[low]; if (lv) { out += lv[open ? 0 : 1]; open = false; } i++; continue; }
    }
    const rest = s.slice(i + k.length);
    if (k === 'n') {
      if (/^g(?!h|y)/.test(rest)) {
        // "ng" is ङ, and ङ्ग when a vowel follows (mangal = मङ्गल).
        k = 'ng'; c = /^g[aeiouAIU]/.test(rest) ? 'ङ्ग' : 'ङ';
      } else if (/^k/.test(rest)) c = 'ङ';
      else if (/^(ch(?!h)|j)/.test(rest)) c = 'ञ'; // पञ्च, but जान्छु
      else if (/^[TD]/.test(rest)) c = 'ण';
    }
    // gy is ज्ञ (gyaan = ज्ञान), but the past tense ending is ग्य: laagyo = लाग्यो.
    if (k === 'gy' && /^(o|au)/.test(rest)) c = 'ग्य';
    if (open) out += '्';
    // गर्‍यो and पर्‍यो keep the flat र.
    if (open && c === 'य' && out.endsWith('र्') && !out.endsWith('्र्') && /^(o|au)/.test(rest)) out += ZWJ;
    out += c;
    open = true;
    i += k.length;
  }
  return out;
}

export function romanToUnicode(text, useWords = true) {
  return text.replace(/\{([^{}\n]*)\}|[A-Za-z~\\_](?:[A-Za-z~\\_]|'(?=[A-Za-z]))*|\d|\.+/g, (m, keep, at, all) => {
    if (keep !== undefined) return keep; // {Facebook} stays English
    if (/^\d$/.test(m)) return DIGITS[m];
    if (m === '.') return /\d/.test(all[at - 1] || '') && /\d/.test(all[at + 1] || '') ? '.' : '।';
    if (m === '..') return '.';
    if (m[0] === '.') return m;
    if (useWords) {
      const w = m.toLowerCase();
      // Capitals carry meaning (T = ट), so only a first capital is forgiven.
      if (Object.hasOwn(WORDS, w) && m.slice(1) === w.slice(1)) return WORDS[w];
    }
    // A sentence-style capital vowel (Aama) is not a long vowel.
    return word(/^[AIU][a-z]/.test(m) ? m[0].toLowerCase() + m.slice(1) : m);
  });
}
