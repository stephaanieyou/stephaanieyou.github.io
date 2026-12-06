// ── The playground passport: where everything goes ─────────────
// The art (public/art/passport/) was laid out on the 2880×1800 canvas, so
// these are canvas px. The table is 1440×900 stage px, so everything is
// halved (toStage) before it's used.
//
// The passport sits in the top-left corner of the table; the decor pops
// out around it on hover (passport.js).
const CANVAS = {
  passport: { x: 194, y: 380, w: 273, h: 342 },
  cloud: { x: 260, y: 263, w: 126, h: 126 },
  heart: { x: 383, y: 334, w: 58, h: 56 },
  cloudSmall: { x: 147, y: 549, w: 75, h: 72 },
  trail: { x: 157, y: 610, w: 85, h: 54 },
  plane: { x: 190, y: 651, w: 82, h: 108 },
};

const toStage = ({ x, y, w, h }) => ({ x: x / 2, y: y / 2, w: w / 2, h: h / 2 });
const pieces = Object.fromEntries(Object.entries(CANVAS).map(([name, box]) => [name, toStage(box)]));

// "still cooking up": a handwritten note north-west of the passport (its
// middle here, stage px), with an arrow to the passport, clear of the cloud. Its size is a guess for the trigger's box; the pill itself sizes
// to its words.
const PILL = { dx: -30, dy: -48, w: 100, h: 60 };
const { passport } = pieces;
const pill = {
  x: passport.x + PILL.dx - PILL.w / 2,
  y: passport.y + PILL.dy - PILL.h / 2,
  w: PILL.w,
  h: PILL.h,
};

// The trigger (the button): around everything, plus a margin (24 canvas
// px), so the decor popping out doesn't flicker the hover.
const PAD = 12;
const all = [...Object.values(pieces), pill];
const left = Math.min(...all.map((b) => b.x)) - PAD;
const top = Math.min(...all.map((b) => b.y)) - PAD;
const right = Math.max(...all.map((b) => b.x + b.w)) + PAD;
const bottom = Math.max(...all.map((b) => b.y + b.h)) + PAD;

export const PASSPORT = {
  box: { x: left, y: top, w: right - left, h: bottom - top }, // the button
  pieces, // each piece of art, stage px
  pill, // where the pill goes
};

// A piece's spot inside the button (for CSS left/top/width/height).
export const inBox = (b) => ({ x: b.x - left, y: b.y - top, w: b.w, h: b.h });
