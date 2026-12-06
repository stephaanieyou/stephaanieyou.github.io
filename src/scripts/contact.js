// ── Done eating? 飽啦 → the fortune cookie → Contact ───────────
//   0. "done eating? 飽啦" (under the soup): click it and it shrinks away
//      on the spot, then a fortune cookie on a little plate pops up next to
//      the check. The cookie stays.
//   1. Hover (or Tab to) the cookie: a little wiggle around the crease.
//   2. Click it (or Enter):
//        a. squeeze: the cookie squashes a little, like it's being pressed
//        b. crack: the wings swing apart (still resting on the plate), and
//           the slip shows between them
//        c. a beat, then the slip rises out to the middle of the table,
//           straightens, and grows; then the fortune (its own paper, with
//           a finer edge) fades in over it, with the contact links. Focus
//           moves to the fortune; screen readers hear "fortune opened:
//           contact info". The address is /contact
//        d. crumbs pop out of the crack and fall onto the plate
//   3. The ✕, Esc, clicking a wing, or clicking anywhere else on the table:
//      the text fades, the slip goes back between the wings, and they snap
//      shut (no crumbs). Focus goes back to the cookie.
// While it's open, the rest of the table waits (it can't be clicked or
// tabbed to).
// Coming from another page (/contact, or the links: pages.js), it's just
// open (the sign already a cookie), no animation, and closes the same way.
// With "reduce motion" on: no pop, wiggle, crack, or crumbs; things fade.
import { gsap } from 'gsap';
import { COOKIE } from './cookie-geometry.js';
import { putAway } from './mochi.js';
import { showing } from './address.js';

const scene = document.getElementById('scene'); // the 1440×900 table
const cookie = document.getElementById('cookie'); // the plate, cookie, slip, crumbs
const crack = document.getElementById('cookie-crack'); // both wings (a button)
const left = cookie.querySelector('.cookie-left');
const right = cookie.querySelector('.cookie-right');
const slip = cookie.querySelector('.cookie-slip');
const crumbs = cookie.querySelector('.cookie-crumbs');
const away = document.getElementById('fortune-away'); // covers the table while it's open
const sign = document.getElementById('done-eating'); // "done eating? 飽啦"
const fortune = document.getElementById('fortune'); // the text on the slip
const fortuneText = document.getElementById('fortune-text');
const fortuneWords = fortune.querySelectorAll(':scope > :not(.fortune-paper)'); // all but its paper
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

// Play a timeline; resolves when it gets to the end.
const play = (tl) => new Promise((done) => tl.eventCallback('onComplete', done).play());

// The cookie's layers are laid out as drawn and shrunk by COOKIE.size, so
// a distance on the table is this many times bigger in there.
const k = 1 / COOKIE.size;

// ── What everything turns around ──
// (As drawn. Each layer is placed at its box, so points are measured from
// the box's top left.)
const at = (point, box = { x: 0, y: 0 }) => `${point.x - box.x}px ${point.y - box.y}px`;
const boxOf = (el) => ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top) });
gsap.set(cookie, { transformOrigin: at(COOKIE.plateMid) }); // pops up from the plate's middle
gsap.set(crack, { transformOrigin: at(COOKIE.crease) }); // wiggles and squeezes around the crease
gsap.set(left, { transformOrigin: at(COOKIE.hinge.left, boxOf(left)) });
gsap.set(right, { transformOrigin: at(COOKIE.hinge.right, boxOf(right)) });

// The slip turns and grows around its own middle. Tucked between the wings,
// it's tilted a little; out, its middle is at COOKIE.reveal on the table.
const { paper, shift, tilt } = COOKIE.slip;
const slipMid = { x: paper.x + paper.w / 2 + shift.x, y: paper.y + paper.h / 2 + shift.y };
gsap.set(slip, { transformOrigin: at(slipMid, boxOf(slip)), rotation: tilt });
const TUCKED = { x: 0, y: 0, rotation: tilt, scale: 1 };
const { spot, plateMid } = COOKIE;
const OUT = {
  // The reveal spot, from the table into the cookie's own (shrunk) layout.
  x: plateMid.x + (COOKIE.reveal.x - spot.x) * k - slipMid.x,
  y: plateMid.y + (COOKIE.reveal.y - spot.y) * k - slipMid.y,
  rotation: 0,
  scale: COOKIE.reveal.scale * k,
};
const CRACKED_LEFT = { x: -COOKIE.crack.x, y: COOKIE.crack.y, rotation: -COOKIE.crack.rotation };
const CRACKED_RIGHT = { x: COOKIE.crack.x, y: COOKIE.crack.y, rotation: COOKIE.crack.rotation };
const SHUT = { x: 0, y: 0, rotation: 0 };

