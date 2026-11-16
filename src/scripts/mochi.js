// ── Chopsticks grab mode (the mochi tray) ──────────────────────
// Just for fun: nothing opens.
//   • Click the chopsticks (or Enter): you pick them up. They follow the
//     pointer by their tips, and the cursor hides over the table.
//   • Holding them, click a mochi: they pinch it and it lifts, following
//     the tips. Click again to put it down: anywhere over the tray it lands
//     with a squish (as many times as you like). Anywhere else, it falls
//     onto the table, shakes "no" (the chopsticks too), and pops back up
//     into the chopsticks: it can only go on the tray.
//   • Click the cat rest (or press Esc) to put the chopsticks back on it.
//     Esc while holding a mochi sends the mochi back first.
//   • Without chopsticks, a mochi just jiggles when you hover or click it.
// Keyboard: Tab to a mochi, Enter to pick it up, arrow keys to move it
// (20px a press), Enter to put it down, Esc to send it back. A screen
// reader hears what happened ("picked up mango mochi", "dropped").
// With "reduce motion" on: no stretch, squish, or jiggle; things just move.
import { gsap } from 'gsap';
import { MOCHI } from './mochi-geometry.js';

const scene = document.getElementById('scene'); // the 1440×900 table
const stage = document.getElementById('stage');
const chopsticks = document.getElementById('chopsticks');
const announcer = document.getElementById('table-announcer');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const STAGE = { w: 1440, h: 900 };
const PINCH = 6; // degrees the chopsticks tilt in when they grab
const STEP = 20; // stage px an arrow key moves a mochi

// ── Helpers ──
// A pointer position in stage px (the same conversion as the other drags:
// the table's size on screen ÷ 1440 = how big a stage px is right now).
function toStage(event) {
  const rect = scene.getBoundingClientRect();
  const px = rect.width / STAGE.w;
  return { x: (event.clientX - rect.left) / px, y: (event.clientY - rect.top) / px };
}
// Keep a point on the table.
const onTable = (p) => ({ x: gsap.utils.clamp(0, STAGE.w, p.x), y: gsap.utils.clamp(0, STAGE.h, p.y) });

// Tell screen readers what happened. (Cleared first so the same words
// twice in a row are still read out.)
function say(text) {
  announcer.textContent = '';
  setTimeout(() => (announcer.textContent = text), 50);
}

// ── The mochi ──
const pieces = MOCHI.pieces.map((piece) => {
  const el = document.getElementById(piece.name);
  const body = el.querySelector('.mochi-body'); // stretches, squishes, jiggles
  gsap.set(body, { transformOrigin: '50% 100%' }); // around the middle of its bottom
  return {
    ...piece,
    el,
    body,
    home: { x: piece.box.x + piece.box.w / 2, y: piece.box.y + piece.box.h / 2 }, // its middle, as drawn
    at: { x: 0, y: 0 }, // how far it's been moved from there
    from: null, // where it was picked up from (to send it back)
  };
});
const pieceOf = (el) => pieces.find((p) => p.el === el);

// The mochi you moved last sits on top of the others (so dropping one onto
// another never hides it). Bottom to top:
let stack = [...pieces];
function toTop(piece) {
  stack = [...stack.filter((p) => p !== piece), piece];
  stack.forEach((p, i) => (p.el.style.zIndex = i + 1));
}

// Move a mochi so it's `at` away from where it's drawn.
function moveTo(piece, at, { smooth = true, duration = 0.12, ease = 'power2.out' } = {}) {
  piece.at = at;
  if (reduceMotion.matches || !smooth) gsap.set(piece.el, { x: at.x, y: at.y });
  else gsap.to(piece.el, { x: at.x, y: at.y, duration, ease, overwrite: 'auto' });
}
// Move a mochi so its middle is at point `p` (stage px), staying on the table.
const centerAt = (piece, p, options) => {
  const q = onTable(p);
  moveTo(piece, { x: q.x - piece.home.x, y: q.y - piece.home.y }, options);
};
const centerOf = (piece) => ({ x: piece.home.x + piece.at.x, y: piece.home.y + piece.at.y });

