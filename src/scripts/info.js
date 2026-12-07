// ── The postcard (Postcard.astro) ──────────────────────────────
// The first thing you see at / : the screen dims and a postcard pops up in
// the middle, landing slightly tilted, like it was just set down. After
// that, the "i" in the table's corner brings it back on its note side, and
// the little menu on the table brings it back on its menu side.
//   "cut to the chase" → it flips over to the menu ("how to eat here");
//       "flip back to the note" turns it back
//   "let's eat!", the ✕, Esc, or a click outside → it drops back down and
//       the table is yours. Focus goes to the table the first time, and
//       after that back to whatever opened it.
// With "reduce motion" on, it fades in and out, and fades between sides.
import { gsap } from 'gsap';
import { trapTab } from './focus-trap.js';

const stage = document.getElementById('stage');
const infoButton = document.getElementById('info-open'); // the "i"
const tableMenu = document.getElementById('menu-open'); // the little menu on the table
const dialog = document.getElementById('info');
const card = dialog.querySelector('.postcard');
const flipper = dialog.querySelector('.postcard-flip');
const scrim = dialog.querySelector('.postcard-scrim');
const note = dialog.querySelector('.postcard-note');
const menu = dialog.querySelector('.postcard-menu');
const letter = dialog.querySelector('.postcard-letter'); // scrolls on its own
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const TILT = -1.5; // degrees, once it's down

let tl = null; // the open animation (closing plays it backwards)
let turning = null; // the flip
let side = 'note'; // which side is up
let returnFocus = stage; // where focus goes when it closes

// The letter's fades and "keep reading ↓": shown while there's more to
// read above or below.
function updateLetter() {
  const { scrollTop, scrollHeight, clientHeight } = letter;
  letter.classList.toggle('has-above', scrollTop > 2);
  letter.classList.toggle('has-below', scrollTop + clientHeight < scrollHeight - 2);
}
letter.addEventListener('scroll', updateLetter, { passive: true });
new ResizeObserver(updateLetter).observe(letter);

// Put `which` side up at once. The side facing away is hidden outright
// (not just turned away), so it can't be tabbed to, read, or drawn through.
function showSide(which) {
  turning?.kill();
  side = which;
  gsap.set(flipper, { rotationY: which === 'menu' ? 180 : 0, opacity: 1 });
  note.inert = which !== 'note';
  menu.inert = which !== 'menu';
  note.style.visibility = which === 'note' ? '' : 'hidden';
  menu.style.visibility = which === 'menu' ? '' : 'hidden';
}

function open(which = 'note', from = infoButton) {
  if (dialog.open) return;
  returnFocus = from;
  showSide(which);
  dialog.showModal(); // keeps focus inside, and the page behind can't be clicked
  dialog.focus({ preventScroll: true }); // the postcard itself (no focus ring on open)
  letter.scrollTop = 0;
  requestAnimationFrame(updateLetter);
  menu.scrollTop = 0;
  tl = gsap.timeline({ onReverseComplete: finishClose });
  if (reduceMotion.matches) {
    tl.fromTo([scrim, card], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' }).set(card, { rotation: TILT }, 0);
  } else {
    tl.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' }).fromTo(
      card,
      { opacity: 0, y: 60, scale: 0.85, rotation: -7 },
      { opacity: 1, y: 0, scale: 1, rotation: TILT, duration: 0.45, ease: 'back.out(1.6)' },
      0.05,
    );
  }
}

