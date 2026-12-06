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
// Clicking it (or Enter) opens it, sideways, with the project inside.
//
// On touch screens (no hover), "still cooking up" is always showing and
// the decor never comes out (the CSS does that).
// With "reduce motion" on: no float, no pulse; hover just fades the decor
// and the pill in and out, without moving anything.
import { gsap } from 'gsap';
import { PASSPORT } from './passport-geometry.js';
import { showing } from './address.js';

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

// ── Clicking it opens the passport (PassportOpen.astro) ──
// A modal <dialog>: focus stays inside it, the page behind can't be
// clicked, and focus returns to the passport when it closes. Opening:
//   1. the passport's cover zooms from the table to the middle of the screen
//   2. it flips open (a 3D swing around its spine)
//   3. the open passport turns sideways
//   4. the real pages (description on top, prototype below) take its place
// Closing (X, Esc, a click outside) plays a quick shrink instead.
// With "reduce motion": the pages just fade in.
const dialog = document.getElementById('passport-open');
const book = dialog.querySelector('.pp-book');
const flyer = dialog.querySelector('.pp-flyer');
const spread = dialog.querySelector('.pp-spread');
const cover = dialog.querySelector('.pp-cover');
const leaf = dialog.querySelector('.pp-leaf');
const sheets = [...dialog.querySelectorAll('.pp-sheet')];
const prev = dialog.querySelector('.pp-prev');
const next = dialog.querySelector('.pp-next');
const countNow = dialog.querySelector('.pp-count-now');
const bitsOf = (sheet) => sheet.querySelectorAll('.pp-page > *');
let current = 0;

// The prototype videos only play while the passport is open (and the
// copies used to turn a page play along, so they aren't frozen).
const videos = () => dialog.querySelectorAll('.pp-sheet video');
const playVideos = () => reduceMotion.matches || sheets[current].querySelectorAll('video').forEach((v) => v.play().catch(() => {}));
const stopVideos = () => videos().forEach((v) => (v.pause(), (v.currentTime = 0)));

// Show one project's spread (no animation).
function showSheet(i) {
  current = i;
  sheets.forEach((sheet, n) => {
    sheet.hidden = n !== i;
    sheet.classList.toggle('is-active', n === i);
  });
  prev.disabled = i === 0;
  next.disabled = i === sheets.length - 1;
  countNow.textContent = i + 1;
  // Only the page you're on plays; the others wait at the start.
  videos().forEach((v) => !sheets[i].contains(v) && (v.pause(), (v.currentTime = 0)));
  if (dialog.open) playVideos();
}

// Flip to another project, like turning a page of a sideways passport: the
// bottom page lifts off along the fold (the middle), swings up and over,
// and lands face-down on the top, where its back is the next project's
// top page. Going back is the same thing played the other way.
// It's drawn with copies of the pages (.pp-turn), so the real ones stay put.
let flipping = false;
let turn = null; // { el, tl }
const pageOf = (sheet, which) => sheet.querySelector(which).cloneNode(true);
const plain = (el) => (el.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id')), el);

function endTurn() {
  turn?.tl.kill();
  turn?.el.remove();
  turn = null;
  gsap.set(sheets, { clearProps: 'opacity,visibility' });
  flipping = false;
}

function flipTo(i) {
  if (i < 0 || i >= sheets.length || i === current || flipping || !dialog.open) return;
  if (reduceMotion.matches) return showSheet(i);
  const forward = i > current;
  const from = sheets[current];
  const to = sheets[i];
  // The leaf's front and back, and what's under it on each half.
  const leafFront = plain(pageOf(forward ? from : to, '.pp-bottom'));
  const leafBack = plain(pageOf(forward ? to : from, '.pp-top'));
  const underTop = plain(pageOf(forward ? from : to, '.pp-top'));
  const underBottom = plain(pageOf(forward ? to : from, '.pp-bottom'));

  const el = document.createElement('div');
  el.className = 'pp-turn';
  el.setAttribute('aria-hidden', 'true');
  const leaf = document.createElement('div');
  leaf.className = 'pp-turn-leaf';
  leafFront.classList.add('pp-face-front');
  leafBack.classList.add('pp-face-back');
  leaf.append(leafFront, leafBack);
  el.append(underTop, underBottom, leaf);
  book.append(el);
  el.querySelectorAll('video').forEach((v) => {
    v.currentTime = dialog.querySelector(`.pp-sheet video[src="${v.getAttribute('src')}"]`)?.currentTime ?? 0;
    if (!reduceMotion.matches) v.play().catch(() => {});
  });
  gsap.set(from, { autoAlpha: 0 }); // the copies cover it

  flipping = true;
  gsap.set(leaf, { rotationX: forward ? 0 : 180 });
  const tl = gsap.timeline({
    onComplete() {
      showSheet(i);
      endTurn();
    },
  });
  tl.to(leaf, { rotationX: forward ? 180 : 0, duration: 0.8, ease: 'power2.inOut' });
  turn = { el, tl };
}
prev.addEventListener('click', () => flipTo(current - 1));
next.addEventListener('click', () => flipTo(current + 1));
dialog.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp') flipTo(current - 1);
  else if (event.key === 'ArrowDown') flipTo(current + 1);
});
let anim = null;