// While it's open, everything else on the table waits: it can't be tabbed
// to, and a click on the table (the cover) puts the fortune away.
const others = [...scene.children].filter((el) => !el.contains(cookie) && el !== away);
function tableWaits(waiting) {
  for (const el of others) el.inert = waiting;
  away.hidden = !waiting;
}

// ── "done eating?" turns into the cookie ──
let serveTl = null; // the sign → cookie timeline (once it's started)
let serving = null; // resolves once the cookie's there

// instant: no animation (coming from another page).
function serve({ instant = false } = {}) {
  if (serving) {
    if (instant && serveTl.isActive()) serveTl.progress(1); // already going: finish now
    return serving;
  }
  const handOff = document.activeElement === sign; // the sign's going: focus moves to the cookie
  cookie.inert = false;
  const tl = (serveTl = gsap.timeline({ paused: true }));
  if (reduceMotion.matches) {
    tl.to(sign, { autoAlpha: 0, duration: 0.2, ease: 'none' })
      .fromTo(cookie, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, ease: 'none' }, 0.1);
  } else {
    tl
      // The sign shrinks away on the spot...
      .to(sign, { scale: 0, duration: 0.25, ease: 'back.in(1.7)' })
      .set(sign, { autoAlpha: 0 })
      // ...then the cookie pops up in its own spot, with a little bounce.
      .fromTo(cookie, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2)' });
  }
  serving = play(tl).then(() => {
    if (handOff) crack.focus();
    if (!isOpen()) say('a fortune cookie, for you. Crack it open!');
  });
  if (instant) tl.progress(1); // straight to the end
  return serving;
}
sign.addEventListener('click', () => serve());

// ── Hover / focus: a little wiggle ──
let wiggling = null;
const isOpen = () => crack.getAttribute('aria-expanded') === 'true';
function wiggle() {
  if (reduceMotion.matches || isOpen() || busy || wiggling?.isActive()) return;
  wiggling = gsap.to(crack, {
    keyframes: { rotation: [0, 3, -3, 3, -3, 0], easeEach: 'sine.inOut' },
    duration: 0.6,
  });
}
crack.addEventListener('pointerenter', wiggle);
crack.addEventListener('focus', () => crack.matches(':focus-visible') && wiggle());

// ── Cracking it open, and closing it ──
let busy = false; // opening or closing
let fortuneTl = null; // the open / close timeline playing
let fortuneDone = Promise.resolve(); // resolves when it's done
let openedInstantly = false; // then it closes instantly too
let popping = null; // the crumbs

function openTimeline() {
  const tl = gsap.timeline({ paused: true });
  if (reduceMotion.matches) {
    // No motion: the closed cookie fades out, the open one fades in, and
    // the fortune (its own paper) with it.
    return tl
      .to([crack, slip], { opacity: 0, duration: 0.15, ease: 'none' })
      .set(left, CRACKED_LEFT)
      .set(right, CRACKED_RIGHT)
      .set(slip, { ...OUT, zIndex: 3, autoAlpha: 0 })
      .to(crack, { opacity: 1, duration: 0.25, ease: 'none' })
      .to(fortune, { autoAlpha: 1, duration: 0.25, ease: 'none' }, '<');
  }
  return (
    tl
      // a. squeeze
      .to(crack, { scaleX: 0.94, scaleY: 1.04, duration: 0.12, ease: 'power2.out' })
      // b. crack: the wings swing apart; the slip stays put between them
      .addLabel('crack')
      .to(crack, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'back.out(2)' }, 'crack')
      .to(left, { ...CRACKED_LEFT, duration: 0.35, ease: 'back.out(1.6)' }, 'crack')
      .to(right, { ...CRACKED_RIGHT, duration: 0.35, ease: 'back.out(1.6)' }, 'crack')
      // c. a beat, then the slip rises out in front, straightens, and grows...
      .addLabel('reveal', '+=0.15')
      .set(slip, { zIndex: 3 }, 'reveal')
      .to(slip, { ...OUT, duration: 0.5, ease: 'power3.out' }, 'reveal')
      // ...then it quickly becomes the fortune's own paper (the same shape,
      // with a finer edge than the drawing's ink has this big)...
      .to(fortune, { autoAlpha: 1, duration: 0.15, ease: 'none' })
      .to(slip, { autoAlpha: 0, duration: 0.15, ease: 'none' }, '<')
      // ...and the words fade in on it
      .fromTo(fortuneWords, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'none' })
  );
}

