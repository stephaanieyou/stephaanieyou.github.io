// ── Moving the spoon between the table and the soup ────────────
// Two drawings of the same spoon move together, perfectly lined up, and
// only one is visible at a time:
//   • #spoon-table: empty, used on the table and in the air
//   • #spoon-bowl:  broth in the scoop, used while it's over the bowl
import { gsap } from 'gsap';
import { SPOON } from './spoon-geometry.js';
import bowlArt from '../../art/wonton-soup/bowl.svg?url';
import brothArt from '../../art/wonton-soup/broth.svg?url';

const tableSpoon = document.getElementById('spoon-table');
const bowlSpoon = document.getElementById('spoon-bowl');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const DURATION = 1.2; // seconds, each way

// A "pose" says where the spoon is, measured from its resting spot on
// the table: x/y offset (px), rot (degrees), s (scale), and lift
// (0 = touching something, 1 = highest point).
const TABLE = { x: 0, y: 0, rot: 0 };
const BOWL = {
  x: SPOON.bowl.mid.x - SPOON.table.mid.x,
  y: SPOON.bowl.mid.y - SPOON.table.mid.y,
  rot: SPOON.angle,
};

// Which way the scoop points while in the bowl, for the scooping push.
const a = ((SPOON.angle - 90) * Math.PI) / 180;
const PUSH = 18;
const SCOOPED = { x: BOWL.x + PUSH * Math.cos(a), y: BOWL.y + PUSH * Math.sin(a) };

// The curve between bowl and table: a control point pushed off to one
// side of the straight line, so the spoon swings up and over the rim.
const ARC = 170;
const dx = BOWL.x - TABLE.x;
const dy = BOWL.y - TABLE.y;
const len = Math.hypot(dx, dy);
const CURVE = { x: dx / 2 + (dy / len) * ARC, y: dy / 2 - (dx / len) * ARC };

// ── Little math helpers ──
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (from, to, t) => from + (to - from) * t;
const curve = (p0, p1, t) => ({ // quadratic Bézier through CURVE
  x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * CURVE.x + t * t * p1.x,
  y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * CURVE.y + t * t * p1.y,
});
// Lifting the spoon toward the viewer makes it bigger.
const liftScale = (lift) => 1 + 0.14 * lift;

// ── Taking the spoon out: scoop, lift, swing over, set down ──
const SCOOP = 0.2; // first 20% of the time is the scooping push
function takeOut(t) {
  if (t < SCOOP) {
    const k = t / SCOOP;
    return {
      x: lerp(BOWL.x, SCOOPED.x, ease(k)),
      y: lerp(BOWL.y, SCOOPED.y, ease(k)),
      rot: BOWL.rot + 6 * Math.sin(Math.PI * k), // little twist of the wrist
      s: 1 - 0.05 * Math.sin(Math.PI * k), // dips into the soup
      lift: 0,
    };
  }
  const e = ease((t - SCOOP) / (1 - SCOOP));
  const lift = Math.sin(Math.PI * e);
  return { ...curve(SCOOPED, TABLE, e), rot: lerp(BOWL.rot, TABLE.rot, e), s: liftScale(lift), lift };
}

// ── Putting it in: lift, swing over, sink into the soup ──
const TRAVEL = 0.78; // after 78% of the time, the spoon goes into the soup
function putIn(t) {
  if (t < TRAVEL) {
    const e = ease(t / TRAVEL);
    const lift = Math.sin(Math.PI * e);
    return { ...curve(TABLE, SCOOPED, e), rot: lerp(TABLE.rot, BOWL.rot, e), s: liftScale(lift), lift };
  }
  const k = (t - TRAVEL) / (1 - TRAVEL);
  return {
    x: lerp(SCOOPED.x, BOWL.x, ease(k)),
    y: lerp(SCOOPED.y, BOWL.y, ease(k)),
    rot: BOWL.rot - 4 * Math.sin(Math.PI * k),
    s: 1 - 0.05 * Math.sin(Math.PI * k), // sinks in, then settles
    lift: 0,
  };
}

// ── Is a point over the bowl? ──
// Draw the bowl + broth art into an invisible canvas once, then check
// whether a given point lands on a painted pixel.
const overPlate = (async () => {
  const canvas = document.createElement('canvas');
  canvas.width = 1440;
  canvas.height = 900;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  for (const src of [bowlArt, brothArt]) {
    const img = new Image();
    img.src = src;
    await img.decode();
    g.drawImage(img, 0, 0, 1440, 900);
  }
  const alpha = g.getImageData(0, 0, 1440, 900).data;
  return ({ x, y }) => {
    x = Math.round(x);
    y = Math.round(y);
    return x >= 0 && y >= 0 && x < 1440 && y < 900 && alpha[(y * 1440 + x) * 4 + 3] > 40;
  };
})().catch(() => () => false); // if it fails, just swap right after the scoop

// Where the middle of the scoop is for a given pose, in scene px.
function scoopPoint(p) {
  const r = (p.rot * Math.PI) / 180;
  const ox = SPOON.scoop.x * p.s;
  const oy = SPOON.scoop.y * p.s;
  return {
    x: SPOON.table.mid.x + p.x + ox * Math.cos(r) - oy * Math.sin(r),
    y: SPOON.table.mid.y + p.y + ox * Math.sin(r) + oy * Math.cos(r),
  };
}

// Place one drawing at a pose. Each drawing moves relative to its own
// resting spot, so the two always line up exactly.
function place(el, p, home) {
  const h = p.lift;
  gsap.set(el, {
    x: p.x - home.x,
    y: p.y - home.y,
    rotation: p.rot - home.rot,
    scale: p.s,
    filter: `drop-shadow(${5 * h}px ${12 * h}px ${2 + 8 * h}px rgba(60, 40, 20, ${0.3 * h}))`,
  });
}

// ── The one thing other files use ──
// moveSpoon('in') puts the spoon in the soup; moveSpoon('out') puts it on
// the table. Returns a promise that finishes when the spoon has landed.
export async function moveSpoon(direction) {
  const toBowl = direction === 'in';
  const path = toBowl ? putIn : takeOut;
  const from = toBowl ? tableSpoon : bowlSpoon;
  const to = toBowl ? bowlSpoon : tableSpoon;

  // When to switch drawings (0–1 through the move):
  //   going in  → as it dips into the soup
  //   going out → as soon as the scoop has left the bowl
  let swapAt = TRAVEL;
  if (!toBowl) {
    const isOverPlate = await overPlate;
    swapAt = 1;
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      if (t >= SCOOP && !isOverPlate(scoopPoint(takeOut(t)))) {
        swapAt = t;
        break;
      }
    }
  }

  // GSAP animates `progress.t` from 0 to 1; every frame we work out the
  // pose for that moment and place both drawings there.
  const progress = { t: 0 };
  await gsap.to(progress, {
    t: 1,
    duration: reduceMotion.matches ? 0 : DURATION,
    ease: 'none',
    onUpdate() {
      const p = path(progress.t);
      place(bowlSpoon, p, BOWL);
      place(tableSpoon, p, TABLE);
      const swapped = progress.t >= swapAt;
      gsap.set(from, { autoAlpha: swapped ? 0 : 1 });
      gsap.set(to, { autoAlpha: swapped ? 1 : 0 });
    },
  });

  // Landed: make sure the right drawing shows, and clear the motion styles.
  gsap.set(from, { autoAlpha: 0 });
  gsap.set(to, { autoAlpha: 1 });
  gsap.set([tableSpoon, bowlSpoon], { clearProps: 'transform,filter' });
}