// Turn it over. Focus moves to the top of the side that comes up.
function flip() {
  if (!dialog.open) return;
  turning?.progress(1);
  const to = side === 'note' ? 'menu' : 'note';
  const coming = to === 'menu' ? menu : note;
  const going = to === 'menu' ? note : menu;
  side = to;
  going.inert = true;
  coming.inert = false;
  coming.style.visibility = '';
  if (to === 'menu') menu.scrollTop = 0;
  coming.querySelector(to === 'menu' ? '#postcard-menu-title' : '#postcard-title').focus({ preventScroll: true });
  const hideGoing = () => (going.style.visibility = 'hidden');

  if (reduceMotion.matches) {
    turning = gsap
      .timeline({ onComplete: hideGoing })
      .to(flipper, { opacity: 0, duration: 0.15, ease: 'none' })
      .set(flipper, { rotationY: to === 'menu' ? 180 : 0 })
      .to(flipper, { opacity: 1, duration: 0.15, ease: 'none' });
    return;
  }
  // Over it goes, lifting a little at the halfway point.
  turning = gsap
    .timeline({ onComplete: hideGoing })
    .to(flipper, { rotationY: to === 'menu' ? 180 : 0, duration: 0.7, ease: 'power2.inOut' }, 0)
    .to(flipper, { scale: 0.94, duration: 0.35, ease: 'power1.out', yoyo: true, repeat: 1 }, 0);
}

function close() {
  if (!dialog.open || !tl || tl.reversed()) return;
  turning?.progress(1);
  tl.timeScale(1.4).reverse();
}

function finishClose() {
  dialog.close();
  tl = null;
  returnFocus.focus({ preventScroll: true });
}

infoButton.addEventListener('click', () => open('note', infoButton));
tableMenu.addEventListener('click', () => {
  if (stage.inert) return; // not while a dish is zooming in or its page is open
  open('menu', tableMenu);
});
dialog.querySelector('.postcard-turn').addEventListener('click', flip);
dialog.querySelector('.postcard-turn-back').addEventListener('click', flip);
dialog.querySelector('.pc-order').addEventListener('click', close);
dialog.querySelector('.postcard-close').addEventListener('click', close);
scrim.addEventListener('click', close); // a click outside the card
// Esc: play the closing animation instead of closing at once. Browsers
// send 'cancel' for Esc on a dialog, but not always (some skip it for a
// dialog that opened before you'd clicked anything, like this one at
// first), so listen for the key too (close() ignores the second one).
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !dialog.open) return;
  event.preventDefault();
  close();
});
// If the browser closes it anyway (e.g. Esc pressed twice quickly), still
// put focus somewhere sensible.
dialog.addEventListener('close', () => {
  if (tl) {
    tl = null;
    returnFocus.focus({ preventScroll: true });
  }
});
trapTab(dialog);

// A link on the postcard that goes to one of the site's pages (the resume,
// pages.js): put the postcard away at once so the page isn't behind it.
for (const link of dialog.querySelectorAll('a[data-go]')) {
  link.addEventListener('click', (event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    turning?.kill();
    tl?.kill();
    tl = null;
    dialog.close();
  });
}

// The easter egg in the return address: "??" → "nyc?" (and back).
const next = dialog.querySelector('.postcard-next');
next.addEventListener('click', () => {
  next.textContent = next.textContent === '??' ? 'nyc?' : '??';
  if (!reduceMotion.matches) gsap.fromTo(next, { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power1.out' });
});

// "Start over" (the rewind button) reloads the site with every dish back
// to how it was, but doesn't bring the postcard back: it leaves a note in
// sessionStorage that the next load reads once and throws away.
const SKIP = 'skipPostcard';
document.querySelector('.start-over')?.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  try {
    sessionStorage.setItem(SKIP, '1');
  } catch {} // storage blocked: the postcard just comes back
});
let skipPostcard = false;
try {
  skipPostcard = sessionStorage.getItem(SKIP) === '1';
  sessionStorage.removeItem(SKIP);
} catch {}

// First thing at / : the postcard, on its note side (not after "start
// over"). Opened at another page's address, /about and so on, that page
// shows instead.
if (document.body.dataset.page === 'table' && !skipPostcard) {
  // On a phone the "better on a laptop" note is up first. A modal dialog would make
  // that note (and its button) unclickable, so wait until it's dismissed.
  const phoneNote = document.getElementById('rotate-hint');
  if (phoneNote && getComputedStyle(phoneNote).display !== 'none') {
    document.getElementById('rotate-hint-go')?.addEventListener('click', () => open('note', stage), { once: true });
  } else {
    open('note', stage);
  }
}
