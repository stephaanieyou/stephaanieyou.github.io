// ── Milk tea → Projects ────────────────────────────────────────
// Click the cup (or Enter/Space): it lifts off the saucer and you take a
// sip, until the tea fills the screen and Projects opens. The motion is
// shared by every drink (sip-drink.js); this file only says which cup.
import { CUP } from './cup-geometry.js';
import { sipDrink } from './sip-drink.js';

// openProjects(onClosed, focusAfter): the same sip, without clicking the cup.
export const openProjects = sipDrink({
  button: document.getElementById('cup'),
  dialog: document.getElementById('projects'),
  color: 'var(--milk-tea)', // sips until the tea fills the screen...
  theme: 'var(--red)', // ...which turns red
  box: CUP.box,
  surface: CUP.tea,
  surfaceLayer: 'tea',
  surfaceColor: CUP.color,
  edgeColor: CUP.edge,
  floating: ['tea-swirl'],
  stays: 'saucer',
});
