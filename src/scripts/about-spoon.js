// ── Spoon → About Me ───────────────────────────────────────────
// openAbout() lifts the spoon in the soup toward you and zooms into the
// broth until the broth fills the screen, then shows the About Me panel.
// Opening, closing, Esc, and focus are handled by zoom-panel.js; this file
// is the spoon's part of the animation, plus the panel's "say hi" button.
// The panel's own entrance is in about-panel.js.
import { gsap } from 'gsap';
import { SPOON } from './spoon-geometry.js';
import { zoomPanel, coverScale } from './zoom-panel.js';
import { enterAbout } from './about-panel.js';
import { showContact } from './contact.js';

const spoon = document.getElementById('spoon-bowl'); // the spoon button in the soup

// ── The flying copy ──
// The real spoon sits inside the scaled table, which crops anything outside
// it. So a copy of the spoon does the flying, in a layer that covers the
// whole window.
const flyer = document.createElement('div');
flyer.className = 'flyer';
flyer.append(spoon.querySelector('svg').cloneNode(true));

// "The outline" = every shape in the copy except the broth (#ECDBB1).
const outline = [...flyer.querySelectorAll('path')].filter(
  (path) => path.getAttribute('fill')?.toUpperCase() !== '#ECDBB1',
);

// Adds the spoon's motion to the timeline. Runs again after a resize,
// since positions depend on the window size.
function animate(tl, fill) {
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
  const cover = coverScale(SPOON.broth.rx * px, SPOON.broth.ry * px, SPOON.broth.angle + turn);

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

  tl
    // 1. Lift: move toward the center and stand up, casting a shadow.
    .to(flyer, { x: moveX, y: moveY, rotation: turn, duration: 0.9, ease: 'power2.inOut' }, 'lift')
    .to(flyer, { filter: 'drop-shadow(0px 4px 6px rgba(60, 40, 20, 0.3))', duration: 0.5, ease: 'power1.out' }, 'lift')
    .to(flyer, { filter: 'drop-shadow(0px 0px 0px rgba(60, 40, 20, 0))', duration: 0.4, ease: 'none' }, 'lift+=0.7')

    // 2. Meanwhile, grow in one go: never slowing down, faster and faster,
    //    until the broth covers the window.
    .to(zoom, { log: Math.log(cover), duration: 1.4, ease: 'power2.in', onUpdate: applyZoom }, 'lift')

    // 3. Fade the spoon's outline away; a flat broth color takes over the screen.
    .to(outline, { opacity: 0, duration: 0.35, ease: 'none' }, 'lift+=1.05')
    .to(fill, { opacity: 1, duration: 0.3, ease: 'none' }, 'lift+=1.15');
}

// openAbout(onClosed): plays the zoom and shows the panel. Returns false
// if another panel is already open.
export const openAbout = zoomPanel({
  trigger: spoon,
  dialog: document.getElementById('about'),
  color: 'var(--broth)', // zooms into the broth...
  theme: 'var(--green)', // ...which turns green
  flyer,
  animate,
  onShow: enterAbout, // the polaroid, words, and cards come in
});

// "sound like your team? say hi →": close About, then the fortune cookie
// comes out and cracks open (the same as the "contact" shortcut).
document.getElementById('about-say-hi').addEventListener('click', () => openAbout.close(showContact));
