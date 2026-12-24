// Shows the projects from Behance (via /api/projects).
// If Behance can't be reached, the saved copy in assets/data/projects.json is used.

import { still, whileVisible, onceSeen, follow } from '../motion.js?v=44';

// A project joins a filter when its Behance title contains one of these words.
const FILTERS = [
  ['Branding', /\b(brand|branding|logo|identity)\b/i],
  ['Social Media', /\b(social|carousel|post|posts|reel|reels)\b/i],
  ['Print', /\b(print|prints|poster|brochure|flyer|banner)\b/i],
  ['3D', /\b(3d|blender)\b/i],
];

// For projects whose title doesn't say what kind of work it is.
const EXTRA = {
  233395493: 'Branding, Social Media', // M.A.P. Tech
  233046085: 'Branding', // SS Media
};

// Extra lines for the pop-up. A new Behance project works without an entry here.
const DETAILS = {
  259117981: ['Personal project', 'Photoshop, Illustrator', 'A poster about Nepali tea culture, with big Nepali lettering over a warm photo.'],
  259116863: ['Karobar', 'Photoshop, Illustrator', 'Single posts and swipe carousels for the Karobar app.'],
  250819843: ['SYNC.FORGE', 'Illustrator, Photoshop', 'Logo, visual identity and launch posts.'],
  247963861: ['Celebration Diamonds Studio', 'Photoshop, Illustrator, InDesign', 'Social posts and printed promo material for a jewelry studio.'],
  241047381: ['Personal 3D study', 'Blender', 'A study of glass, light and caustics.'],
  241046699: ['Horizon Spa', 'Photoshop, Illustrator', 'Social media posts for a spa.'],
  241045849: ['Blue Star, Aircon Nepal', 'Photoshop, Illustrator', 'Product posts and seasonal promos.'],
  241045375: ["Neeldavid's Salon & Academy", 'Photoshop, Illustrator', 'Posts for salon offers and academy courses.'],
  233464391: ['Personal 3D study', 'Blender', 'Modeling, composition and lighting for an outdoor scene.'],
  233395493: ['M.A.P. Tech', 'Photoshop, Illustrator, Premiere Pro', 'Digital, print and social media design from my time at M.A.P. Tech.'],
  233046085: ['SS Media', 'Illustrator, Photoshop', 'Visual identity and promo graphics.'],
};

async function getJson(url, ms) {
  const res = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const { projects } = await res.json();
  if (!projects?.length) throw new Error(`${url} was empty`);
  return projects;
}

// "SYNC.FORGE | Logo Design| Social Media" becomes a name and a short description.
function describe(p) {
  const [name, ...rest] = p.title.split('|').map((s) => s.trim()).filter(Boolean);
  let detail = rest.join(', ') || EXTRA[p.id] || '';
  if (detail.length > 3 && detail === detail.toUpperCase() && !/\d/.test(detail)) {
    detail = detail[0] + detail.slice(1).toLowerCase();
  }
  const words = `${p.title} ${EXTRA[p.id] || ''}`;
  return { ...p, name, detail, tags: FILTERS.filter(([, re]) => re.test(words)).map(([label]) => label) };
}


const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; return el; };

function card(p) {
  const el = make('article', 'work__card');
  el.tags = p.tags;
  const frame = make('div', 'work__card-image');
  const img = new Image(808, 632);
  img.loading = 'lazy';
  img.src = p.image;
  img.alt = p.title.replace(/\s*\|\s*/g, ', ');
  const over = make('div', 'work__card-overlay');
  over.append(make('span', 'btn btn--small', 'View project'));
  frame.append(img, over);
  const info = make('div', 'work__card-info');
  const h3 = make('h3');
  const btn = make('button', 'work__open', p.name);
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'dialog');
  h3.append(btn);
  info.append(h3, make('p', '', p.detail || 'On Behance'));
  el.append(frame, info);
  btn.addEventListener('click', () => openModal(p, frame, btn));
  return el;
}

const $ = (id) => document.getElementById(id);
let closeModal = () => {};

