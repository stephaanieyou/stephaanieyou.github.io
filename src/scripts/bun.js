// ── Pineapple bun (just for fun) ───────────────────────────────
// Doesn't open a page. Click it (or Enter/Space):
//   whole bun:   LIFT off the plate → BITE (a chomp, crumbs fly, and it
//                swaps to the bitten drawing) → SET DOWN with a bounce
//   bitten bun:  LIFT → SET DOWN → a fresh whole bun pops in
//                ("another one, please")
// With "reduce motion" on, it just swaps the drawings with a quick fade.
import { gsap } from 'gsap';
import { BUN } from './bun-geometry.js';

const button = document.getElementById('bun');
const body = button.querySelector('.bun-body'); // the bun (both drawings)
const whole = button.querySelector('[data-layer="bun-whole"]');
const bitten = button.querySelector('[data-layer="bun-bite"]');
const shadow = button.querySelector('.bun-shadow');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const { box, bun, bite } = BUN;

// The bun lifts, tilts, and wiggles around the middle of its bottom.
const bottom = { x: bun.x + bun.w / 2 - box.x, y: bun.y + bun.h - box.y };
gsap.set(body, { transformOrigin: `${bottom.x}px ${bottom.y}px` });
button.style.setProperty('--bun-bottom', `${bottom.x}px ${bottom.y}px`); // for the hover wiggle

// The shadow: a soft oval on the plate, under the bun.
const SHADOW = { w: 84, h: 16 };
Object.assign(shadow.style, {
  left: `${bottom.x - SHADOW.w / 2}px`,
  top: `${bottom.y - SHADOW.h / 2 - 4}px`,
  width: `${SHADOW.w}px`,
  height: `${SHADOW.h}px`,
});

const LIFT = { y: -30, scale: 1.1, rotation: -4 }; // how the bun is held up

let isBitten = false;
let busy = false;

// Where the bite is while the bun is held up (box px): the same point,
// moved by the lift's scale, tilt, and rise around the bun's bottom.
function biteWhileLifted() {
  const dx = (bite.x - box.x - bottom.x) * LIFT.scale;
  const dy = (bite.y - box.y - bottom.y) * LIFT.scale;
  const a = (LIFT.rotation * Math.PI) / 180;
  return {
    x: bottom.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: bottom.y + LIFT.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
}

// 3–4 tiny crumbs pop out of the bite, fall onto the plate, and fade.
function crumbs() {
  const from = biteWhileLifted();
  const count = 3 + Math.round(Math.random());
  for (let i = 0; i < count; i++) {
    const crumb = document.createElement('span');
    crumb.className = 'bun-crumb';
    const size = gsap.utils.random(3, 6);
    Object.assign(crumb.style, {
      left: `${from.x}px`,
      top: `${from.y}px`,
      width: `${size}px`,
      height: `${size}px`,
      background: BUN.crumbColors[i % BUN.crumbColors.length],
      boxShadow: '0 0 0 1px rgb(43 38 34 / 0.6)', // a thin dark edge, like the drawings
    });
    button.append(crumb);
    const out = gsap.utils.random(6, 26); // how far right it flies
    gsap.timeline({ onComplete: () => crumb.remove() })
      .set(crumb, { opacity: 1 })
      .to(crumb, { x: out * 0.5, y: gsap.utils.random(-14, -6), duration: 0.15, ease: 'power1.out' })
      .to(crumb, { x: out, y: gsap.utils.random(40, 60), duration: 0.45, ease: 'power2.in' })
      .to(crumb, { opacity: 0, duration: 0.2, ease: 'none' }, '-=0.2');
  }
}

function eat() {
  if (busy) return;
  busy = true;
  button.classList.add('eating'); // no hover wiggle while this plays
  const done = () => {
    isBitten = !isBitten;
    busy = false;
    button.classList.remove('eating');
  };

  // Reduce motion: just swap the drawings with a quick fade.
  if (reduceMotion.matches) {
    const [from, to] = isBitten ? [bitten, whole] : [whole, bitten];
    gsap.timeline({ onComplete: done })
      .to(from, { autoAlpha: 0, duration: 0.15, ease: 'none' })
      .to(to, { autoAlpha: 1, duration: 0.15, ease: 'none' }, '<');
    return;
  }

  const tl = gsap.timeline({ onComplete: done });

  // 1. LIFT: up off the plate, a little bigger and tilted, and a soft
  //    shadow appears on the plate underneath.
  tl.to(body, { ...LIFT, duration: 0.35, ease: 'power2.out' }, 'lift')
    .fromTo(shadow, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' }, 'lift');

  if (!isBitten) {
    // 2. BITE: a quick chomp (wider and shorter, then back). At the squish,
    //    the bite appears and crumbs fly.
    tl.to(body, { scaleX: LIFT.scale * 1.05, scaleY: LIFT.scale * 0.95, duration: 0.1, ease: 'power1.in' }, 'bite')
      .set(whole, { autoAlpha: 0 })
      .set(bitten, { autoAlpha: 1 })
      .call(crumbs)
      .to(body, { scaleX: LIFT.scale, scaleY: LIFT.scale, duration: 0.1, ease: 'power1.out' });
  }

  // 3. SET DOWN: back onto the plate with a small bounce; the shadow
  //    shrinks away.
  tl.to(body, { y: 0, duration: 0.35, ease: 'bounce.out' }, 'down')
    .to(body, { scale: 1, rotation: 0, duration: 0.3, ease: 'power2.out' }, 'down')
    .to(shadow, { opacity: 0, scale: 0.6, duration: 0.3, ease: 'power1.in' }, 'down');

  if (isBitten) {
    // Another one, please: the bitten bun is gone and a fresh one pops in.
    tl.set(bitten, { autoAlpha: 0 })
      .fromTo(whole, { autoAlpha: 0, scale: 0.8 }, {
        autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2.5)',
        transformOrigin: `${bottom.x}px ${bottom.y}px`,
      });
  }
}

button.addEventListener('click', eat);
