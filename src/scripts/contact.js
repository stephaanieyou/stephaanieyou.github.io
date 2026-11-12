// ── Done eating? 飽啦 → a fortune cookie (contact) ──────────────
//   1. "done eating?": the button fades away, and a fortune cookie is
//      dropped onto the table (left of the pineapple bun): it appears up
//      high (big), falls onto the table, and lands with a squish.
//      Everything else stays put.
//   2. Hover (or Tab to) the cookie: it lifts a little.
//   3. Click it (or Enter):
//        a. squeeze: it squashes a little, like it's being pressed
//        b. crack: the two halves pull apart, and crumbs burst out of the
//           crack; the slip shows between the halves
//        c. a beat, then the slip zooms out of the cookie into a pop-up in
//           the middle of the screen: your fortune, how to reach you, and
//           "come again?". Focus moves to the fortune.
//   4. Esc, the ✕, or a click outside the fortune: it shrinks back into the
//      cookie, and the halves snap shut over it (no crumbs). The cookie
//      stays on the table; focus goes back to it.
//   5. "come again?": the same, then the cookie is picked back up off the
//      table, and "done eating?" comes back.
// With "reduce motion" on: no drop, squish, or zoom; things fade, and no
// crumbs.
import { gsap } from 'gsap';
import { COOKIE, shownPoint } from './cookie-geometry.js';
import { trapTab } from './focus-trap.js';
import { putAway } from './mochi.js';

const cookie = document.getElementById('cookie'); // the cookie and its crumbs
const crack = document.getElementById('cookie-crack'); // the cookie itself (a button)
const left = cookie.querySelector('.cookie-left');
const right = cookie.querySelector('.cookie-right');
const slip = cookie.querySelector('.cookie-slip');
const crumbs = cookie.querySelector('.cookie-crumbs');
const dialog = document.getElementById('fortune'); // the pop-up
const scrim = dialog.querySelector('.fortune-scrim');
const paper = dialog.querySelector('.fortune');
const title = document.getElementById('fortune-title');
const again = document.getElementById('fortune-again'); // "come again?"
const pack = document.getElementById('pack'); // "done eating? 飽啦"
const scene = document.getElementById('scene'); // the 1440×900 table
const announcer = document.getElementById('table-announcer');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Tell screen readers what happened (cleared first, so the same words twice
// in a row are still read out; the latest news wins).
let saying = null;
function say(text) {
  clearTimeout(saying);
  announcer.textContent = '';
  saying = setTimeout(() => (announcer.textContent = text), 50);
}

// What everything squishes and turns around (on the table, stage px).
const at = (point, box = { x: 0, y: 0 }) => `${point.x - box.x}px ${point.y - box.y}px`;
const bottom = shownPoint(COOKIE.bottom);
gsap.set(cookie, { transformOrigin: at(shownPoint(COOKIE.mid)) }); // drops toward its middle
gsap.set(crack, { transformOrigin: at(bottom) }); // squeezes around its bottom middle
// Each half turns around the bottom of the crease. (The layers are the
// size they're shown at, so measure from their shown boxes.)
const boxOf = (el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) });
gsap.set(left, { transformOrigin: at(shownPoint(COOKIE.hinge.left), boxOf(left)) });
gsap.set(right, { transformOrigin: at(shownPoint(COOKIE.hinge.right), boxOf(right)) });

gsap.set(cookie, { rotation: COOKIE.tilt }); // it sits a little tilted
const PULL = COOKIE.crack.x * COOKIE.size; // how far each half pulls out
const CRACKED_LEFT = { x: -PULL, rotation: -COOKIE.crack.rotation };
const CRACKED_RIGHT = { x: PULL, rotation: COOKIE.crack.rotation };

// ── "done eating?": the cookie arrives (and later leaves) ──
let arrival = null; // the arrival animation, while the cookie's on the table
let carryFocus = false; // a button had focus: hand it to the next one that shows

