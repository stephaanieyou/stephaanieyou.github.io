// ── Milk tea → Projects ────────────────────────────────────────
// Click the cup (or Enter/Space): it lifts off the saucer and you take a
// sip, until the tea fills the screen and Projects opens. The motion is
// shared by every drink (sip-drink.js); this file only says which cup.
import { CUP } from './cup-geometry.js';
import { sipDrink } from './sip-drink.js';
import { enterProjects } from './projects-menu.js';

// openProjects(onClosed, focusAfter, { instant }): opens it without clicking
// the cup (pages.js uses it).
export const openProjects = sipDrink({
  page: 'projects',
  button: document.getElementById('cup'),
  dialog: document.getElementById('projects'),
  color: 'var(--milk-tea)', // sips until the tea fills the screen...
  theme: 'var(--tile-cream)', // ...which turns the cream of the page's tiles
  box: CUP.box,
  surface: CUP.tea,
  surfaceLayer: 'tea',
  surfaceColor: CUP.color,
  edgeColor: CUP.edge,
  floating: ['tea-swirl'],
  stays: 'saucer',
  onShow: enterProjects, // the menu card drops in, and the stamps are pressed on
});