// Pick a mochi up: remember where it came from, raise it above everything,
// and give it a quick stretch.
function lift(piece) {
  toTop(piece);
  piece.from = { ...piece.at };
  piece.el.classList.add('lifted');
  if (!reduceMotion.matches) {
    gsap.fromTo(piece.body, { scaleX: 0.95, scaleY: 1.08, rotation: 0 }, { scaleX: 1, scaleY: 1, duration: 0.25, ease: 'power2.out', overwrite: true });
  }
  say(`picked up ${piece.label}`);
}

// Where a mochi dropped at `at` ends up on the tray: if its middle is over
// the tray, it lands, nudged in so it sits inside the rim. Otherwise null.
function onTray(piece, at) {
  const { plate, landing } = MOCHI;
  const { x, y, w, h } = piece.box;
  const middle = { x: piece.home.x + at.x, y: piece.home.y + at.y };
  const over = middle.x >= plate.x && middle.x <= plate.x + plate.w && middle.y >= plate.y && middle.y <= plate.y + plate.h;
  if (!over) return null;
  return {
    x: gsap.utils.clamp(landing.x, landing.x + landing.w - w, x + at.x) - x,
    y: gsap.utils.clamp(landing.y, landing.y + landing.h - h, y + at.y) - y,
  };
}