function arrive() {
  putAway(); // chopsticks back on the rest, any held mochi back in its spot
  cookie.inert = false;
  const tl = gsap.timeline({
    onComplete: () => isOpen() || say('a fortune cookie, for you. Crack it open!'),
    onReverseComplete: () => {
      cookie.inert = true;
      arrival = null;
      if (carryFocus) pack.focus(); // "done eating?" is back
    },
  });
  // The cookie's down: focus goes to it (if "done eating?" had it).
  const focusCookie = () => {
    if (carryFocus && !tl.reversed()) crack.focus();
  };
  if (reduceMotion.matches) {
    return tl
      .to(pack, { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0)
      .to(cookie, { autoAlpha: 1, duration: 0.3, ease: 'none' }, 0.1)
      .call(focusCookie, null, 0.4);
  }
  // It's dropped onto the table: it appears up high (big), falls
  // (shrinking), and lands with a squish.
  const { scale, fall } = COOKIE.drop;
  return tl
    .to(pack, { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0)
    .fromTo(cookie, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'none' }, 0.1)
    .fromTo(
      cookie,
      { scale, rotation: COOKIE.tilt + 20 },
      { scale: 1, rotation: COOKIE.tilt, duration: fall, ease: 'power2.in' },
      0.1,
    )
    .set(cookie, { scaleX: 1.1, scaleY: 0.88 }, 0.1 + fall)
    .to(cookie, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' }, 0.1 + fall)
    .call(focusCookie, null, 0.2 + fall);
}


pack.addEventListener('click', () => {
  if (arrival) return;
  carryFocus = document.activeElement === pack;
  arrival = arrive();
});

// "come again?": put the fortune away, then the cookie is picked back up
// off the table and "done eating?" comes back.
again.addEventListener('click', async () => {
  if (!arrival || arrival.isActive() || busy) return;
  carryFocus = true; // (focus is on "come again?")
  await closeFortune();
  arrival.reverse();
});

// For the "contact" shortcut at the top: the cookie arrives (if it isn't
// here already), then cracks open by itself.
export async function showContact() {
  if (!arrival) {
    carryFocus = false;
    arrival = arrive();
  }
  if (arrival.isActive()) await arrival;
  openFortune();
}

// ── Cracking it open ──
let crackTl = null; // squeeze + crack (on the table)
let popTl = null; // the fortune zooming out into the pop-up
let crumbsTl = null;
let busy = false; // opening or closing
const isOpen = () => crack.getAttribute('aria-expanded') === 'true';

function crackTimeline() {
  const tl = gsap.timeline({ paused: true });
  if (reduceMotion.matches) {
    // Just open, no motion. (A short pause, so it also reports when it's
    // closed again: a zero-length timeline never does.)
    return tl.set(left, CRACKED_LEFT).set(right, CRACKED_RIGHT).to({}, { duration: 0.05 });
  }
  return (
    tl
      // a. squeeze
      .to(crack, { scaleX: 0.94, scaleY: 1.04, duration: 0.12, ease: 'power2.out' })
      // b. crack: the halves pull apart, and crumbs burst out
      .addLabel('crack')
      .to(crack, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'back.out(2)' }, 'crack')
      .to(left, { ...CRACKED_LEFT, duration: 0.35, ease: 'back.out(1.6)' }, 'crack')
      .to(right, { ...CRACKED_RIGHT, duration: 0.35, ease: 'back.out(1.6)' }, 'crack')
      .call(() => tl.reversed() || popCrumbs(), null, 'crack')
      // c. a beat before the fortune comes out
      .to({}, { duration: 0.15 })
  );
}

// The crumbs burst up out of the crack, then fall and fade. (Not part of
// the timelines, so closing never shows them.)
function popCrumbs() {
  crumbsTl?.kill();
  crumbsTl = gsap
    .timeline()
    .fromTo(crumbs, { autoAlpha: 0, y: 0, scale: 0.7 }, { autoAlpha: 1, y: -COOKIE.crumbsUp, scale: 1, duration: 0.2, ease: 'power2.out' })
    .to(crumbs, { y: COOKIE.crumbsUp * 1.5, duration: 0.4, ease: 'power2.in' })
    .to(crumbs, { autoAlpha: 0, duration: 0.25, ease: 'none' }, '-=0.25');
}

// The fortune zooms out of the slip into the middle of the screen. Built
// once the pop-up is open, so it can measure where both are.
function popTimeline() {
  const tl = gsap.timeline({ paused: true });
  if (reduceMotion.matches) {
    return tl.fromTo([scrim, paper], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'none' });
  }
  const from = slip.getBoundingClientRect();
  const to = paper.getBoundingClientRect();
  const start = {
    x: from.left + from.width / 2 - (to.left + to.width / 2),
    y: from.top + from.height / 2 - (to.top + to.height / 2),
    scale: from.width / to.width,
  };
  return tl
    .fromTo(scrim, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' })
    .set(slip, { opacity: 0 }, 0) // the slip is what's flying out
    .fromTo(paper, { ...start, rotation: -6 }, { x: 0, y: 0, scale: 1, rotation: -1, duration: 0.5, ease: 'back.out(1.3)' }, 0);
}

function openFortune() {
  if (!arrival || arrival.isActive() || busy || isOpen()) return;
  busy = true;
  crack.setAttribute('aria-expanded', 'true');
  crackTl = crackTimeline();
  crackTl.eventCallback('onComplete', () => {
    dialog.showModal();
    dialog.focus(); // (the fortune gets focus once it's out)
    popTl = popTimeline();
    popTl.eventCallback('onComplete', () => {
      busy = false;
      title.focus();
    });
    popTl.play();
    say('fortune and contact info shown');
  });
  crackTl.play();
}

// Put the fortune back in the cookie and close it. Resolves once it's shut.
function closeFortune() {
  return new Promise((resolve) => {
    if (!isOpen() || !popTl) return resolve();
    busy = true;
    crumbsTl?.kill();
    gsap.set(crumbs, { autoAlpha: 0 });
    popTl.eventCallback('onReverseComplete', () => {
      dialog.close();
      crackTl.eventCallback('onReverseComplete', () => {
        crack.setAttribute('aria-expanded', 'false');
        busy = false;
        crack.focus(); // focus back to the cookie
        resolve();
      });
      crackTl.reverse();
    });
    popTl.reverse();
  });
}

crack.addEventListener('click', openFortune);
dialog.querySelector('.fortune-close').addEventListener('click', () => busy || closeFortune());
scrim.addEventListener('click', () => busy || closeFortune()); // a click outside the fortune
// Esc: play the closing animation instead of closing at once.
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  if (!busy) closeFortune();
});
trapTab(dialog);
