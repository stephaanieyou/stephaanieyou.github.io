// ── Projects: the drink menu ───────────────────────────────────
// What the Projects page (ProjectsPanel.astro) does:
//   - opening it (from the milk tea): the card drops onto the surface
//     and the stamps are pressed on, one by one
//   - click a drink: a torn scrap drops in next to the card with a taste
//     of it (another drink: the scrap re-pops with that one). Focus moves
//     to the scrap; its "close ✕" puts it away, focus back on the stamp
//   - "open ⤢": the scrap grows into a big sheet, the full recipe, with
//     ← → to the drinks next to it. "back to the drink menu" (or Esc)
//     shrinks it back into the scrap
//   - more than 7 drinks: "flip the menu" brings the next card forward
//   - it always fits on one screen: the menu is scaled down to fit
// Esc closes the recipe first, then (zoom-panel.js) the page.
// With "reduce motion": no pops or flips, just crossfades.
import { gsap } from 'gsap';

const dialog = document.getElementById('projects');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const menu = dialog.querySelector('.pj-menu');
const stage = dialog.querySelector('.pj-stage');
const main = dialog.querySelector('.pj-main');
const title = dialog.querySelector('#projects-title');
const cardStack = dialog.querySelector('.pj-cards');
const cards = [...dialog.querySelectorAll('.pj-card-holder')];
const flipButton = dialog.querySelector('.pj-flip');
const stamps = [...dialog.querySelectorAll('button.pj-drink')];
const arrow = dialog.querySelector('.pj-arrow');
const scrap = dialog.querySelector('.pj-scrap');
const scrapPaper = scrap.querySelector('.pj-scrap-paper');
const tastes = [...scrap.querySelectorAll('.pj-taste')];
const sheetWrap = dialog.querySelector('.pj-sheet-wrap');
const sheet = sheetWrap.querySelector('.pj-sheet');
const sheetInner = sheet.querySelector('.pj-sheet-inner');
const recipes = [...sheet.querySelectorAll('.pj-recipe')];
const countNumber = sheet.querySelector('.pj-count-n');

const SCRAP_TILT = 2; // degrees, as the scrap rests
const SHEET_TILT = -0.6; // degrees, the full recipe sheet

let selected = null; // the drink on the scrap
let shownRecipe = null; // the drink on the sheet
let recipeOpen = false; // the sheet is open (or opening)
let front = 0; // which card is in front
let entrance = null;
let popping = null;
let moving = null; // the scrap ↔ sheet motion
let flipping = null;

const still = () => reduceMotion.matches;
const stampFor = (id) => stamps.find((stamp) => stamp.dataset.id === id);
const centerOf = (rect) => [rect.left + rect.width / 2, rect.top + rect.height / 2];

gsap.set(scrap, { rotation: SCRAP_TILT });
gsap.set(sheetWrap, { rotation: SHEET_TILT });

// ── One screen, no scrolling ──
// Everything under the heading is laid out at full size, then scaled
// down (never up) until it fits the space that's left. Runs again when the
// window, or what's on the menu (a taller scrap, fonts loading), changes.
function fit() {
  const width = main.offsetWidth;
  const height = main.offsetHeight;
  if (!width || !height) return; // (not showing)
  const scale = Math.min(1, stage.clientWidth / width, stage.clientHeight / height);
  main.style.setProperty('--fit', scale.toFixed(4));
}
const watch = new ResizeObserver(fit);
watch.observe(stage);
watch.observe(main);

// ── The arrow, card → scrap: drawn on, like a pen stroke ──
function showArrow(on) {
  if (on === arrow.classList.contains('is-on')) return;
  arrow.classList.toggle('is-on', on);
  if (!on || still()) return;
  for (const path of arrow.querySelectorAll('path')) {
    const length = path.getTotalLength();
    gsap.fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out', delay: 0.12, clearProps: 'strokeDasharray,strokeDashoffset' });
  }
}