// Try to put a held mochi down. It falls straight back down (so picking it
// up and putting it down without moving puts it right back). Over the tray,
// it lands with a squish and this returns true. Anywhere else it isn't let
// go: it shakes "no" (with the chopsticks, if they're holding it) and this
// returns false.
function drop(piece) {
  if (piece.refusal) return false; // still shaking "no": wait for it
  const landed = onTray(piece, { x: piece.at.x, y: piece.at.y + MOCHI.fall });
  if (!landed) {
    refuse(piece);
    return false;
  }
  piece.at = landed;
  say(`put ${piece.label} on the tray`);
  if (reduceMotion.matches) {
    gsap.set(piece.el, { x: landed.x, y: landed.y });
    piece.el.classList.remove('lifted');
    return true;
  }
  gsap.timeline()
    .to(piece.el, { x: landed.x, y: landed.y, duration: 0.22, ease: 'power2.in', overwrite: 'auto' })
    .call(() => piece.el.classList.remove('lifted'))
    .fromTo(piece.body, { scaleX: 1.12, scaleY: 0.85 }, { scaleX: 1, scaleY: 1, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  return true;
}

// Back to where it was picked up from, with a little bounce.
function sendBack(piece) {
  stopRefusal(piece);
  const home = piece.from ?? { x: 0, y: 0 };
  piece.at = { ...home };
  if (reduceMotion.matches) {
    gsap.set(piece.el, home);
    piece.el.classList.remove('lifted');
    return;
  }
  gsap.to(piece.el, {
    x: home.x, y: home.y, duration: 0.5, ease: 'back.out(1.6)', overwrite: 'auto',
    onComplete: () => piece.el.classList.remove('lifted'),
  });
}

// Not over the tray: "it can only go on the tray". The mochi falls onto
// the table, shakes side to side "no" (the chopsticks too, if they're
// holding it), then pops back up into the chopsticks (or, from the
// keyboard, back up where it was), still held.
// Later: a small warning ("mochi stays on the tray!") shows here too.
function refuse(piece) {
  say(`${piece.label} can only go on the tray`);
  if (reduceMotion.matches) return;
  const up = { ...piece.at }; // where it's held
  const shaking = held === piece ? [piece.body, sticks] : [piece.body];
  piece.refusal = gsap.timeline({
    onComplete: () => {
      piece.refusal = null;
      if (held === piece) follow(pointer, { duration: 0.3, ease: 'back.out(2)' }); // back into the tips
      else moveTo(piece, up, { duration: 0.3, ease: 'back.out(2)' });
    },
  })
    .to(piece.el, { y: up.y + MOCHI.fall, duration: 0.18, ease: 'power2.in', overwrite: 'auto' })
    .to(shaking, { keyframes: { x: [0, -9, 8, -7, 5, -3, 0] }, duration: 0.45, ease: 'none' });
}

// Stop a "no" in the middle (when the mochi is sent back instead).
function stopRefusal(piece) {
  if (!piece.refusal) return;
  piece.refusal.kill();
  piece.refusal = null;
  gsap.set([piece.body, sticks], { x: 0 });
}

// A small wobble (no chopsticks): rocks ±3° on its bottom.
function jiggle(piece) {
  if (reduceMotion.matches || piece.el.classList.contains('lifted') || gsap.isTweening(piece.body)) return;
  gsap.to(piece.body, { keyframes: { rotation: [0, -3, 3, -2, 0] }, duration: 0.4, ease: 'none' });
}

// ── The chopsticks ──
let holding = false; // chopsticks in hand?
let held = null; // the mochi they're holding, if any
const { tip } = MOCHI.chopsticks; // where the tips are, as drawn (stage px)
const sticks = chopsticks.querySelector('svg'); // the drawing (shakes on a "no")

// They turn (the pinch) around their tips.
gsap.set(chopsticks, { transformOrigin: `${tip.x}px ${tip.y}px` });

// Put the tips at point `p` (stage px). The sticks trail up and to the right.
const tipsAt = (p) => gsap.set(chopsticks, { x: p.x - tip.x, y: p.y - tip.y });

function pickUp(p) {
  holding = true;
  chopsticks.classList.add('held');
  chopsticks.setAttribute('aria-pressed', 'true');
  document.body.classList.add('chopsticks-held');
  gsap.killTweensOf(chopsticks);
  // With a pointer, the tips jump to it. From the keyboard, they just lift
  // off the rest a little (and follow the pointer once it moves).
  tipsAt(p ?? { x: tip.x + 10, y: tip.y - 30 });
  say('picked up the chopsticks');
}

// Stop holding them.
function release() {
  holding = false;
  chopsticks.classList.remove('held');
  chopsticks.setAttribute('aria-pressed', 'false');
  document.body.classList.remove('chopsticks-held');
}

// Put them back across the cat rest, as drawn. Anything they're holding
// goes back to its spot first.
function putBack() {
  if (held) letGo();
  release();
  if (reduceMotion.matches) gsap.set(chopsticks, { x: 0, y: 0, rotation: 0 });
  else gsap.to(chopsticks, { x: 0, y: 0, rotation: 0, duration: 0.3, ease: 'power2.out', overwrite: true });
  say('put the chopsticks back on the rest');
}

// Grab a mochi with the tips at point `p`. It keeps where you grabbed it
// (no jumping to the tips) and lifts straight up off the table.
let grip = { x: 0, y: 0 }; // from the tips to the held mochi's middle
let pointer = { x: 0, y: 0 }; // where the tips are now (stage px)
function grab(piece, p) {
  held = piece;
  pointer = p;
  lift(piece);
  gsap.to(chopsticks, { rotation: PINCH, duration: reduceMotion.matches ? 0 : 0.12, ease: 'power2.out' });
  const c = centerOf(piece);
  grip = { x: c.x - p.x, y: c.y - MOCHI.fall - p.y };
  follow(p);
}
// The held mochi follows the tips at point `p`.
const follow = (p, options) => centerAt(held, { x: p.x + grip.x, y: p.y + grip.y }, options);

// Open the chopsticks again: they let go of the held mochi.
function unpinch() {
  held = null;
  gsap.to(chopsticks, { rotation: 0, duration: reduceMotion.matches ? 0 : 0.12, ease: 'power2.out' });
}

// Put the held mochi down: only over the tray (anywhere else, a "no").
function putMochiDown() {
  if (drop(held)) unpinch();
}

// Let go of the held mochi and send it back to its spot (Esc).
function letGo() {
  const piece = held;
  unpinch();
  sendBack(piece);
  say(`${piece.label} went back to its spot`);
}

// While holding them, the chopsticks (and anything in them) follow the
// pointer.
addEventListener('pointermove', (event) => {
  if (!holding) return;
  const p = onTable(toStage(event));
  tipsAt(p);
  pointer = p;
  if (held && !held.refusal) follow(p); // (mid-"no", it's on the table)
});

// The chopsticks button: pick them up (or, from the keyboard, put them
// back on the rest).
chopsticks.addEventListener('click', (event) => {
  const fromKeyboard = event.detail === 0;
  if (!holding) pickUp(fromKeyboard ? null : onTable(toStage(event)));
  else if (fromKeyboard) putBack();
});

// Holding the chopsticks, every click on the table goes to them. Nothing
// else on the table reacts. (Runs before the table's own click handlers.
// Keyboard presses are left alone, so the keyboard controls below work.)
//   • holding a mochi: put it on the tray (anywhere else, a "no" shake)
//   • on a mochi: grab it
//   • on the cat rest, or with the chopsticks lined up roughly where they
//     rest on it: put them back on it (the only place they go down)
//   • anywhere else: nothing
stage.addEventListener('click', (event) => {
  if (!holding || event.detail === 0) return;
  if (event.target.closest('.stage-ui')) return; // the buttons (shortcuts, info, done eating) still work
  event.preventDefault();
  event.stopPropagation();
  const p = onTable(toStage(event));
  tipsAt(p);
  pointer = p;
  const mochi = event.target.closest('.mochi');
  if (held) putMochiDown();
  else if (mochi) grab(pieceOf(mochi), p);
  else if (event.target.closest('#chopstick-rest') || nearRest(p)) putBack();
}, true);

// Are the tips (at point `p`) close to where they sit on the rest? (The tips
// rest just below the cat, so lining the sticks up over the cat puts the
// pointer there, not on the cat.)
const SNAP = 80; // stage px
const nearRest = (p) => Math.hypot(p.x - tip.x, p.y - tip.y) <= SNAP;

// ── Mochi without chopsticks, and the keyboard ──
let keyboardHeld = null; // the mochi picked up with Enter, if any

for (const piece of pieces) {
  piece.el.addEventListener('pointerenter', () => {
    if (!holding) jiggle(piece);
  });

  piece.el.addEventListener('click', (event) => {
    if (event.detail !== 0) return jiggle(piece); // a click, no chopsticks
    // Enter / Space: pick it up, or put it down.
    if (keyboardHeld === piece) {
      if (drop(piece)) keyboardHeld = null; // (not over the tray: a "no" shake, still held)
    } else {
      if (keyboardHeld) sendBackKeyboardHeld();
      if (held === piece) return;
      keyboardHeld = piece;
      lift(piece);
      const c = centerOf(piece);
      centerAt(piece, { x: c.x, y: c.y - MOCHI.fall }); // lifted off the table
    }
  });

  // Arrow keys move the picked-up mochi.
  piece.el.addEventListener('keydown', (event) => {
    if (keyboardHeld !== piece || piece.refusal) return;
    const moves = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const c = centerOf(piece);
    centerAt(piece, { x: c.x + move[0], y: c.y + move[1] });
  });

  // Tabbing away while holding it sends it back to its spot.
  piece.el.addEventListener('blur', () => {
    if (keyboardHeld === piece) sendBackKeyboardHeld();
  });
}

function sendBackKeyboardHeld() {
  const piece = keyboardHeld;
  keyboardHeld = null;
  sendBack(piece);
  say(`${piece.label} went back to its spot`);
}

// Esc: a mochi picked up with the keyboard goes back; otherwise the
// chopsticks go back on the rest (sending back anything they hold).
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (keyboardHeld) sendBackKeyboardHeld();
  else if (holding) putBack();
});

// Put everything down (another page is opening, or the fortune cookie:
// pages.js, contact.js): a held mochi goes back to its spot, and the
// chopsticks go back on the rest.
export function putAway() {
  if (keyboardHeld) sendBackKeyboardHeld();
  if (holding) putBack();
}
