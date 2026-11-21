// ── The check (clipboard) → Resume ─────────────────────────────
// Click the clipboard (or Enter/Space):
//   1. PRESS:  the clip squishes down, like it's being pushed
//   2. POP:    it springs up with a little bounce, casting a soft shadow
//   3. UNCLIP: the bill slides up out from under the clip, tilting a bit
//   4. EXPAND: the bill comes to the middle of the screen and grows until
//              it fills it; its writing fades, leaving a clean cream page
//   5. the Resume panel ("THE BILL" / "resume") fades in on top
// Closing (X or Esc) plays it all backwards: the page shrinks into the
// bill, the bill slides back under the clip, and the clip snaps down.
// zoom-panel.js does the panel part (closing, Esc, focus, reduced motion);
// this file is only the clipboard's motion.
import { gsap } from 'gsap';
import { CLIPBOARD } from './clipboard-geometry.js';
import { zoomPanel } from './zoom-panel.js';

const clipboard = document.getElementById('clipboard'); // the button on the table
const { box, paper, clip } = CLIPBOARD;

// ── The flying copy ──
// Like the cup: a copy of the clipboard does the animating, in a layer over
// the whole window, laid out in stage px and scaled up to screen size.
const flyer = document.createElement('div');
flyer.className = 'flyer';
flyer.innerHTML = clipboard.querySelector('.clipboard-body').innerHTML;
const paperLayer = flyer.querySelector('[data-layer="check-paper"]');
const clipLayer = flyer.querySelector('[data-layer="clip"]');

// The clip's shadow: a blurred dark oval on the bill, just under the clip.
const SHADOW = { w: 46, h: 10 };
const shadow = document.createElement('div');
shadow.className = 'clip-shadow';
Object.assign(shadow.style, {
  left: `${clip.x + clip.w / 2 - box.x - SHADOW.w / 2}px`,
  top: `${clip.y + clip.h - box.y - SHADOW.h / 2}px`,
  width: `${SHADOW.w}px`,
  height: `${SHADOW.h}px`,
});
clipLayer.before(shadow); // above the bill, below the clip

// The bill's "doodles": everything on it except its plain paper color.
const doodles = [...paperLayer.querySelectorAll('path')].filter(
  (path) => path.getAttribute('fill')?.toUpperCase() !== CLIPBOARD.paperColor,
);

// Points inside the copy (stage px, measured from the box's corner).
const clipBase = { x: clip.x + clip.w / 2 - box.x, y: clip.y + clip.h - box.y }; // where it meets the board
const paperMid = { x: paper.x + paper.w / 2 - box.x, y: paper.y + paper.h / 2 - box.y };

// Adds the clipboard's motion to the timeline. Runs again after a resize,
// since positions depend on the window size.
function animate(tl, fill) {
  // Where the clipboard is on screen, and how big a stage px is right now.
  const rect = clipboard.getBoundingClientRect();
  const px = rect.width / box.w;

  // Put the copy exactly on top of the real clipboard, and everything in it
  // back where it starts.
  gsap.set(flyer, {
    left: rect.left, top: rect.top, width: box.w, height: box.h,
    transformOrigin: '0 0', x: 0, y: 0, scale: px,
  });
  gsap.set(clipLayer, { transformOrigin: `${clipBase.x}px ${clipBase.y}px`, y: 0, scaleX: 1, scaleY: 1 });
  gsap.set(paperLayer, { transformOrigin: `${paperMid.x}px ${paperMid.y}px`, x: 0, y: 0, rotation: 0, scale: 1, zIndex: 'auto' });
  gsap.set(shadow, { opacity: 0, scale: 0.6 });
  gsap.set(doodles, { opacity: 1 });

  // Where the bill's middle has to move to reach the middle of the screen
  // (in the copy's own px), and how much it has to grow to cover the
  // window, with extra room for its tilt and torn top edge.
  const toX = (innerWidth / 2 - rect.left) / px - paperMid.x;
  const toY = (innerHeight / 2 - rect.top) / px - paperMid.y;
  const cover = Math.max(innerWidth / (paper.w * px), innerHeight / (paper.h * px)) * 1.35;

  // Size is animated as a logarithm, so the zoom feels steady (like the
  // spoon and the cup).
  const zoom = { log: 0 };
  const applyZoom = () => gsap.set(paperLayer, { scale: Math.exp(zoom.log) });

  tl
    // 1. PRESS: the clip squishes down toward the board.
    .to(clipLayer, { scaleY: 0.9, duration: 0.15, ease: 'power2.in' }, 'press')

    // 2. POP: it springs up and a little bigger, with a bounce, and its
    //    shadow appears underneath.
    .to(clipLayer, { y: -20, scaleX: 1.08, scaleY: 1.08, duration: 0.25, ease: 'back.out(3)' }, 'pop')
    .to(shadow, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' }, 'pop')

    // 3. UNCLIP: the bill slides up out from under the clip, tilting a bit.
    .to(paperLayer, { y: -70, rotation: -5, duration: 0.4, ease: 'power2.inOut' }, 'unclip')

    // 4. EXPAND: lifted toward you (now in front of the clip), the bill
    //    comes to the middle and grows until it fills the screen. Its
    //    writing fades, and a flat cream page takes over.
    .set(paperLayer, { zIndex: 2 }, 'expand')
    .to(paperLayer, { x: toX, y: toY, rotation: 0, duration: 0.6, ease: 'power2.inOut' }, 'expand')
    .to(zoom, { log: Math.log(cover), duration: 0.6, ease: 'power2.in', onUpdate: applyZoom }, 'expand')
    .to(doodles, { opacity: 0, duration: 0.3, ease: 'none' }, 'expand+=0.2')
    .to(fill, { opacity: 1, duration: 0.15, ease: 'none' }, 'expand+=0.45');
}

// openResume(onClosed, focusAfter, { instant }): also used by pages.js.
export const openResume = zoomPanel({
  page: 'resume',
  trigger: clipboard,
  dialog: document.getElementById('resume'),
  color: 'var(--cream)', // the bill becomes a clean cream page
  flyer,
  animate,
});

clipboard.addEventListener('click', () => openResume());