// instant: just there, no animation (opened by its address or the link at
// the top; pages.js). record: add it to the address bar (/playground).
let returnFocus = button;
export function openPlayground({ instant = false, record = true, focusAfter = button } = {}) {
  if (dialog.open) return;
  anim?.kill();
  endTurn();
  returnFocus = focusAfter;
  showSheet(0);
  dialog.showModal();
  showing('playground', { record });
  gsap.set(float, { autoAlpha: 0 }); // the table's passport is the one that's opening

  if (instant) {
    gsap.set([book, flyer], { clearProps: 'all' });
    gsap.set(flyer, { autoAlpha: 0 });
    playVideos();
    return;
  }
  if (reduceMotion.matches) {
    anim = gsap.fromTo(book, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, clearProps: 'opacity,visibility' });
    return;
  }

  // The book's size (it isn't turned yet); the spread is its two pages
  // side by side, upright: as wide as the book is tall.
  const bw = book.offsetWidth;
  const bh = book.offsetHeight;
  const start = art.getBoundingClientRect();
  const from = {
    x: start.left + start.width / 2 - innerWidth / 2,
    y: start.top + start.height / 2 - innerHeight / 2,
    scale: Math.min(1, (start.height * 1.1) / bw),
  };
  gsap.set(flyer, { width: bh, height: bw, xPercent: -50, yPercent: -50, autoAlpha: 1, ...from, rotation: 0 });
  gsap.set(spread, { x: -bh / 4 }); // closed: just the cover, in the middle
  gsap.set(cover, { rotationY: 0 });
  gsap.set(leaf, { autoAlpha: 0 }); // the pages' outline shows once it's open
  gsap.set(book, { autoAlpha: 0 });
  const pageBits = bitsOf(sheets[0]);
  gsap.set(pageBits, { autoAlpha: 0, y: 8 });

  anim = gsap
    .timeline({ defaults: { ease: 'power2.inOut' } })
    .to(flyer, { x: 0, y: 0, scale: 1, duration: 0.55 })
    .to(cover, { rotationY: -180, duration: 0.65 }, '+=0.05')
    .to(spread, { x: 0, duration: 0.65 }, '<')
    .to(leaf, { autoAlpha: 1, duration: 0.3, ease: 'none' }, '<0.2')
    .to(flyer, { rotation: 90, duration: 0.6 }, '+=0.05')
    .set(book, { autoAlpha: 1 })
    .call(playVideos) // from the start, once the pages are showing
    .set(flyer, { autoAlpha: 0 })
    .to(pageBits, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.07, ease: 'power2.out', clearProps: 'opacity,visibility,transform' }, '<');
}

export function closePlayground({ instant = false, record = true } = {}) {
  if (!dialog.open) return;
  anim?.kill();
  endTurn();
  const done = () => {
    dialog.close();
    showing('table', { record });
    returnFocus?.focus?.();
    stopVideos();
    gsap.set([book, flyer, ...sheets, ...sheets.flatMap((sheet) => [...bitsOf(sheet)])], { clearProps: 'all' });
    gsap.set(flyer, { autoAlpha: 0 });
    gsap.set(float, { autoAlpha: 1 });
    anim = null;
  };
  if (reduceMotion.matches || instant) return done();
  gsap.set(flyer, { autoAlpha: 0 });
  anim = gsap.to(book, { scale: 0.7, y: 40, autoAlpha: 0, duration: 0.25, ease: 'power2.in', onComplete: done });
}

dialog.querySelector('.pp-close').addEventListener('click', () => closePlayground());
dialog.addEventListener('cancel', (event) => {
  event.preventDefault(); // Esc: close with the animation instead
  closePlayground();
});
// A click on the dimmed area (outside the book) closes it too.
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closePlayground();
});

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
