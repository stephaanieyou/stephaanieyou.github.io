// ── About me: the page's own entrance ─────────────────────────
// Runs the moment the About panel appears (zoom-panel.js calls it, while
// the panel itself is fading in). In under 0.8s:
//   1. the polaroid drops in from slightly above, its tilt settling
//   2. the words fade up, one after another
//   3. the two cards rise in
// With "reduce motion", or opened by its address or a link (no animation),
// there's none of this. Either way, focus goes to the big heading, so
// screen readers start there.
import { gsap } from 'gsap';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let entrance = null;

export function enterAbout(dialog, { instant = false } = {}) {
  const polaroid = dialog.querySelector('[data-enter="drop"]');
  const words = dialog.querySelectorAll('[data-enter="text"]');
  const cards = dialog.querySelectorAll('[data-enter="card"]');

  dialog.scrollTop = 0; // (only matters on short windows, where it scrolls)
  dialog.querySelector('#about-title').focus({ preventScroll: true });

  entrance?.kill();
  if (reduceMotion.matches || instant) {
    gsap.set([polaroid, ...words, ...cards], { clearProps: 'opacity,transform' });
    return;
  }
  entrance = gsap
    .timeline({ defaults: { ease: 'power2.out' } })
    // (The polaroid's −4° resting tilt is CSS `rotate`; this rotation is
    // added on top, so it settles to 0 here.)
    .fromTo(
      polaroid,
      { opacity: 0, y: -36, rotation: 5 },
      { opacity: 1, y: 0, rotation: 0, duration: 0.55, ease: 'back.out(1.7)', clearProps: 'transform' },
      0,
    )
    .fromTo(words, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.06 }, 0.08)
    .fromTo(cards, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.38, stagger: 0.08 }, 0.24);
}
