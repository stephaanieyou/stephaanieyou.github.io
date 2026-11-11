// ── Projects: the recipe cards ─────────────────────────────────
// The Projects panel shows a grid of cards. Clicking one (or Enter/Space)
// swaps the grid for that project's page; "all recipes" swaps back and
// puts focus on the card you came from. Closing the panel resets it to
// the grid for next time.
import { gsap } from 'gsap';

const panel = document.getElementById('projects');
const grid = panel.querySelector('.recipe-grid');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let openCard = null; // the card whose page is showing

// Show `next` in place of `current`, with a quick fade.
function swap(current, next) {
  current.hidden = true;
  next.hidden = false;
  panel.scrollTop = 0;
  if (!reduceMotion.matches) {
    gsap.fromTo(next, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out', clearProps: 'all' });
  }
}

function showRecipe(card) {
  const recipe = document.getElementById(card.getAttribute('aria-controls'));
  openCard = card;
  swap(grid, recipe);
  recipe.querySelector('.recipe-title').focus(); // screen readers start at its name
}

function showGrid() {
  if (!openCard) return;
  const card = openCard;
  openCard = null;
  swap(document.getElementById(card.getAttribute('aria-controls')), grid);
  card.focus();
}

for (const card of panel.querySelectorAll('.recipe-card')) {
  card.addEventListener('click', () => showRecipe(card));
}
for (const back of panel.querySelectorAll('.recipe-back')) {
  back.addEventListener('click', showGrid);
}

// Closing the panel: back to the grid (no focus move; the panel is gone).
panel.addEventListener('close', () => {
  if (!openCard) return;
  document.getElementById(openCard.getAttribute('aria-controls')).hidden = true;
  grid.hidden = false;
  openCard = null;
});