// The picture flies from its card into the pop-up, and back again.
function openModal(p, frame, btn) {
  const modal = $('projectModal');
  const [client, tools, desc] = DETAILS[p.id] || [];
  $('modalImage').src = p.image;
  $('modalCat').textContent = p.detail;
  $('modalTitle').textContent = p.name;
  $('modalDesc').textContent = desc || 'See all the images on Behance.';
  $('modalClient').textContent = client || '';
  $('modalTools').textContent = tools || '';
  modal.querySelector('.modal__meta').hidden = !client;
  $('modalBehanceLink').href = p.url;

  const img = $('modalImage');
  const fly = (from, to, ms) => {
    const box = img.getBoundingClientRect();
    const at = (r) => `translate(${r.left - box.left}px, ${r.top - box.top}px) scale(${r.width / box.width}, ${r.height / box.height})`;
    return img.animate([{ transform: at(from || box) }, { transform: at(to || box) }], { duration: ms, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)' });
  };
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.documentElement.classList.add('is-locked');
  if (!still) { fly(frame.getBoundingClientRect(), null, 620); }
  $('modalClose').focus({ preventScroll: true });

  closeModal = () => {
    closeModal = () => {};
    if (!still) fly(null, frame.getBoundingClientRect(), 380);
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.documentElement.classList.remove('is-locked');
    btn.focus({ preventScroll: true });
  };
}

function initModal() {
  const modal = $('projectModal');
  $('modalClose').addEventListener('click', () => closeModal());
  $('modalBackdrop').addEventListener('click', () => closeModal());
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  modal.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const stops = [$('modalClose'), $('modalBehanceLink')];
    e.preventDefault();
    stops[document.activeElement === stops[0] ? 1 : 0].focus();
  });
}

// Cards slide to their new places; cards that leave shrink away, cards that join grow in.
function filterTo(grid, cards, label) {
  const show = (c) => label === 'All' || c.tags.includes(label);
  const before = new Map(cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
  cards.forEach((c) => { c.hidden = !show(c); c.classList.remove('is-waiting'); });
  if (still) return;
  cards.filter((c) => !c.hidden).forEach((c, i) => {
    const now = c.getBoundingClientRect();
    const old = before.get(c);
    const from = old
      ? { transform: `translate(${old.left - now.left}px, ${old.top - now.top}px)` }
      : { transform: 'scale(0.6) rotate(-4deg)', opacity: 0 };
    c.animate([from, { transform: 'none', opacity: 1 }], { duration: 650, delay: old ? 0 : i * 45, easing: 'cubic-bezier(0.2, 0.9, 0.2, 1)', fill: 'backwards' });
  });
}

// Cards lean with the pointer.
function initTilt(el) {
  let tx = 0, ty = 0, x = 0, y = 0;
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = el.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
  });
  el.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  whileVisible(el, (_, dt) => {
    if (Math.abs(tx - x) + Math.abs(ty - y) < 0.001) return;
    x = follow(x, tx, 9, dt); y = follow(y, ty, 9, dt);
    el.style.transform = Math.abs(x) + Math.abs(y) < 0.004 ? '' : `perspective(900px) rotateX(${(-y * 9).toFixed(2)}deg) rotateY(${(x * 9).toFixed(2)}deg)`;
  });
}

// Hero cards follow Behance too: new covers show up, deleted projects are replaced by the newest ones.
function updateHeroCards(projects) {
  const cards = [...document.querySelectorAll('.hero__float-card')];
  const spare = projects.filter((p) => !cards.some((c) => c.dataset.id === p.id));
  cards.forEach((el) => {
    const p = projects.find((q) => q.id === el.dataset.id) || spare.shift();
    if (!p) return;
    const img = el.querySelector('img');
    if (img.src !== p.image) {
      img.src = p.image;
      el.querySelector('canvas')?.remove(); // the steam only fits the tea poster
    }
    if (p.id !== el.dataset.id) {
      el.dataset.id = p.id;
      img.alt = p.name;
      el.querySelector('span').textContent = p.tags[0] || '';
      el.querySelector('strong').textContent = p.name;
    }
  });
}

export async function initWork() {
  const grid = $('workGrid');
  let raw;
  try {
    raw = await getJson('/api/projects', 9000);
  } catch (err) {
    console.warn('Live Behance list not available, using saved copy.', err);
    try {
      raw = await getJson('assets/data/projects.json', 9000);
    } catch {
      grid.querySelector('.work__status').textContent = "The project list didn't load. You can see everything on Behance.";
      return [];
    }
  }

  const projects = raw.map(describe);
  updateHeroCards(projects);
  initModal();
  const cards = projects.map(card);
  grid.replaceChildren(...cards);

  if (!still) {
    cards.forEach((c, i) => {
      c.style.setProperty('--wait', `${(i % 3) * 110}ms`);
      c.classList.add('is-waiting');
      onceSeen(c, () => c.classList.remove('is-waiting'));
      initTilt(c);
    });
  }

  const labels = FILTERS.map(([l]) => l).filter((l) => projects.some((p) => p.tags.includes(l)));
  $('workFilters').replaceChildren(...['All', ...labels].map((label) => {
    const btn = make('button', label === 'All' ? 'work__filter active' : 'work__filter', label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(label === 'All'));
    btn.addEventListener('click', () => {
      $('workFilters').querySelectorAll('button').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      filterTo(grid, cards, label);
    });
    return btn;
  }));
  return projects;
}
