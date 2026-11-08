// ── Spoon → About Me ───────────────────────────────────────────
// openAbout() lifts the spoon in the soup toward you and zooms into the
// broth until the broth fills the screen, then shows the About Me panel.
// Closing (X button or Esc) plays it all in reverse.
import { gsap } from 'gsap';
import { SPOON } from './spoon-geometry.js';

const spoon = document.getElementById('spoon-bowl'); // the spoon button in the soup
const dialog = document.getElementById('about'); // the About Me panel
const closeButton = document.getElementById('about-close');
const zoomLayer = document.getElementById('zoom-layer'); // full-screen layer for the zoom
const brothFill = document.getElementById('broth-fill'); // full-screen broth color
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// ── The flying copy ──
// The real spoon sits inside the scaled table, which crops anything outside
// it. So a copy of the spoon does the flying, in a layer that covers the
// whole window.
const flyer = document.createElement('div');
flyer.className = 'flyer';
flyer.append(spoon.querySelector('svg').cloneNode(true));
zoomLayer.prepend(flyer);

// "The outline" = every shape in the copy except the broth (#ECDBB1).
const outline = [...flyer.querySelectorAll('path')].filter(
  (path) => path.getAttribute('fill')?.toUpperCase() !== '#ECDBB1',
);

// How much bigger the broth oval has to get to cover the whole window.
// Checks each window corner against the oval's (tilted) shape and takes
// the biggest answer.
function scaleToCover(px, turn) {
  const a = SPOON.broth.rx * px; // oval radii on screen right now
  const b = SPOON.broth.ry * px;
  const tilt = ((SPOON.broth.angle + turn) * Math.PI) / 180;
  let scale = 0;
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = (sx * innerWidth) / 2;
    const y = (sy * innerHeight) / 2;
    const along = x * Math.cos(tilt) + y * Math.sin(tilt); // corner, in the oval's own directions
    const across = -x * Math.sin(tilt) + y * Math.cos(tilt);
    scale = Math.max(scale, Math.hypot(along / a, across / b));
  }
  return scale * 1.2; // a little extra: the hand-drawn oval isn't perfect
}

// Show the panel when playing forward; close it when playing in reverse.
// (GSAP runs this both ways as the playhead passes it.)
function togglePanel() {
  if (timeline.reversed()) {
    if (dialog.open) dialog.close();
  } else if (!dialog.open) {
    dialog.showModal(); // makes the rest of the page un-clickable and moves focus inside
  }
}

