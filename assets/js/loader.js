/* ═══════════════════════════════════════════
   MODULAR SECTION LOADER & BOOTSTRAP
   ═══════════════════════════════════════════ */
import { initCursorAndPreloader } from './sections/cursor.js?v=10';
import { initHero } from './sections/hero.js?v=10';
import { initWork } from './sections/work.js?v=10';
import { initAnimationsAndNav } from './sections/animations.js?v=10';
import { initContact } from './sections/contact.js?v=10';

const SECTION_SLOTS = [
  ['slot-nav',        'sections/nav.html?v=10'],
  ['slot-hero',       'sections/hero.html?v=10'],
  ['slot-work',       'sections/work.html?v=10'],
  ['slot-about',      'sections/about.html?v=10'],
  ['slot-experience', 'sections/experience.html?v=10'],
  ['slot-skills',     'sections/skills.html?v=10'],
  ['slot-contact',    'sections/contact.html?v=10'],
  ['slot-footer',     'sections/footer.html?v=10'],
];

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all(
    SECTION_SLOTS.map(async ([id, url]) => {
      const host = document.getElementById(id);
      if (!host) return;
      const res = await fetch(url);
      if (res.ok) host.innerHTML = await res.text();
    })
  );

  initHero();
  initWork();
  initAnimationsAndNav();
  initContact();
  initCursorAndPreloader();
});
