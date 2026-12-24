// Headlines set in a variable font. Letters open from narrow to wide when they
// arrive, then widen under the pointer (or in a passing wave on touch screens).
import { still, whileVisible, onceSeen, follow, clamp } from '../motion.js?v=44';

const pointer = { x: -9999, y: -9999 };
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { pointer.x = e.clientX; pointer.y = e.clientY; }
}, { passive: true });

function split(el) {
  el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
  const letters = [];
  const lines = el.querySelectorAll('.line');
  (lines.length ? lines : [el]).forEach((host) => {
    const words = host.textContent.trim().split(/\s+/);
    host.replaceChildren(...words.flatMap((word, i) => {
      const w = document.createElement('span');
      w.className = 'word';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach((ch) => {
        const s = document.createElement('span');
        s.textContent = ch;
        w.append(s);
        letters.push({ el: s, w: 75, shown: '' });
      });
      return i ? [' ', w] : [w];
    }));
  });
  return letters;
}

export function initType() {
  if (still) return;
  document.querySelectorAll('[data-stretch]').forEach((el) => {
    const live = el.dataset.stretch === 'live';
    const base = live ? 100 : 112;
    const letters = split(el);
    let startedAt = 0;
    letters.forEach((l) => { l.el.style.fontVariationSettings = "'wdth' 75, 'wght' 400"; });
    onceSeen(el, () => { startedAt = performance.now() / 1000; });

    whileVisible(el, (now, dt) => {
      if (!startedAt) return;
      const age = now - startedAt;
      if (!live && age > 3) return;
      // Letter positions are only needed while the pointer is close to the heading.
      const area = live ? el.getBoundingClientRect() : null;
      const close = live && pointer.x > area.left - 150 && pointer.x < area.right + 150 && pointer.y > area.top - 150 && pointer.y < area.bottom + 150;
      const boxes = close ? letters.map((l) => l.el.getBoundingClientRect()) : [];
      // On scroll the hero name squeezes shut again.
      const squeeze = el.id === 'heroName' ? clamp(scrollY / (innerHeight * 0.8)) : 0;
      const wave = ((now * 0.16) % 1) * (letters.length + 14) - 7;

      const bumps = letters.map((l, i) => {
        if (!live) return 0;
        const pass = Math.exp(-(((i - wave) / 1.8) ** 2)) * 0.75;
        if (!close) return pass;
        const b = boxes[i];
        const d = Math.hypot(pointer.x - (b.left + b.width / 2), (pointer.y - (b.top + b.height / 2)) * 1.2);
        return Math.max(Math.exp(-((d / (b.height * 1.1)) ** 2)), pass);
      });
      // Letters away from the bump give up some width so the line keeps its length.
      const mean = bumps.reduce((a, b) => a + b, 0) / letters.length;

      letters.forEach((l, i) => {
        const open = age > i * 0.045;
        const target = open ? base + (bumps[i] - mean) * 34 - squeeze * 25 : 75;
        l.w = follow(l.w, clamp(target, 75, 125), 7, dt);
        const wdth = l.w.toFixed(1);
        if (wdth === l.shown) return;
        l.shown = wdth;
        const wght = Math.round(400 + ((l.w - 75) / 50) * 400);
        l.el.style.fontVariationSettings = `'wdth' ${wdth}, 'wght' ${wght}`;
      });
    });
  });
}
