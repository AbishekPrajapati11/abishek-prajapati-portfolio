// Shared motion helpers: one animation loop for the whole page.

import { store } from './consent.js?v=1';

// Motion is off when the system asks for less of it, or when the visitor turned it off in the footer.
const systemOff = matchMedia('(prefers-reduced-motion: reduce)').matches;
const saved = store.get('motion');
export const still = saved ? saved === 'off' : systemOff;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
// Part of a 0..1 progress, from a to b, as its own 0..1.
export const span = (t, a, b) => clamp((t - a) / (b - a));

// Runs fn(time, dt) every frame while el is on or near the screen.
const tasks = new Map();
const watcher = new IntersectionObserver((entries) => {
  entries.forEach((e) => { const t = tasks.get(e.target); if (t) t.on = e.isIntersecting; });
}, { rootMargin: '15% 0px' });

export function whileVisible(el, fn) {
  if (tasks.has(el)) tasks.get(el).fns.push(fn);
  else { tasks.set(el, { on: false, fns: [fn] }); watcher.observe(el); }
}

let last = performance.now();
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  tasks.forEach((t) => { if (t.on) t.fns.forEach((fn) => fn(now / 1000, dt)); });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Frame-rate independent smoothing.
export const follow = (cur, target, speed, dt) => lerp(cur, target, 1 - Math.exp(-speed * dt));

export function onceSeen(el, fn, margin = '0px 0px -12% 0px') {
  new IntersectionObserver((entries, io) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); fn(); }
  }, { rootMargin: margin }).observe(el);
}
