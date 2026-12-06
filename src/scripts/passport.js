// ── The playground passport ────────────────────────────────────
// A passport in the top-left corner of the table, floating very slowly.
// Hover it (or Tab to it) and it lifts and tilts, and its decor comes out
// of it, one after another (about 0.9s):
//   • the cloud puffs out to its spot (squash and stretch)
//   • the heart pops in, then pulses while you're still there
//   • the small cloud puffs out
//   • the dotted trail draws itself, left to right
//   • the plane flies in along the trail, then floats
//   • "still cooking up" fades up, a handwritten note north-west of it with an arrow to it
// Moving off (or tabbing away) plays it all backwards, a bit faster.
// Clicking it (or Enter) calls openPlayground(): for now a stub (the
// passport that opens and flips comes next).
//
// On touch screens (no hover), "still cooking up" is always showing and
// the decor never comes out (the CSS does that).
// With "reduce motion" on: no float, no pulse; hover just fades the decor
// and the pill in and out, without moving anything.
import { gsap } from 'gsap';
import { PASSPORT } from './passport-geometry.js';

const button = document.getElementById('passport');
const float = button.querySelector('.passport-float'); // the slow idle float
const art = button.querySelector('.passport-art'); // lifts and tilts on hover
const piece = (name) => button.querySelector(`[data-piece="${name}"]`);
const cloud = piece('cloud');
const heart = piece('heart');
const cloudSmall = piece('cloudSmall');
const trail = piece('trail');
const plane = piece('plane');
const decor = [cloud, heart, cloudSmall, trail, plane];
const heartArt = heart.querySelector('img'); // pulses (the outer span pops in)
const planeArt = plane.querySelector('img'); // floats (the outer span flies in)
const pill = button.querySelector('.passport-pill');

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const noHover = matchMedia('(hover: none)');

// Where things are (stage px), to work out where the decor comes from.
const { pieces } = PASSPORT;
const middle = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
const passportMiddle = middle(pieces.passport);
// At rest, each piece waits most of the way in toward the passport's
// middle, so it comes out of it.
const IN = 0.7;
const fromMiddle = (name) => {
  const m = middle(pieces[name]);
  return { x: (passportMiddle.x - m.x) * IN, y: (passportMiddle.y - m.y) * IN };
};
// The plane starts where the trail does (its left end, near the top).
const trailStart = { x: pieces.trail.x + 2, y: pieces.trail.y + pieces.trail.h * 0.25 };
const planeMiddle = middle(pieces.plane);
const planeFrom = { x: trailStart.x - planeMiddle.x, y: trailStart.y - planeMiddle.y };

let reveal = null; // the hover timeline
let idle = null; // the passport's float
let pulse = null; // the heart, while hovered
let planeFloat = null; // the plane, once it's landed
let afterReveal = []; // delayed starts for the pulse and the float

// The resting state, and the hover timeline, for the current settings.
function build() {
  reveal?.kill();
  idle?.kill();
  pulse?.kill();
  planeFloat?.kill();
  afterReveal.forEach((call) => call.kill());
  afterReveal = [];
  // Undo only what the animations set (each piece's spot is inline too).
  gsap.set([float, art, ...decor, heartArt, planeArt, pill], {
    clearProps: 'transform,transformOrigin,opacity,visibility,clipPath',
  });
  reveal = null;
  if (noHover.matches) return; // touch: the pill's always showing, no decor

  gsap.set(art, { transformOrigin: '50% 60%' });
  gsap.set([...decor, heartArt, planeArt], { transformOrigin: '50% 50%' });

  if (reduceMotion.matches) {
    // Just a fade, in and out.
    gsap.set([...decor, pill], { autoAlpha: 0 });
    reveal = gsap.timeline({ paused: true }).to([...decor, pill], { autoAlpha: 1, duration: 0.2, ease: 'none' });
    return;
  }

  idle = gsap.to(float, { y: -3, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

  // At rest: small, invisible, tucked in toward the passport's middle.
  for (const name of ['cloud', 'heart', 'cloudSmall']) {
    gsap.set(piece(name), { ...fromMiddle(name), scale: 0.3, autoAlpha: 0 });
  }
  gsap.set(trail, { autoAlpha: 0, clipPath: 'inset(0 100% 0 0)' });
  gsap.set(plane, { ...planeFrom, scale: 0.3, rotation: -25, autoAlpha: 0 });
  gsap.set(pill, { autoAlpha: 0, y: 8 });

  // A cloud puffs out: stretched wide on the way, then settles with a bounce.
  const puff = (el, at) =>
    reveal
      .to(el, { x: 0, y: 0, autoAlpha: 1, scaleX: 1.12, scaleY: 1.04, duration: 0.2, ease: 'power2.out' }, at)
      .to(el, { scaleX: 1, scaleY: 1, duration: 0.3, ease: 'back.out(2)' }, at + 0.2);

  reveal = gsap.timeline({ paused: true });
  reveal.to(art, { y: -6, rotation: -2, scale: 1.05, duration: 0.3, ease: 'power2.out' }, 0);
  puff(cloud, 0);
  reveal.to(heart, { x: 0, y: 0, autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(3)' }, 0.1);
  puff(cloudSmall, 0.2);
  reveal
    .set(trail, { autoAlpha: 1 }, 0.3)
    .to(trail, { clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'none' }, 0.3)
    .to(plane, { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, 0.45)
    .to(pill, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.5);

  // While it's open: the heart pulses, the plane floats.
  pulse = gsap.to(heartArt, { scale: 1.12, duration: 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
  planeFloat = gsap.to(planeArt, { y: -2, rotation: 4, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
}

// ── Open while hovered or keyboard-focused ──
let hovered = false;
let focused = false;
let open = false;

function update() {
  const want = hovered || focused;
  if (!reveal || want === open) return;
  open = want;
  afterReveal.forEach((call) => call.kill());
  afterReveal = [];
  if (open) {
    reveal.timeScale(1).play();
    if (pulse) afterReveal.push(gsap.delayedCall(0.45, () => pulse.restart()));
    if (planeFloat) afterReveal.push(gsap.delayedCall(0.9, () => planeFloat.restart()));
  } else {
    pulse?.pause(0);
    planeFloat?.pause(0);
    reveal.timeScale(reduceMotion.matches ? 1 : 1.6).reverse();
  }
}

button.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'touch') return;
  hovered = true;
  update();
});
button.addEventListener('pointerleave', () => {
  hovered = false;
  update();
});
// Keyboard focus opens it too (not the focus a mouse click leaves behind).
button.addEventListener('focus', () => {
  focused = button.matches(':focus-visible');
  update();
});
button.addEventListener('blur', () => {
  focused = false;
  update();
});

// The passport that opens and flips comes next; for now, nothing happens.
export function openPlayground() {}

button.addEventListener('click', () => openPlayground());

// Settings can change while the page is open.
function rebuild() {
  open = false;
  build();
  update();
}
reduceMotion.addEventListener('change', rebuild);
noHover.addEventListener('change', rebuild);
build();
