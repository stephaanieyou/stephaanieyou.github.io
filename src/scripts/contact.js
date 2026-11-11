// ── Done eating? 飽啦 → the thank-you bag (contact) ────────────
//   1. "done eating?": the dishes fade and slide off the table, one after
//      another, and a thank-you bag drops in with a squish. Its knot pops
//      on last. A contact card is tucked behind it. "done eating?" fades
//      away as the dishes go, and "come again?" pops in once the
//      bag's down.
//   2. Hover (or Tab to) the card: it lifts and tilts a little, "pull me".
//   3. Click it (or Enter): it slides out to the right of the bag, on top,
//      straightens up, and grows so it's readable. Then the real text (email,
//      LinkedIn, resume) fades in over it, and focus moves to "say hi!".
//   4. Click the card again, the bag, or press Esc: the text fades, and the
//      card tucks back behind the bag. Focus goes back to the card.
//   5. "come again?": everything in reverse. The bag lifts away and
//      the dishes slide back to their spots.
// With "reduce motion" on: no drop, squish, or sliding; things crossfade,
// and the card opens in place.
import { gsap } from 'gsap';
import { BAG, shown, shownPoint } from './bag-geometry.js';
import { putAway } from './mochi.js';

const scene = document.getElementById('scene'); // the 1440×900 table
const bag = document.getElementById('bag'); // the bag, card, knot, and text
const card = document.getElementById('contact-card');
const cardArt = card.querySelector('.card-art'); // lifts on hover
const cardLines = card.querySelectorAll('.card-line'); // the drawn "text" lines
const knot = bag.querySelector('.bag-knot');
const info = document.getElementById('contact-info'); // the card's real text
const title = document.getElementById('contact-title');
const pack = document.getElementById('pack'); // "done eating? 飽啦"
const unpack = document.getElementById('unpack'); // "come again?" (once the bag's down)
const announcer = document.getElementById('table-announcer');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const STAGE = { w: 1440, h: 900 };
const MIDDLE = { x: STAGE.w / 2, y: STAGE.h / 2 };
const AWAY = 120; // stage px each dish slides as it goes

// Tell screen readers what happened (cleared first, so the same words twice
// in a row are still read out).
function say(text) {
  announcer.textContent = '';
  setTimeout(() => (announcer.textContent = text), 50);
}

// The bag squishes around its bottom middle; the knot pops on from its base;
// the card turns and grows around the middle of its face.
const bottom = shownPoint(BAG.bottom);
gsap.set(bag, { transformOrigin: `${bottom.x}px ${bottom.y}px` });
// (Everything in the bag is shown at BAG.size, so these use shown spots.)
const knotBox = shown(BAG.knot.box);
const knotBase = shownPoint(BAG.knotBase);
gsap.set(knot, { transformOrigin: `${knotBase.x - knotBox.x}px ${knotBase.y - knotBox.y}px` });
const { face, open } = BAG.card;
const cardBox = shown(BAG.card.box);
const faceMid = shownPoint(face.mid);
gsap.set([card, cardArt], { transformOrigin: `${faceMid.x - cardBox.x}px ${faceMid.y - cardBox.y}px` });
gsap.set(info, { rotation: open.tilt }); // the text sits straight on the pulled-out card

// Pulled out: how far the card moves, turns, and grows (to its full `open`
// size, from the smaller size it's shown at in the bag).
const OPEN = {
  x: open.mid.x - faceMid.x,
  y: open.mid.y - faceMid.y,
  rotation: open.tilt - face.tilt,
  scale: open.scale / BAG.size,
};

