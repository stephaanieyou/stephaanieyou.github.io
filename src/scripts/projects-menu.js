// ── Projects: the drink menu ───────────────────────────────────
// What the Projects page (ProjectsPanel.astro) does:
//   - opening it (from the milk tea): the card drops onto the surface
//     and the stamps are pressed on, one by one
//   - click a drink: a torn scrap drops in next to the card with a taste
//     of it (another drink: the scrap re-pops with that one). Focus moves
//     to the scrap; its "close ✕" puts it away, focus back on the stamp
//   - each drink's scrap has its own link button (open report, open in
//     github), set in projects.json
//   - more than 7 drinks: "flip the menu" brings the next card forward
//   - it always fits on one screen: the menu is scaled down to fit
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
const links = [...scrap.querySelectorAll('.pj-link')]; // each project's own button (open in github, open report)
// Show one project's taste, and its button.
function showTaste(id) {
  for (const taste of tastes) taste.hidden = taste.dataset.taste !== id;
  for (const link of links) link.hidden = link.dataset.for !== id;
}

const SCRAP_TILT = 2; // degrees, as the scrap rests

let selected = null; // the drink on the scrap
let front = 0; // which card is in front
let entrance = null;
let popping = null;
let flipping = null;

const still = () => reduceMotion.matches;
const stampFor = (id) => stamps.find((stamp) => stamp.dataset.id === id);

gsap.set(scrap, { rotation: SCRAP_TILT });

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
  showTaste(id);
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

// ── Start fresh: no scrap, the first card in front ──
function reset() {
  for (const tween of [entrance, popping, flipping]) tween?.kill();
  selected = null;
  scrap.hidden = true;
  gsap.set(scrap, { opacity: 1, y: 0, scale: 1, rotation: SCRAP_TILT });
  showTaste(null);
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
scrap.querySelector('.pj-shut').addEventListener('click', closeScrap);
flipButton?.addEventListener('click', flip);

// Closed (any way at all): put everything back for next time.
dialog.addEventListener('close', reset);
