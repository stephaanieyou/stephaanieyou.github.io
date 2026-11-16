// ── The menu screen ────────────────────────────────────────────
// The menu is open when the page loads (Menu.astro opens it, and it slides
// up from the bottom). Then:
//   "order up!", Enter, or Esc → it slides down off the screen and the
//       table shows
//   the little menu on the table → it slides back up
import { gsap } from 'gsap';
import { trapTab } from './focus-trap.js';

const menu = document.getElementById('menu');
const frame = menu.querySelector('.menu-frame'); // the card itself
const orderButton = document.getElementById('menu-order');
const tableMenu = document.getElementById('menu-open'); // little menu on the table
const stage = document.getElementById('stage');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let animating = false;
// Where keyboard focus goes after the menu closes. The first time, that's
// the table itself (so a screen reader announces it, and Tab goes to the
// first dish). After that, back to the little menu that reopened it.
let returnFocus = stage;

// Menu → table: the card slides down off the screen while the tiles
// covering the table fade away.
async function goToTable() {
  if (!menu.open || animating) return;
  animating = true;
  menu.classList.remove('menu-first'); // stop the first slide-up, if still going
  if (reduceMotion.matches) {
    await gsap.to(menu, { opacity: 0, duration: 0.2, ease: 'none' });
  } else {
    const drop = innerHeight - frame.getBoundingClientRect().top;
    gsap.to(menu, { '--cover': 0, duration: 0.5, ease: 'power1.in' });
    await gsap.to(frame, { y: drop, duration: 0.6, ease: 'power3.in' });
  }
  menu.close();
  gsap.set(frame, { clearProps: 'transform' }); // ready for next time
  menu.style.removeProperty('--cover');
  menu.style.removeProperty('opacity');
  animating = false;
  returnFocus.focus();
}

// Table → menu: the card slides back up from the bottom.
function showMenu() {
  // Not while a dish is zooming in or its panel is open.
  if (menu.open || animating || stage.inert) return;
  animating = true;
  returnFocus = tableMenu;
  menu.showModal();
  menu.focus(); // the menu itself, not the button (no focus ring)
  const done = () => (animating = false);
  if (reduceMotion.matches) {
    gsap.fromTo(menu, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none', clearProps: 'opacity', onComplete: done });
  } else {
    const rise = innerHeight - frame.getBoundingClientRect().top;
    gsap.fromTo(menu, { '--cover': 0 }, { '--cover': 1, duration: 0.45, ease: 'power1.out' });
    gsap.fromTo(frame, { y: rise }, { y: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform', onComplete: done });
  }
}

orderButton.addEventListener('click', goToTable);
tableMenu.addEventListener('click', showMenu);

// Enter while the menu itself has focus (as it does when it opens): go to
// the table, like pressing "order up!".
menu.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && event.target === menu) goToTable();
});

// Esc: slide away instead of vanishing instantly. Browsers send 'cancel'
// for Esc on a dialog, but not always (some skip it for a dialog that
// opened before you'd clicked anything, like this one), so listen for the
// key too. Whichever comes first wins; goToTable() ignores the other.
menu.addEventListener('cancel', (event) => {
  event.preventDefault();
  goToTable();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menu.open) return;
  event.preventDefault();
  goToTable();
});
// If the browser closes it anyway (e.g. Esc pressed twice quickly), still
// put focus somewhere sensible.
menu.addEventListener('close', () => {
  if (!animating) returnFocus.focus();
});

trapTab(menu);
