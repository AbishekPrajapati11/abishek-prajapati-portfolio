// Navigation, reveals and everything tied to the scroll position.
import { store } from '../consent.js?v=1';
import { still, whileVisible, onceSeen, follow, clamp, lerp } from '../motion.js?v=44';

function initNav() {
  const nav = document.getElementById('nav');
  const links = document.getElementById('navLinks');
  const toggle = document.getElementById('navToggle');
  const bar = document.getElementById('scrollProgress');
  let y = scrollY;
  const setMenu = (open) => {
    toggle.classList.toggle('open', open);
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 40);
    bar.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
    if (Math.abs(scrollY - y) < 6) return;
    nav.classList.toggle('is-away', scrollY > y && scrollY > 200 && !links.classList.contains('open'));
    y = scrollY;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  nav.addEventListener('focusin', () => nav.classList.remove('is-away'));
  toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  links.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) links.querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.hash === `#${e.target.id}`));
  }), { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('header[id], section[id]').forEach((s) => io.observe(s));
}

// First About paragraph fills in word by word.
function initAbout() {
  const lead = document.getElementById('aboutLead');
  const words = lead.textContent.trim().split(/\s+/).map((w) => {
    const s = document.createElement('span');
    s.textContent = w;
    return s;
  });
  lead.replaceChildren(...words.flatMap((s, i) => (i ? [' ', s] : [s])));
  whileVisible(lead, () => {
    const r = lead.getBoundingClientRect();
    const p = clamp((innerHeight * 0.88 - r.top) / (innerHeight * 0.4 + r.height * 0.5));
    words.forEach((s, i) => { s.style.opacity = lerp(0.18, 1, clamp(p * (words.length + 4) - i, 0, 4) / 4); });
  });
}

function initCounters() {
  document.querySelectorAll('.about__stat-number').forEach((el) => {
    const target = Number(el.dataset.count);
    if (still) { el.textContent = target; return; }
    onceSeen(el, () => {
      const t0 = performance.now();
      const tick = (now) => {
        const k = clamp((now - t0) / 1100);
        el.textContent = Math.round(target * (1 - (1 - k) ** 3));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const month = (s) => { const [y, m] = s.split('-').map(Number); return y * 12 + m - 1; };

// Only titles show. Details open under the mouse, on tap, or with the keyboard.
function initFolds(list) {
  const items = [...list.children].filter((el) => el.querySelector('.fold'));
  const open = (item) => items.forEach((el) => {
    el.classList.toggle('is-on', el === item);
    el.querySelector('.fold__btn').setAttribute('aria-expanded', String(el === item));
  });
  // Every job opens to the same height, so titles don't jump away from the mouse.
  const level = () => {
    list.style.removeProperty('--fold');
    list.style.setProperty('--fold', `${Math.max(...items.map((el) => el.querySelector('.fold > div').scrollHeight))}px`);
  };
  level();
  document.fonts.ready.then(level);
  addEventListener('resize', level);

  items.forEach((el) => {
    let byMouse = false;
    el.addEventListener('pointerenter', (e) => { byMouse = e.pointerType === 'mouse'; if (byMouse) open(el); });
    el.addEventListener('click', (e) => {
      if (byMouse && e.detail) return;
      open(el.classList.contains('is-on') ? null : el);
    });
  });
  list.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') open(null); });
}

// A playhead runs down the job list and counts the date back as you scroll. It jumps to the open job.
function initTimeline() {
  const list = document.getElementById('jobTimeline');
  const jobs = [...list.children].map((el) => ({ el, from: month(el.dataset.from) }));
  if (still) return;
  const rail = document.createElement('div');
  rail.className = 'timeline__rail';
  rail.setAttribute('aria-hidden', 'true');
  rail.innerHTML = '<div class="timeline__fill"></div><div class="timeline__head"><span></span></div>';
  list.prepend(rail);
  const [fill, head] = rail.children;
  const date = head.firstElementChild;
  const today = new Date();
  const now = today.getFullYear() * 12 + today.getMonth();
  let y = 0;

  whileVisible(list, (_, dt) => {
    const box = rail.getBoundingClientRect();
    const active = jobs.find((j) => j.el.classList.contains('is-on'))?.el;
    const spot = active ? active.getBoundingClientRect().top + 34 : innerHeight * 0.55;
    y = follow(y, clamp(spot - box.top, 0, box.height), 9, dt);
    fill.style.transform = `scaleY(${y / box.height})`;
    head.style.transform = `translateY(${y}px)`;
    const mids = jobs.map((j) => { const r = j.el.getBoundingClientRect(); return r.top - box.top + 34; });
    let i = mids.findIndex((m) => m > y);
    if (i < 0) i = jobs.length;
    const [y0, t0] = i ? [mids[i - 1], jobs[i - 1].from] : [0, now];
    const [y1, t1] = i < jobs.length ? [mids[i], jobs[i].from] : [box.height, jobs.at(-1).from];
    const m = Math.round(lerp(t0, t1, clamp((y - y0) / Math.max(1, y1 - y0))));
    date.textContent = `${MONTHS[m % 12]} ${Math.floor(m / 12)}`;
    jobs.forEach((j) => {
      const r = j.el.getBoundingClientRect();
      if (r.top < innerHeight * 0.88) j.el.classList.add('is-seen');
    });
  });
  list.classList.add('is-live');
}

function initReveals() {
  document.querySelectorAll('.animate-on-scroll').forEach((el) => {
    // Neighbours arrive one after another.
    const same = [...el.parentElement.children].filter((c) => c.className === el.className);
    el.style.setProperty('--wait', `${same.indexOf(el) * 90}ms`);
    el.classList.add('is-waiting');
    onceSeen(el, () => el.classList.remove('is-waiting'));
  });
  document.querySelectorAll('.skills__tool').forEach((el, i) => el.style.setProperty('--wait', `${200 + i * 55}ms`));
}

// Buttons lean toward the pointer.
function initMagnets() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.2}px ${(e.clientY - r.top - r.height / 2) * 0.25}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
}

export function initStory() {
  initNav();
  initCounters();
  initFolds(document.getElementById('jobTimeline'));
  initFolds(document.getElementById('eduGrid'));
  initTimeline();
  const btn = document.getElementById('motionToggle');
  btn.textContent = still ? 'Turn motion on' : 'Turn motion off';
  btn.addEventListener('click', () => {
    store.set('motion', still ? 'on' : 'off');
    location.reload();
  });
  if (still) return;
  initAbout();
  initReveals();
  initMagnets();
}
