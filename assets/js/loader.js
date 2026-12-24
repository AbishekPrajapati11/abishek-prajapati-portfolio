// Loads each section's HTML into its slot, then starts the scripts that need it.
import { still } from './motion.js?v=44';
import { initType } from './sections/type.js?v=44';
import { initHero } from './sections/hero.js?v=44';
import { initWork } from './sections/work.js?v=44';
import { initSkills } from './sections/skills.js?v=44';
import { initStory } from './sections/story.js?v=44';
import { initContact } from './sections/contact.js?v=44';

const SECTIONS = ['nav', 'hero', 'work', 'about', 'experience', 'skills', 'contact', 'footer'];

await Promise.all(SECTIONS.map(async (name) => {
  const res = await fetch(`sections/${name}.html?v=46`);
  if (res.ok) document.getElementById(`slot-${name}`).innerHTML = await res.text();
}));

document.body.classList.toggle('is-still', still);
requestAnimationFrame(() => document.body.classList.add('is-loaded'));

initType();
initHero();
initStory();
initContact();
initSkills(await initWork());

// Sections arrive after the page does, so jump to a linked section by hand.
if (location.hash.length > 1 && window.scrollY === 0) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
