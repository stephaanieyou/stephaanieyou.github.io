// ── The "i" in the table's corner → a postcard ─────────────────
// Click it (or Enter): the screen dims and a postcard pops up in the
// middle, landing slightly tilted, like it was just set down. Its message
// scrolls. The ✕, Esc, or a click outside the card closes it (it drops
// back down), and focus goes back to the "i".
// With "reduce motion" on, it just fades in and out.
import { gsap } from 'gsap';
import { trapTab } from './focus-trap.js';

const button = document.getElementById('info-open');
const dialog = document.getElementById('info');
const card = dialog.querySelector('.postcard');
const scrim = dialog.querySelector('.postcard-scrim');
const message = dialog.querySelector('.postcard-message');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const TILT = -1.5; // degrees, once it's down

let tl = null; // the open animation (closing plays it backwards)

function open() {
  if (dialog.open) return;
  dialog.showModal(); // keeps focus inside, and the page behind can't be clicked
  dialog.focus(); // the postcard itself, not the ✕ (no focus ring on open)
  message.scrollTop = 0;
  tl = gsap.timeline({ onReverseComplete: finishClose });
  if (reduceMotion.matches) {
    tl.fromTo([scrim, card], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' })
      .set(card, { rotation: TILT }, 0);
  } else {
    tl.fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' })
      .fromTo(
        card,
        { opacity: 0, y: 60, scale: 0.85, rotation: -7 },
        { opacity: 1, y: 0, scale: 1, rotation: TILT, duration: 0.45, ease: 'back.out(1.6)' },
        0.05,
      );
  }
}

function close() {
  if (!dialog.open || !tl || tl.reversed()) return;
  tl.timeScale(1.4).reverse();
}

function finishClose() {
  dialog.close();
  tl = null;
  button.focus();
}

button.addEventListener('click', open);
dialog.querySelector('.postcard-close').addEventListener('click', close);
scrim.addEventListener('click', close); // a click outside the card
// Esc: play the closing animation instead of closing at once. Browsers
// send 'cancel' for Esc on a dialog, but not always, so listen for the key
// too (close() ignores the second one).
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !dialog.open) return;
  event.preventDefault();
  close();
});
trapTab(dialog);