function closeTimeline() {
  const tl = gsap.timeline({ paused: true });
  if (reduceMotion.matches) {
    return tl
      .to([crack, fortune], { opacity: 0, duration: 0.15, ease: 'none' })
      .set(fortune, { autoAlpha: 0 })
      .set([left, right], SHUT)
      .set(slip, { ...TUCKED, zIndex: 1, autoAlpha: 0 })
      .to([crack, slip], { autoAlpha: 1, duration: 0.25, ease: 'none' });
  }
  return (
    tl
      // The fortune fades back into the drawn slip, which goes back between
      // the wings...
      .to(fortune, { autoAlpha: 0, duration: 0.15, ease: 'none' })
      .to(slip, { autoAlpha: 1, duration: 0.15, ease: 'none' }, '<')
      .to(slip, { ...TUCKED, duration: 0.35, ease: 'power2.in' })
      .set(slip, { zIndex: 1 })
      // ...and the wings snap shut, with a tiny bounce.
      .to([left, right], { ...SHUT, duration: 0.2, ease: 'power3.in' })
      .to(crack, { scaleX: 1.03, scaleY: 0.96, duration: 0.06, ease: 'power1.out' })
      .to(crack, { scaleX: 1, scaleY: 1, duration: 0.4, ease: 'elastic.out(1, 0.4)' })
  );
}

// d. The crumbs pop up out of the crack, then fall onto the plate and fade.
// (Not part of the timelines, so closing never shows them.)
function popCrumbs() {
  if (reduceMotion.matches) return;
  const { up, fall } = COOKIE.pop;
  popping = gsap
    .timeline()
    .fromTo(crumbs, { autoAlpha: 0, y: 0, scale: 0.7 }, { autoAlpha: 1, y: -up * k, scale: 1, duration: 0.2, ease: 'power2.out' })
    .to(crumbs, { y: (fall - up) * k, duration: 0.4, ease: 'power2.in' })
    .to(crumbs, { autoAlpha: 0, duration: 0.2, ease: 'none' }, '-=0.15');
}

// Open it. instant: no animation (coming from another page). record: false
// to leave the address bar alone (pages.js does it).
function openFortune({ instant = false, record = true } = {}) {
  if (busy || isOpen() || !serving) return fortuneDone;
  busy = true;
  openedInstantly = instant;
  putAway(); // chopsticks back on the rest, any held mochi back in its spot
  wiggling?.kill();
  gsap.set(crack, { rotation: 0 });
  crack.setAttribute('aria-expanded', 'true');
  crack.setAttribute('aria-label', 'Contact: fortune cookie — close it');
  tableWaits(true);
  showing('contact', { record });
  fortuneTl = openTimeline();
  fortuneDone = play(fortuneTl).then(() => {
    busy = false;
    fortuneText.focus();
    say('fortune opened: contact info');
    if (!instant) popCrumbs();
  });
  if (instant) fortuneTl.progress(1); // straight to the end
  return fortuneDone;
}

// Close it (the same way it was opened, unless told otherwise).
function closeFortune({ instant = openedInstantly, record = true, focusCookie = true } = {}) {
  if (busy || !isOpen()) return fortuneDone;
  busy = true;
  popping?.kill();
  gsap.set(crumbs, { autoAlpha: 0 });
  // Focus goes back to the cookie now, so it isn't lost as the words fade.
  if (focusCookie) crack.focus();
  showing('table', { record });
  fortuneTl = closeTimeline();
  fortuneDone = play(fortuneTl).then(() => {
    crack.setAttribute('aria-expanded', 'false');
    crack.setAttribute('aria-label', 'Contact: fortune cookie — crack it open');
    tableWaits(false);
    busy = false;
  });
  if (instant) fortuneTl.progress(1);
  return fortuneDone;
}

// For pages.js: the contact page, at once (no animation).
export async function jumpToContact({ record = true } = {}) {
  await serve({ instant: true });
  if (fortuneTl?.isActive()) fortuneTl.progress(1);
  await fortuneDone;
  if (isOpen()) fortuneText.focus();
  else await openFortune({ instant: true, record });
}

// For pages.js: leaving the contact page for another one, at once.
export async function leaveContact({ record = true } = {}) {
  if (fortuneTl?.isActive()) fortuneTl.progress(1);
  await fortuneDone;
  // (If focus is on the fortune, it goes back to the cookie, not lost.)
  await closeFortune({ instant: true, record, focusCookie: fortune.contains(document.activeElement) });
}

crack.addEventListener('click', () => (isOpen() ? closeFortune() : openFortune()));
fortune.querySelector('.fortune-close').addEventListener('click', () => closeFortune());
away.addEventListener('click', () => closeFortune());
// Esc (unless a pop-up like the postcard is open; it has its own).
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen() && !document.querySelector('dialog[open]')) closeFortune();
});
