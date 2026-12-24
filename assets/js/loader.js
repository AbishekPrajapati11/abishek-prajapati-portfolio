// Starts everything on the home page. The text itself is in index.html.
import { still } from './motion.js?v=44';
import { initType } from './sections/type.js?v=44';
import { initHero } from './sections/hero.js?v=44';
import { initWork } from './sections/work.js?v=50';
import { initSkills } from './sections/skills.js?v=44';
import { initStory } from './sections/story.js?v=44';
import { initContact } from './sections/contact.js?v=44';

document.body.classList.toggle('is-still', still);
requestAnimationFrame(() => document.body.classList.add('is-loaded'));

initType();
initHero();
initStory();
initContact();
initSkills(await initWork());

// The project list changes the page height, so line up a linked section again.
if (location.hash.length > 1) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