// ── The scrap ──
// Show drink `id` on the scrap. Focus moves to its name.
function select(id) {
  const first = scrap.hidden;
  const changed = id !== selected;
  selected = id;
  for (const stamp of stamps) stamp.setAttribute('aria-pressed', String(stamp.dataset.id === id));
  for (const taste of tastes) taste.hidden = taste.dataset.taste !== id;
  scrap.hidden = false;
  showArrow(true);

  popping?.kill();
  if (still()) {
    if (first || changed) popping = gsap.fromTo(scrapPaper, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none', clearProps: 'opacity' });
    gsap.set(scrap, { opacity: 1, y: 0, scale: 1, rotation: SCRAP_TILT });
  } else if (first) {
    // It drops in and settles, a little crooked.
    popping = gsap.fromTo(
      scrap,
      { opacity: 0, y: -36, rotation: -5, scale: 0.97 },
      { opacity: 1, y: 0, rotation: SCRAP_TILT, scale: 1, duration: 0.35, ease: 'back.out(1.8)' },
    );
  } else if (changed) {
    // Another drink: a quick re-pop.
    popping = gsap.fromTo(
      scrap,
      { opacity: 1, y: 0, scale: 0.92, rotation: SCRAP_TILT - 3 },
      { scale: 1, rotation: SCRAP_TILT, duration: 0.3, ease: 'back.out(2.2)' },
    );
  }

  scrap.querySelector(`#taste-${CSS.escape(id)}`).focus({ preventScroll: true });
}

// Put the scrap away. Focus goes back to its stamp.
function closeScrap() {
  if (!selected) return;
  const stamp = stampFor(selected);
  selected = null;
  for (const each of stamps) each.setAttribute('aria-pressed', 'false');
  showArrow(false);
  popping?.kill();
  const done = () => {
    scrap.hidden = true;
    gsap.set(scrap, { opacity: 1, y: 0, scale: 1, rotation: SCRAP_TILT });
  };
  popping = still()
    ? gsap.to(scrap, { opacity: 0, duration: 0.15, ease: 'none', onComplete: done })
    : gsap.to(scrap, { opacity: 0, y: 24, rotation: SCRAP_TILT + 5, duration: 0.2, ease: 'power2.in', onComplete: done });
  if (stamp && !stamp.closest('[inert]')) stamp.focus();
  else title.focus();
}

// ── The full recipe ──
function showRecipe(id) {
  shownRecipe = id;
  recipes.forEach((recipe, i) => {
    recipe.hidden = recipe.dataset.recipe !== id;
    if (!recipe.hidden) countNumber.textContent = String(i + 1);
  });
}
const recipeName = (id) => sheet.querySelector(`#recipe-${CSS.escape(id)}`);

// The scrap grows into the sheet.
function openRecipe() {
  if (!selected || recipeOpen) return;
  recipeOpen = true;
  showRecipe(selected);
  moving?.kill();
  popping?.progress(1);
  sheetWrap.hidden = false;
  sheet.scrollTop = 0;
  menu.inert = true; // only the sheet (and the ✕) can be used now
  recipeName(selected).focus({ preventScroll: true });

  if (still()) {
    gsap.set(sheetWrap, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: SHEET_TILT });
    moving = gsap
      .timeline()
      .fromTo(sheetWrap, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }, 0)
      .to(menu, { opacity: 0, duration: 0.25, ease: 'none' }, 0)
      .set(sheetInner, { opacity: 1 }, 0);
    return;
  }

  // Measure where the scrap is and where the sheet will be, then start
  // the sheet on top of the scrap, the same size, and let it grow.
  gsap.set(sheetWrap, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: SHEET_TILT, opacity: 1 });
  const from = scrap.getBoundingClientRect();
  const to = sheetWrap.getBoundingClientRect();
  const [fx, fy] = centerOf(from);
  const [tx, ty] = centerOf(to);
  moving = gsap
    .timeline()
    .fromTo(
      sheetWrap,
      { x: fx - tx, y: fy - ty, scaleX: from.width / to.width, scaleY: from.height / to.height, rotation: SCRAP_TILT },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: SHEET_TILT, duration: 0.55, ease: 'power3.inOut' },
      0,
    )
    .fromTo(sheetWrap, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, 0)
    .to(scrap, { opacity: 0, duration: 0.12, ease: 'none' }, 0)
    .to(menu, { opacity: 0, duration: 0.3, ease: 'none' }, 0.15)
    .fromTo(sheetInner, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }, 0.38);
}

