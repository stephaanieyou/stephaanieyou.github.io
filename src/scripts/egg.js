// ── Tea egg (the easter egg) ───────────────────────────────────
// Peel it one piece of shell at a time. Each click:
//   • a tiny shake, like the shell is cracking
//   • one piece hops off and falls beside the plate, spinning, and fades
//     out on the table, showing the egg underneath
// Click a piece to knock that one off. Clicking anywhere else on the egg
// (or Enter/Space) takes the next one: the top cap, then the left piece,
// then the right. When the last piece is off, the peeled egg does a small
// happy bounce.
// Once it's peeled, clicking does nothing for now (later: it'll open the
// easter egg screen). Nothing is saved, so refreshing the page brings the
// shell back.
// With "reduce motion" on, each piece just fades out.
import { gsap } from 'gsap';
import { EGG } from './egg-geometry.js';

const button = document.getElementById('egg');
const body = button.querySelector('.egg-body'); // the egg and its shell
const shell = (name) => button.querySelector(`[data-layer="${name}"]`);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const { box, egg } = EGG;

// The egg shakes, bounces, and wobbles around the middle of its bottom.
const bottom = `${egg.x + egg.w / 2 - box.x}px ${egg.y + egg.h - box.y}px`;
gsap.set(body, { transformOrigin: bottom });
button.style.setProperty('--egg-bottom', bottom); // for the hover wobble

// Each piece of shell spins around its own middle.
for (const [name, mid] of Object.entries(EGG.shells)) {
  gsap.set(shell(name), { transformOrigin: `${mid.x - box.x}px ${mid.y - box.y}px` });
}

// The pieces, in the order Enter takes them off, and how each one falls
// (stage px, degrees): a little hop, then down to the table beside the
// plate, spinning.
const FALLS = [
  { name: 'shell-3', hop: { x: 6, y: -26 }, land: { x: 95, y: 75 }, spin: 160 }, // top cap → right
  { name: 'shell-1', hop: { x: -8, y: -10 }, land: { x: -85, y: 55 }, spin: -130 }, // left piece → left
  { name: 'shell-2', hop: { x: 8, y: -12 }, land: { x: 85, y: 50 }, spin: 140 }, // right piece → right
];

let left = FALLS.map((fall) => fall.name); // pieces still on the egg

function crack(event) {
  if (left.length === 0) return; // peeled. Later: open the easter egg screen.

  // The piece that was clicked, or (Enter, or a click on the egg or
  // plate) the next one in order.
  const clicked = event.target.closest?.('[data-layer]')?.dataset.layer;
  const name = left.includes(clicked) ? clicked : left[0];
  left = left.filter((n) => n !== name);
  const fall = FALLS.find((f) => f.name === name);
  const piece = shell(name);
  const last = left.length === 0;
  if (last) button.setAttribute('aria-label', 'Tea egg — peeled');

  // Reduce motion: the piece just fades out.
  if (reduceMotion.matches) {
    gsap.to(piece, { autoAlpha: 0, duration: 0.25, ease: 'none' });
    return;
  }

  button.classList.add('peeling'); // no hover wobble while this plays
  const tl = gsap.timeline({ onComplete: () => button.classList.remove('peeling') });

  // A tiny shake, like the shell cracking.
  tl.to(body, {
    keyframes: { x: [0, -2, 2, -1.5, 1, 0], rotation: [0, -2, 2, -1, 0.5, 0] },
    duration: 0.25,
    ease: 'none',
    overwrite: 'auto',
  });

  // The piece hops off, falls beside the plate spinning, and fades.
  tl.to(piece, { x: fall.hop.x, y: fall.hop.y, rotation: fall.spin * 0.15, duration: 0.18, ease: 'power2.out' }, 'fall')
    .to(piece, { x: fall.land.x, y: fall.land.y, rotation: fall.spin, duration: 0.5, ease: 'power2.in' }, 'fall+=0.18')
    .to(piece, { autoAlpha: 0, duration: 0.3, ease: 'none' }, 'fall+=0.45');

  // The last piece: the peeled egg does a small happy bounce.
  if (last) {
    tl.to(body, { y: -12, scaleX: 0.96, scaleY: 1.05, duration: 0.18, ease: 'power2.out' }, 'fall+=0.4')
      .to(body, { y: 0, scaleX: 1, scaleY: 1, duration: 0.45, ease: 'bounce.out' });
  }
}

// Put the shell back (used when the browser restores this page from its
// back/forward cache instead of reloading it, so it's always fresh).
function reset() {
  left = FALLS.map((fall) => fall.name);
  button.setAttribute('aria-label', 'Tea egg — peel it');
  button.classList.remove('peeling');
  const shells = FALLS.map((fall) => shell(fall.name));
  gsap.killTweensOf([body, ...shells]);
  gsap.set([body, ...shells], { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, autoAlpha: 1 });
}

button.addEventListener('click', crack);
addEventListener('pageshow', (event) => {
  if (event.persisted) reset();
});
