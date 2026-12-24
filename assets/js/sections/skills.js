// Each skill card plays a small loop of that kind of work.
import { still, whileVisible, ease, span, clamp, lerp } from '../motion.js?v=44';

const GLASS = 'M120 100 L140 325 Q142 340 157 340 H243 Q258 340 260 325 L280 100 Z';
const TEA = 'M125 158 L140 325 Q142 340 157 340 H243 Q258 340 260 325 L275 158 Z';
const STEAM = ['M170 82 C150 62 190 48 170 24', 'M200 78 C180 56 220 42 200 14', 'M230 82 C210 62 250 48 230 24'];
const POINTS = [[120, 100], [280, 100], [260, 325], [243, 340], [157, 340], [140, 325]];

const LOGO = `<svg viewBox="0 0 400 400">
  <defs><clipPath id="teaRise"><rect id="teaRect" x="100" y="340" width="200" height="200"/></clipPath></defs>
  <g id="guides" stroke="#c9a3a6" stroke-width="1" stroke-dasharray="4 5">
    <path d="M0 100H400M0 340H400M120 0V400M280 0V400M200 0V400"/></g>
  <path d="${TEA}" fill="#d2701c" clip-path="url(#teaRise)"/>
  <path id="glassLine" d="${GLASS}" fill="none" stroke="#1c1517" stroke-width="9" stroke-linejoin="round" pathLength="1" stroke-dasharray="1"/>
  ${STEAM.map((d) => `<path class="steamLine" d="${d}" fill="none" stroke="#1c1517" stroke-width="8" stroke-linecap="round" pathLength="1" stroke-dasharray="1 2"/>`).join('')}
  <g id="anchors" fill="#fff" stroke="#5e0b12" stroke-width="2">${POINTS.map(([x, y]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10"/>`).join('')}</g>
</svg>`;
const MOTION = `<svg viewBox="0 0 400 400">
  <path d="M50 40V340H300" fill="none" stroke="#1c1517" stroke-width="2"/>
  <path d="M50 265H300M50 190H300M50 115H300M112 40V340M175 40V340M237 40V340" stroke="#e6dcdd"/>
  <path d="M70 320L180 320M280 70L170 70" stroke="#c9a3a6" stroke-width="2"/>
  <circle cx="180" cy="320" r="5" fill="#c9a3a6"/><circle cx="170" cy="70" r="5" fill="#c9a3a6"/>
  <path d="M70 320C180 320 170 70 280 70" fill="none" stroke="#5e0b12" stroke-width="5"/>
  <g fill="#1c1517"><path d="M70 310l10 10-10 10-10-10z"/><path d="M280 60l10 10-10 10-10-10z"/></g>
  <path id="scrub" d="M0 40V340" stroke="#d2701c" stroke-width="2"/>
  <circle id="curveDot" r="8" fill="#d2701c"/>
  <g id="ghosts" fill="#d2701c">${Array(6).fill('<circle cx="350" r="24"/>').join('')}</g>
</svg>`;
const PRINT = `<svg viewBox="0 0 400 400" class="plates">
  <path d="M40 10V32M10 40H32M360 10V32M390 40H368M40 390V368M10 360H32M360 390V368M390 360H368" stroke="#1c1517" stroke-width="1.5"/>
  <g data-plate="-46,-30" fill="#36b5c9"><path fill-rule="evenodd" d="M48 48H352V352H48Z ${TEA} M296 92a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z"/></g>
  <g data-plate="44,-36" fill="#f08a9c"><path d="${TEA}"/><circle cx="318" cy="92" r="22"/></g>
  <g data-plate="-38,42" fill="#ffe14a"><rect x="48" y="48" width="304" height="304"/></g>
  <g data-plate="48,38" fill="none" stroke="#1c1517" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="${GLASS}"/>${STEAM.map((d) => `<path d="${d}" transform="translate(0 6)"/>`).join('')}</g>
</svg>`;
const CODE = `<svg viewBox="0 0 400 400">
  <rect x="30" y="60" width="340" height="280" rx="6" fill="#1c1517"/>
  <g id="codeLines">${[[54, 90, '#d2701c'], [74, 130, '#fff'], [74, 104, '#fff'], [94, 86, '#c9a3a6'], [74, 120, '#fff'], [54, 60, '#d2701c']].map(([x, w, c], i) => `<rect x="${x}" y="${92 + i * 38}" width="0" height="12" rx="2" fill="${c}" data-w="${w}"/>`).join('')}</g>
  <rect id="caret" width="4" height="22" fill="#fff"/>
  <rect x="230" y="80" width="120" height="240" fill="#fff"/>
  <g id="pageBlocks">${[[240, 90, 100, 10, '#1c1517'], [240, 110, 100, 70, '#d2701c'], [240, 192, 70, 14, '#1c1517'], [240, 214, 46, 46, '#c9a3a6'], [294, 214, 46, 46, '#c9a3a6'], [240, 276, 100, 32, '#5e0b12']].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join('')}</g>