// The sheet shrinks back into the scrap (now showing whichever drink the
// sheet was on). Focus goes to the scrap's "open ⤢".
function closeRecipe({ instant = false } = {}) {
  if (!recipeOpen) return;
  recipeOpen = false;
  moving?.kill();
  menu.inert = false;

  // The sheet may have moved on (← →): the scrap follows it.
  if (shownRecipe && shownRecipe !== selected) {
    const stamp = stampFor(shownRecipe);
    const card = cards.indexOf(stamp?.closest('.pj-card-holder'));
    if (card >= 0 && card !== front) setFront(card);
    selected = shownRecipe;
    for (const each of stamps) each.setAttribute('aria-pressed', String(each.dataset.id === selected));
    for (const taste of tastes) taste.hidden = taste.dataset.taste !== selected;
  }

  const finish = () => {
    sheetWrap.hidden = true;
    gsap.set(sheetWrap, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: SHEET_TILT, opacity: 1 });
    gsap.set(sheetInner, { opacity: 1 });
  };
  if (instant) {
    gsap.set([menu, scrap], { opacity: 1 });
    finish();
    return;
  }

  scrap.querySelector('.pj-open').focus({ preventScroll: true });

  if (still()) {
    moving = gsap
      .timeline({ onComplete: finish })
      .to(sheetWrap, { opacity: 0, duration: 0.25, ease: 'none' }, 0)
      .to([menu, scrap], { opacity: 1, duration: 0.25, ease: 'none' }, 0);
    return;
  }

  // Aim at the scrap: measure the sheet as it rests, then shrink into it.
  const from = sheetWrap.getBoundingClientRect();
  const to = scrap.getBoundingClientRect();
  const current = { x: gsap.getProperty(sheetWrap, 'x'), y: gsap.getProperty(sheetWrap, 'y') };
  const [fx, fy] = centerOf(from);
  const [tx, ty] = centerOf(to);
  const scaleX = gsap.getProperty(sheetWrap, 'scaleX');
  const scaleY = gsap.getProperty(sheetWrap, 'scaleY');
  moving = gsap
    .timeline({ onComplete: finish })
    .to(sheetInner, { opacity: 0, duration: 0.15, ease: 'none' }, 0)
    .to(
      sheetWrap,
      {
        x: current.x + tx - fx,
        y: current.y + ty - fy,
        scaleX: (scaleX * to.width) / from.width,
        scaleY: (scaleY * to.height) / from.height,
        rotation: SCRAP_TILT,
        duration: 0.5,
        ease: 'power3.inOut',
      },
      0.05,
    )
    .to(menu, { opacity: 1, duration: 0.3, ease: 'none' }, 0.1)
    .to(scrap, { opacity: 1, duration: 0.12, ease: 'none' }, 0.43)
    .to(sheetWrap, { opacity: 0, duration: 0.12, ease: 'none' }, 0.43);
}

// ← → on the sheet: the drink before or after.
function stepTo(id, dir) {
  if (!recipeOpen) return;
  moving?.progress(1);
  const swap = () => {
    showRecipe(id);
    sheet.scrollTop = 0;
    recipeName(id).focus({ preventScroll: true });
  };
  if (still()) {
    moving = gsap
      .timeline()
      .to(sheetInner, { opacity: 0, duration: 0.12, ease: 'none' })
      .call(swap)
      .to(sheetInner, { opacity: 1, duration: 0.18, ease: 'none' });
    return;
  }
  moving = gsap
    .timeline()
    .to(sheetInner, { opacity: 0, x: -24 * dir, duration: 0.14, ease: 'power1.in' })
    .call(swap)
    .fromTo(sheetInner, { x: 24 * dir }, { opacity: 1, x: 0, duration: 0.22, ease: 'power2.out', clearProps: 'x' });
}

// ── More than 7 drinks: flip between cards ──
function setFront(index) {
  front = index;
  const n = cards.length;
  cards.forEach((card, i) => {
    card.classList.toggle('is-front', i === index);
    card.inert = i !== index;
    card.style.zIndex = String(n - ((i - index + n) % n)); // the next card right behind
  });
  const page = flipButton?.querySelector('.pj-flip-page');
  if (page) page.textContent = `(page ${index + 1} of ${n})`;
}