// ── The dishes ──
// Every dish on the table has data-dish="its name"; the pieces of one dish
// (like the soup's layers, or the tray and its mochi) go together.
function stageBox(el) {
  const table = scene.getBoundingClientRect();
  const px = table.width / STAGE.w; // how big a stage px is right now
  const r = el.getBoundingClientRect();
  return { x: (r.left - table.left) / px, y: (r.top - table.top) / px, w: r.width / px, h: r.height / px };
}
// The middle of a dish (stage px). Things drawn on the whole table (the
// soup, the chopsticks) say where their middle is with data-mid="x,y".
function middleOf(els) {
  const given = els.find((el) => el.dataset.mid);
  if (given) {
    const [x, y] = given.dataset.mid.split(',').map(Number);
    return { x, y };
  }
  const boxes = els.map(stageBox);
  const left = Math.min(...boxes.map((b) => b.x));
  const top = Math.min(...boxes.map((b) => b.y));
  const right = Math.max(...boxes.map((b) => b.x + b.w));
  const bottom = Math.max(...boxes.map((b) => b.y + b.h));
  return { x: (left + right) / 2, y: (top + bottom) / 2 };
}
// Which way a dish slides off: away from the middle of the table (or down,
// for the soup right in the middle).
function awayFrom(mid) {
  const dx = mid.x - MIDDLE.x;
  const dy = mid.y - MIDDLE.y;
  const d = Math.hypot(dx, dy);
  return d < 50 ? { x: 0, y: AWAY } : { x: (dx / d) * AWAY, y: (dy / d) * AWAY };
}
// The dishes, left to right (that's the order they leave in).
function dishes() {
  const groups = new Map();
  for (const el of scene.querySelectorAll('[data-dish]')) {
    const name = el.dataset.dish;
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(el);
  }
  return [...groups.values()].map((els) => ({ els, mid: middleOf(els) })).sort((a, b) => a.mid.x - b.mid.x);
}

// ── Packing up, and back ──
let packed = null; // the pack-up animation, while the table's packed up
let leaving = false; // "come again?" was pressed and it's on its way back
let carryFocus = false; // a button had focus: hand it to the next one that shows
let whenBack = []; // waiting for the table to be back (backToTable)

function packUp() {
  putAway(); // chopsticks back on the rest, any held mochi back in its spot
  const groups = dishes();
  const all = groups.flatMap((group) => group.els);
  gsap.set(all, { '--away-x': '0px', '--away-y': '0px' });
  all.forEach((el) => (el.inert = true)); // no clicking or tabbing to them
  bag.inert = false;

  const tl = gsap.timeline({
    onComplete: () => say('packed up! A thank-you bag, with a contact card tucked behind it.'),
    onReverseComplete: () => {
      all.forEach((el) => (el.inert = false));
      bag.inert = true;
      packed = null;
      leaving = false;
      if (carryFocus) pack.focus(); // "done eating?" is back
      say('back to the table');
      whenBack.forEach((resolve) => resolve());
      whenBack = [];
    },
  });
  // "come again?" just showed up: focus goes to it (if a button had it).
  const focusUnpack = () => {
    if (carryFocus && !tl.reversed()) unpack.focus();
  };

  // "done eating?" goes right away.
  tl.to(pack, { autoAlpha: 0, duration: 0.2, ease: 'none' }, 0);

  if (reduceMotion.matches) {
    tl.to(all, { opacity: 0, duration: 0.3, ease: 'none' }, 0)
      .to(bag, { autoAlpha: 1, duration: 0.3, ease: 'none' }, 0.15)
      .fromTo(unpack, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2, ease: 'none' }, 0.5)
      .call(focusUnpack, null, 0.7);
    return tl;
  }

  // The dishes fade and slide off, one after another.
  groups.forEach((group, i) => {
    const away = awayFrom(group.mid);
    tl.to(group.els, { '--away-x': `${away.x}px`, '--away-y': `${away.y}px`, opacity: 0, duration: 0.4, ease: 'power2.in' }, i * 0.05);
  });

  // The bag drops in (the card and knot come with it), lands with a squish,
  // and the knot pops on.
  const drop = groups.length * 0.05 + 0.15;
  const land = drop + 0.45;
  tl.set(bag, { y: -BAG.drop }, 0)
    .set(knot, { scale: 0.6, autoAlpha: 0 }, 0)
    .to(bag, { autoAlpha: 1, duration: 0.12, ease: 'none' }, drop)
    .to(bag, { y: 0, duration: 0.45, ease: 'power2.in' }, drop)
    .set(bag, { scaleX: 1.06, scaleY: 0.9 }, land)
    .to(bag, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' }, land)
    .to(knot, { scale: 1, autoAlpha: 1, duration: 0.3, ease: 'back.out(3)' }, land + 0.05)
    // Once the bag's down: "come again?" pops in.
    .fromTo(unpack, { autoAlpha: 0, '--pop': 0.8 }, { autoAlpha: 1, '--pop': 1, duration: 0.35, ease: 'back.out(2.5)' }, land + 0.35)
    .call(focusUnpack, null, land + 0.4);
  return tl;
}