// ── Build the timeline ──
// Positions depend on the window size, so this is rebuilt when the window
// changes size.
function build() {
  const tl = gsap.timeline({ paused: true, onReverseComplete: finishClose });

  if (reduceMotion.matches) {
    // No zoom: just fade the broth background and the panel in together.
    return tl
      .set(zoomLayer, { autoAlpha: 1 })
      .call(togglePanel)
      .to(brothFill, { opacity: 1, duration: 0.3, ease: 'none' })
      .fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, '<');
  }

  // Where the spoon is on screen right now, and how big a design px is.
  const rect = spoon.getBoundingClientRect();
  const px = rect.width / SPOON.bowl.box.w;

  // Center of the broth, measured inside the copy. The copy turns and
  // grows around this point.
  const brothX = (SPOON.broth.x - SPOON.bowl.box.x) * px;
  const brothY = (SPOON.broth.y - SPOON.bowl.box.y) * px;

  const moveX = innerWidth / 2 - (rect.left + brothX); // broth → screen center
  const moveY = innerHeight / 2 - (rect.top + brothY);
  const turn = -SPOON.angle; // stand the spoon upright
  const liftScale = (0.55 * innerHeight) / (SPOON.length * px); // spoon ≈ half the window tall
  const coverScale = scaleToCover(px, turn);

  // Put the copy exactly on top of the real spoon.
  gsap.set(flyer, {
    left: rect.left, top: rect.top, width: rect.width, height: rect.height,
    transformOrigin: `${brothX}px ${brothY}px`,
    x: 0, y: 0, rotation: 0, scale: 1,
    filter: 'drop-shadow(0px 0px 0px rgba(60, 40, 20, 0))',
  });

  // Size is animated as a logarithm, so the zoom feels steady: each moment
  // multiplies the size by the same amount instead of adding to it.
  const zoom = { log: 0 };
  const applyZoom = () => gsap.set(flyer, { scale: Math.exp(zoom.log) });

  return tl
    // Start: show the zoom layer, hide the real spoon (the copy takes over).
    .set(zoomLayer, { autoAlpha: 1 })
    .set(spoon, { opacity: 0 })

    // 1. Lift: move toward the center, stand up, grow, cast a shadow.
    .to(flyer, { x: moveX, y: moveY, rotation: turn, duration: 0.9, ease: 'power2.inOut' }, 'lift')
    .to(zoom, { log: Math.log(liftScale), duration: 0.9, ease: 'power2.inOut', onUpdate: applyZoom }, 'lift')
    .to(flyer, { filter: 'drop-shadow(0px 4px 6px rgba(60, 40, 20, 0.3))', duration: 0.9, ease: 'power2.inOut' }, 'lift')

    // 2. Dive in: keep growing, faster and faster, until broth covers the window.
    .to(zoom, { log: Math.log(coverScale), duration: 0.7, ease: 'power2.in', onUpdate: applyZoom }, 'fill')
    .to(flyer, { filter: 'drop-shadow(0px 0px 0px rgba(60, 40, 20, 0))', duration: 0.25, ease: 'none' }, 'fill')

    // 3. Fade the spoon's outline away; a flat broth color takes over the screen.
    .to(outline, { opacity: 0, duration: 0.35, ease: 'none' }, 'fill+=0.35')
    .to(brothFill, { opacity: 1, duration: 0.3, ease: 'none' }, 'fill+=0.45')

    // 4. Open the panel and fade it in.
    .call(togglePanel)
    .fromTo(dialog, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
}

// ── Open / close ──
let timeline = null;
let isOpen = false;
let needsRebuild = true; // true when the window size (or motion setting) changed

function open() {
  if (isOpen) return;
  isOpen = true;
  if (needsRebuild && (!timeline || timeline.progress() === 0)) {
    timeline?.revert();
    timeline = build();
    needsRebuild = false;
  }
  timeline.play();
}

function close() {
  if (!isOpen) return;
  isOpen = false;
  // If the window changed size while the panel was open, re-aim the
  // timeline so the spoon flies back to where it now is.
  if (needsRebuild && timeline.progress() === 1) {
    timeline.revert();
    timeline = build();
    timeline.progress(1, true); // jump to the end without re-opening the panel
    needsRebuild = false;
  }
  timeline.reverse();
}

// When the reverse finishes: put keyboard focus back on the spoon, and
// tell whoever opened the panel that it's closed.
let onClosed = null;
function finishClose() {
  spoon.focus();
  onClosed?.();
}

// ── The one thing other files use ──
// openAbout(callback) plays the zoom and shows the panel. `callback` runs
// once the panel has closed and the spoon is back in the bowl.
export function openAbout(callback) {
  onClosed = callback;
  open();
}

// ── Wiring ──
closeButton.addEventListener('click', close);

// Esc while the panel is open: run our animation instead of closing instantly.
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  close();
});
// If the browser closes the panel anyway (e.g. Esc pressed twice quickly),
// still play the rest of the closing animation.
dialog.addEventListener('close', () => {
  if (isOpen) close();
});
// Keep Tab / Shift+Tab looping inside the panel instead of escaping to the
// browser's address bar.
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab') return;
  const focusable = [
    ...dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'),
  ].filter((el) => !el.disabled);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

// Esc during the zoom, before the panel has appeared.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen && !dialog.open) close();
});

addEventListener('resize', () => (needsRebuild = true));
reduceMotion.addEventListener('change', () => (needsRebuild = true));