function flip() {
  if (cards.length < 2) return;
  const leaving = cards[front];
  const next = (front + 1) % cards.length;
  flipping?.progress(1);
  if (still()) {
    setFront(next);
    flipping = gsap.fromTo(cards[next], { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none', clearProps: 'opacity' });
    return;
  }
  // The front card slides out to the side, tucks behind, and the next
  // one is in front.
  flipping = gsap
    .timeline()
    .to(leaving, { x: 90, y: -14, rotation: 7, duration: 0.24, ease: 'power2.in' })
    .call(() => setFront(next))
    .to(leaving, { x: 0, y: 0, rotation: 0, duration: 0.36, ease: 'power2.out', clearProps: 'transform' })
    .fromTo(cards[next], { scale: 0.97 }, { scale: 1, duration: 0.3, ease: 'back.out(2)', clearProps: 'transform' }, '<');
}

// ── Start fresh: no scrap, no sheet, the first card in front ──
function reset() {
  for (const tween of [entrance, popping, moving, flipping]) tween?.kill();
  recipeOpen = false;
  selected = null;
  shownRecipe = null;
  sheetWrap.hidden = true;
  gsap.set(sheetWrap, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: SHEET_TILT, opacity: 1 });
  gsap.set(sheetInner, { opacity: 1, x: 0 });
  menu.inert = false;
  gsap.set(menu, { opacity: 1 });
  scrap.hidden = true;
  gsap.set(scrap, { opacity: 1, y: 0, scale: 1, rotation: SCRAP_TILT });
  for (const taste of tastes) taste.hidden = true;
  for (const stamp of stamps) stamp.setAttribute('aria-pressed', 'false');
  arrow.classList.remove('is-on');
  gsap.set(cards, { clearProps: 'transform,opacity' });
  setFront(0);
  menu.scrollTop = 0;
}

// ── Opening the page (zoom-panel.js calls this as the panel appears) ──
export function enterProjects(_dialog, { instant = false } = {}) {
  reset();
  fit();
  title.focus({ preventScroll: true });
  if (instant) return;
  const pressed = cards[front].querySelectorAll('.pj-press');
  if (still()) {
    entrance = gsap.fromTo(cardStack, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none', clearProps: 'opacity' });
    return;
  }
  entrance = gsap
    .timeline({ delay: 0.05 })
    // The card drops onto the surface and settles...
    .fromTo(
      cardStack,
      { y: 46, rotation: -5, opacity: 0 },
      { y: 0, rotation: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.6)', clearProps: 'transform,opacity' },
    )
    // ...and the stamps are pressed on, one at a time.
    .fromTo(
      pressed,
      { scale: 1.35, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.2, ease: 'power3.in', stagger: 0.06, clearProps: 'transform,opacity' },
      0.25,
    );
}

// ── Wiring ──
for (const stamp of stamps) stamp.addEventListener('click', () => select(stamp.dataset.id));
scrap.querySelector('.pj-open').addEventListener('click', openRecipe);
scrap.querySelector('.pj-shut').addEventListener('click', closeScrap);
sheet.querySelector('.pj-back').addEventListener('click', () => closeRecipe());
for (const step of sheet.querySelectorAll('[data-step]')) {
  step.addEventListener('click', () => stepTo(step.dataset.step, Number(step.dataset.dir)));
}
flipButton?.addEventListener('click', flip);

// Esc with the recipe open closes just the recipe. This listens before
// zoom-panel.js does (capture, on the window), so the page stays open.
let escHandled = false;
addEventListener(
  'keydown',
  (event) => {
    if (event.key !== 'Escape' || !dialog.open || !recipeOpen) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    escHandled = true;
    setTimeout(() => (escHandled = false));
    closeRecipe();
  },
  true,
);
// The browser's own Esc for dialogs ('cancel'): ignore it when that Esc
// was for the recipe.
addEventListener(
  'cancel',
  (event) => {
    if (event.target !== dialog || !(recipeOpen || escHandled)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  },
  true,
);

// Closed (any way at all): put everything back for next time.
dialog.addEventListener('close', reset);