pack.addEventListener('click', () => {
  if (packed) return;
  carryFocus = document.activeElement === pack;
  packed = packUp();
});

// Back to the table: the card goes back in first, then everything reverses
// ("come again?" goes, the bag lifts away, the dishes come back, and
// "done eating?" comes back last).
unpack.addEventListener('click', () => {
  if (!packed || leaving || packed.isActive()) return; // still moving
  carryFocus = document.activeElement === unpack;
  backToTable();
});

// ── For the shortcuts at the top ──
// Back to the table (resolves once the dishes are back). Waits for a
// pack-up that's still playing.
export async function backToTable() {
  if (!packed) return;
  const back = new Promise((resolve) => whenBack.push(resolve));
  if (!leaving) {
    leaving = true;
    if (packed.isActive()) await packed; // let it finish packing first
    await closeCard();
    packed.reverse();
  }
  return back;
}

// Straight to the contact card: pack up (if not already), then pull the
// card out (focus goes to "say hi!").
export async function showContact() {
  if (leaving) await backToTable();
  if (!packed) {
    carryFocus = false;
    packed = packUp();
  }
  if (packed.isActive()) await packed;
  openCard();
}

// ── The card ──
let cardTl = null;
const isOpen = () => card.getAttribute('aria-expanded') === 'true';

function cardTimeline() {
  const tl = gsap.timeline({ paused: true });
  if (reduceMotion.matches) {
    // Opens in place: a crossfade to the pulled-out card.
    return tl
      .to(card, { opacity: 0, duration: 0.15, ease: 'none' })
      .set(card, { ...OPEN, zIndex: 4 })
      .set(cardLines, { autoAlpha: 0 })
      .to(card, { opacity: 1, duration: 0.2, ease: 'none' })
      .to(info, { autoAlpha: 1, duration: 0.2, ease: 'none' });
  }
  // Slides out to the right until it's clear of the bag, comes up on top,
  // then straightens and grows. The drawn lines give way to the real text.
  return tl
    .to(card, { x: OPEN.x - 12, y: OPEN.y * 0.25, rotation: OPEN.rotation * 0.4, duration: 0.35, ease: 'power2.in' })
    .set(card, { zIndex: 4 })
    .to(card, { ...OPEN, duration: 0.45, ease: 'back.out(1.4)' })
    .to(cardLines, { autoAlpha: 0, duration: 0.2, ease: 'none' }, '-=0.2')
    .fromTo(info, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, '-=0.1');
}

function openCard() {
  if (!packed || packed.isActive() || leaving || isOpen()) return;
  card.setAttribute('aria-expanded', 'true');
  bag.classList.add('card-open');
  info.inert = false;
  hover(false);
  // Partway back in? Turn around. Otherwise start from tucked in.
  if (!cardTl || cardTl.progress() === 0) cardTl = cardTimeline();
  cardTl.eventCallback('onReverseComplete', null);
  cardTl.eventCallback('onComplete', () => title.focus());
  cardTl.play();
  say('contact info shown');
}

// Tuck the card back in. Resolves once it's all the way in.
function closeCard() {
  return new Promise((resolve) => {
    if (!isOpen()) return resolve();
    card.setAttribute('aria-expanded', 'false');
    bag.classList.remove('card-open');
    if (!leaving) card.focus(); // focus back to the card (unless "come again?" has it)
    info.inert = true;
    cardTl.eventCallback('onComplete', null);
    cardTl.eventCallback('onReverseComplete', resolve);
    cardTl.reverse();
  });
}

card.addEventListener('click', () => (isOpen() ? closeCard() : openCard()));
for (const layer of bag.querySelectorAll('.bag-body, .bag-knot')) {
  layer.addEventListener('click', () => closeCard()); // clicking the bag puts it back
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen()) closeCard();
});

// Hover / keyboard focus on the tucked-in card: it lifts and tilts, "pull me".
function hover(on) {
  if (reduceMotion.matches) return; // (it still gets its shadow)
  const lifted = on && !isOpen();
  gsap.to(cardArt, { y: lifted ? -24 : 0, rotation: lifted ? 4 : 0, duration: 0.2, ease: 'power2.out', overwrite: true });
}
card.addEventListener('pointerenter', () => hover(true));
card.addEventListener('pointerleave', () => hover(false));
card.addEventListener('focus', () => hover(card.matches(':focus-visible')));
card.addEventListener('blur', () => hover(false));
