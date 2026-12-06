// ── About me: the page's own entrance ─────────────────────────
// Runs the moment the About panel appears (zoom-panel.js calls it, while
// the panel itself is fading in). In under 0.8s:
//   1. the polaroid drops in from slightly above, its tilt settling
//   2. the words fade up, one after another
// With "reduce motion", or opened by its address or a link (no animation),
// there's none of this. Either way, focus goes to the big heading, so
// screen readers start there.
//
// Below the first screen, the divider and the three cards ([data-reveal])
// wait, hidden, until you scroll to them, then fade up (the CSS is in
// AboutPanel.astro). "scroll for more ↓" fades once you've scrolled.
import { gsap } from 'gsap';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

let entrance = null;
let watcher = null; // the IntersectionObserver for [data-reveal]

export function enterAbout(dialog, { instant = false } = {}) {
  const polaroid = dialog.querySelector('[data-enter="drop"]');
  const words = dialog.querySelectorAll('[data-enter="text"]');

  dialog.scrollTop = 0;
  dialog.querySelector('#about-title').focus({ preventScroll: true });
  revealOnScroll(dialog);

  entrance?.kill();
  if (reduceMotion.matches || instant) {
    gsap.set([polaroid, ...words], { clearProps: 'opacity,transform' });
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
    .fromTo(words, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.35, stagger: 0.06 }, 0.08);
}

// Hide the [data-reveal] parts again (each time the page opens), and show
// each one once a good bit of it has scrolled into view.
function revealOnScroll(dialog) {
  const parts = dialog.querySelectorAll('[data-reveal]');
  watcher?.disconnect();
  dialog.classList.remove('scrolled');
  parts.forEach((part) => part.classList.remove('revealed'));
  dialog.classList.add('reveal-ready'); // (only now can the CSS hide them)

  watcher = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('revealed');
        watcher.unobserve(entry.target); // once shown, it stays
      }
    },
    // The dialog is what scrolls. A part shows when 15% of it is above
    // the bottom tenth of the window.
    { root: dialog, threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
  );
  parts.forEach((part) => watcher.observe(part));
}

// Wired once, for the page's whole life (they check the page's own state).
const about = document.getElementById('about');
// Scrolled at all: the "scroll for more" nudge fades.
about.addEventListener('scroll', () => about.classList.toggle('scrolled', about.scrollTop > 40), { passive: true });
// Tabbing into a part that's still hidden: show it right away.
about.addEventListener('focusin', (event) => event.target.closest('[data-reveal]')?.classList.add('revealed'));

// ── Two screens: one nudge of the wheel or trackpad moves between them ──
// The CSS snaps the page to the first screen or the second (the cards),
// which handles the keyboard (arrows, Page Down, Space) and the scrollbar.
// A wheel or trackpad, though, would spring back to the top unless you
// scroll more than halfway. So here: any scroll down from the first
// screen glides to the second; any scroll up from the top of the second
// glides back. Only where the CSS snaps (bigger windows).
const snaps = matchMedia('(min-width: 901px) and (min-height: 640px)');
let gliding = false;
let quietUntil = 0; // after a glide, ignore the rest of that flick

// Where the page is scrolled to when the second screen fills the view
// (its top just under the bar).
function secondScreenAt() {
  const second = about.querySelector('.about-second');
  const barHeight = parseFloat(getComputedStyle(about).getPropertyValue('--ab-bar-h')) || 0;
  return second.getBoundingClientRect().top - about.getBoundingClientRect().top + about.scrollTop - barHeight;
}

function glideTo(top) {
  gliding = true;
  about.scrollTo({ top, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  const done = () => {
    if (!gliding) return;
    gliding = false;
    quietUntil = performance.now() + 250;
  };
  about.addEventListener('scrollend', done, { once: true });
  setTimeout(done, 900); // (browsers without 'scrollend')
}

about.addEventListener(
  'wheel',
  (event) => {
    if (!snaps.matches || event.ctrlKey) return; // (ctrl + wheel is zooming)
    const now = performance.now();
    // Mid-glide, or the trackpad still coasting from the flick that
    // started it: hold still. (Keeps holding until it stops coasting.)
    if (gliding || now < quietUntil) {
      if (!gliding) quietUntil = now + 250;
      event.preventDefault();
      return;
    }
    const y = about.scrollTop;
    const second = secondScreenAt();
    if (event.deltaY > 0 && y < second - 2) glideTo(second);
    else if (event.deltaY < 0 && y > 2 && y <= second + 2) glideTo(0);
    else return; // (scrolling within the second screen, if it's taller)
    event.preventDefault();
  },
  { passive: false },
);
