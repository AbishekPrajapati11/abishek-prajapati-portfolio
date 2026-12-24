// The site's mouse cursor: a design-tool arrow. It leans as it moves, and grows and
// changes color over anything clickable and on click.
// Touch screens, typing boxes and "motion off" keep the normal cursor.
import { still, clamp, follow } from './motion.js?v=44';

const TYPING = 'input:not([type="checkbox"]), textarea, select, #photo';
const LINKS = '.work__card, .hero__float-card, .modal__backdrop, a, button, label.check, input[type="checkbox"]';

function start() {
  const root = document.documentElement;
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div><svg viewBox="0 0 26 28" width="26" height="28"><path d="M2 2 L8.6 24.2 L13 14.9 L22.6 11.6 Z"/></svg></div>';
  document.body.append(el);
  const arrow = el.firstElementChild;

  let x = 0, y = 0, px = 0, lean = 0, running = false, last = 0, seen = false;

  const look = (under) => {
    const typing = Boolean(under?.closest?.(TYPING));
    el.classList.toggle('is-typing', typing);
    el.classList.toggle('is-link', !typing && Boolean(under?.closest?.(LINKS)));
  };

  // Only the lean is animated here. The position is set right away, so the tip never lags.
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05) || 0.016;
    last = now;
    const speed = (x - px) / dt;
    px = x;
    lean = follow(lean, clamp(speed / 90, -22, 22), 12, dt);
    arrow.style.rotate = `${lean.toFixed(2)}deg`;
    running = Math.abs(lean) > 0.1 || Math.abs(speed) > 1;
    if (running) requestAnimationFrame(frame);
    else arrow.style.rotate = '';
  };

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') { root.classList.remove('has-cursor'); seen = false; return; }
    x = e.clientX; y = e.clientY;
    el.style.transform = `translate(${x}px, ${y}px)`;
    if (!seen) { seen = true; px = x; root.classList.add('has-cursor'); }
    look(e.target);
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }, { passive: true });
  // The page can move under a mouse that stands still.
  addEventListener('scroll', () => { if (seen) look(document.elementFromPoint(x, y)); }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('is-down'));
  ['pointerup', 'pointercancel', 'dragend'].forEach((n) => addEventListener(n, () => el.classList.remove('is-down')));
  root.addEventListener('mouseleave', () => { root.classList.remove('has-cursor'); seen = false; });
}

if (!still && matchMedia('(hover: hover) and (pointer: fine)').matches) start();
