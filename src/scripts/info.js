// ── The "i" in the top right → Info ────────────────────────────
// Click it (or Enter): it presses in, then the green circle grows until it
// fills the screen, and the Info panel fades in. Closing plays it backwards
// and shrinks back into the button. zoom-panel.js does the panel part
// (closing, Esc, focus, reduced motion); this file is only the circle.
import { gsap } from 'gsap';
import { zoomPanel } from './zoom-panel.js';

const button = document.getElementById('info-open');

// A copy of the button does the growing, in the full-screen zoom layer
// (the real one sits inside the scaled table).
const flyer = document.createElement('div');
flyer.className = 'flyer info-flyer';
flyer.textContent = 'i';

function animate(tl, fill) {
  const rect = button.getBoundingClientRect();
  const middle = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  // Big enough that the circle covers the farthest corner of the window.
  const reach = Math.hypot(Math.max(middle.x, innerWidth - middle.x), Math.max(middle.y, innerHeight - middle.y));
  const cover = (2 * reach) / rect.width + 1;

  gsap.set(flyer, {
    left: rect.left, top: rect.top, width: rect.width, height: rect.height,
    fontSize: rect.height * 0.55, transformOrigin: '50% 50%', scale: 1,
  });
  tl.to(flyer, { scale: 0.88, duration: 0.12, ease: 'power2.out' }) // press
    .to(flyer, { scale: cover, duration: 0.65, ease: 'power3.in' }) // grow over the screen
    .to(fill, { opacity: 1, duration: 0.12, ease: 'none' }, '-=0.12');
}

const openInfo = zoomPanel({
  trigger: button,
  dialog: document.getElementById('info'),
  color: 'var(--green)',
  flyer,
  animate,
});

button.addEventListener('click', () => openInfo());