</svg>`;

// Height of the easing curve for a point in time (both 0..1).
const CURVE = Array.from({ length: 81 }, (_, i) => {
  const u = i / 80, v = 1 - u;
  const b = (a, c, d, e) => v ** 3 * a + 3 * v * v * u * c + 3 * v * u * u * d + u ** 3 * e;
  return [b(70, 180, 170, 280), b(320, 320, 70, 70)];
});
function curveAt(t) {
  const x = lerp(70, 280, clamp(t));
  let i = CURVE.findIndex((p) => p[0] >= x);
  if (i < 1) i = i === 0 ? 1 : CURVE.length - 1;
  const [a, b] = [CURVE[i - 1], CURVE[i]];
  return [x, lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0])))];
}
// Goes up, waits, comes back, waits.
const pingPong = (s) => { const c = ((s % 3.6) + 3.6) % 3.6; return c < 1.3 ? c / 1.3 : c < 1.8 ? 1 : c < 3.1 ? 1 - (c - 1.8) / 1.3 : 0; };

export function initSkills(projects) {
  const box = (name) => document.querySelector(`[data-demo="${name}"]`);
  const social = projects.filter((p) => p.tags.includes('Social Media')).slice(0, 4);

  // Each draw function gets the loop position (0..1) and the clock.
  const demos = {
    logo: [LOGO, 7, (el) => {
      const line = el.querySelector('#glassLine'), tea = el.querySelector('#teaRect');
      const steam = el.querySelectorAll('.steamLine'), extras = el.querySelectorAll('#guides, #anchors');
      return (t) => {
        line.style.strokeDashoffset = 1 - ease(span(t, 0.05, 0.38));
        tea.setAttribute('y', lerp(340, 158, ease(span(t, 0.32, 0.52))));
        steam.forEach((p, i) => { const k = ease(span(t, 0.46 + i * 0.04, 0.62 + i * 0.04)); p.style.strokeDashoffset = 1 - k; p.style.opacity = k > 0.01 ? 1 : 0; });
        extras.forEach((g) => { g.style.opacity = 1 - span(t, 0.62, 0.7); });
        el.firstElementChild.style.opacity = span(t, 0, 0.04) * (1 - span(t, 0.95, 1));
      };
    }],
    motion: [MOTION, 3.6, (el) => {
      const bar = el.querySelector('#scrub'), dot = el.querySelector('#curveDot'), ghosts = [...el.querySelectorAll('#ghosts circle')];
      return (t, now) => {
        const [x, y] = curveAt(pingPong(now));
        bar.setAttribute('transform', `translate(${x} 0)`);
        dot.setAttribute('cx', x); dot.setAttribute('cy', y);
        ghosts.forEach((c, i) => {
          const back = ghosts.length - 1 - i;
          c.setAttribute('cy', curveAt(pingPong(now - back * 0.055))[1]);
          c.style.opacity = back ? 0.3 - back * 0.045 : 1;
        });
      };
    }],
    print: [PRINT, 6, (el) => {
      const plates = [...el.querySelectorAll('[data-plate]')].map((g) => ({ g, d: g.dataset.plate.split(',').map(Number) }));
      return (t) => {
        const k = 1 - ease(span(t, 0.08, 0.38)) + ease(span(t, 0.85, 1));
        plates.forEach(({ g, d }) => g.setAttribute('transform', `translate(${d[0] * k} ${d[1] * k})`));
      };
    }],
    social: ['<div class="demo__track"></div>', Math.max(1, social.length) * 1.9, (el) => {
      const track = el.firstElementChild;
      // One extra picture on each side, so the loop never shows a gap.
      track.replaceChildren(...[social.at(-1), ...social, social[0], social[1]].filter(Boolean).map((p) => { const img = new Image(808, 632); img.src = p.image; img.alt = ''; return img; }));
      return (t) => {
        const at = t * social.length;
        track.style.transform = `translateX(${-(1 + Math.floor(at) + ease(span(at % 1, 0.62, 1))) * 100}%)`;
      };
    }],
    code: [CODE, 7, (el) => {
      const lines = [...el.querySelectorAll('#codeLines rect')], blocks = [...el.querySelectorAll('#pageBlocks rect')], caret = el.querySelector('#caret');
      return (t, now) => {
        const at = span(t, 0.03, 0.75) * lines.length;
        lines.forEach((r, i) => {
          const k = clamp(at - i);
          r.setAttribute('width', r.dataset.w * k);
          blocks[i].style.opacity = span(k, 0.8, 1);
          if (k > 0 && k < 1) { caret.setAttribute('x', Number(r.getAttribute('x')) + r.dataset.w * k + 4); caret.setAttribute('y', Number(r.getAttribute('y')) - 5); }
        });
        caret.style.opacity = now % 1 < 0.55 ? 1 : 0;
        el.firstElementChild.style.opacity = span(t, 0, 0.03) * (1 - span(t, 0.96, 1));
      };
    }],
  };

  Object.entries(demos).forEach(([name, [html, seconds, setup]]) => {
    const el = box(name);
    if (!el) return;
    el.innerHTML = html;
    const draw = setup(el);
    if (still) { draw(name === 'social' ? 0 : 0.8, 1.5); return; }
    let started = null;
    whileVisible(el, (now) => {
      started ??= now;
      draw(((now - started) / seconds) % 1, now - started);
    });
  });
}
