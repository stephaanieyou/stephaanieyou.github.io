// ── The fortune cookie (contact) ───────────────────────────────
// Measured from the art in art/fortune-cookie-svg/ (in stage px: 1440×900,
// which is the 2880×1800 art at half size). Used by the page (to place and
// crop it) and by contact.js (to move things around).
export const COOKIE = {
  // Each layer: a box around its drawing, with a little room (it's cropped
  // to this box).
  left: { box: { x: 444, y: 291, w: 206, h: 263 } },
  right: { box: { x: 598, y: 291, w: 258, h: 274 } },
  slip: {
    box: { x: 423, y: 362, w: 191, h: 68 },
    // The slip is drawn off to the left; it lives between the halves,
    // tucked in the fold (behind both) while the cookie's closed.
    // (+218, +69) in the 2880×1800 art.
    shift: { x: 109, y: 34.5 },
  },
  crumbs: {
    box: { x: 470, y: 252, w: 115, h: 101 },
    // Moved from where they're drawn to the top of the crack, where they
    // burst out.
    shift: { x: 100, y: 27 },
  },

  // What each half turns around as it cracks open: the bottom of the crease.
  hinge: { left: { x: 625, y: 520 }, right: { x: 640, y: 520 } },
  // The bottom middle of the cookie, as drawn.
  bottom: { x: 650, y: 560 },

  // The middle of the cookie, as drawn: it drops (shrinks) toward this.
  mid: { x: 650, y: 428 },
  // How much thicker its ink lines are drawn (in the art's 5760-wide
  // units: 12 adds about 1px at its size on the table).
  line: 12,

  // Where it sits on the table: smaller than drawn (size), with its bottom
  // middle at `place` (left of the pineapple bun, above the tea egg),
  // tilted counterclockwise (degrees).
  size: 0.36,
  place: { x: 136, y: 326 },
  tilt: -30,
  // Getting there: it's dropped onto the table. (Seen from above, so it
  // starts bigger, as if it's up near you, and shrinks as it falls.)
  // No shadow.
  // How big it starts and how long the fall takes (seconds).
  drop: { scale: 1.7, fall: 0.5 },
  // Cracking: each half pulls this far out (as drawn, so it shrinks with
  // `size`), tilting this much. Kept small enough that, cracked open, it
  // doesn't touch the bun plate, the egg, or the table's edge.
  crack: { x: 42, rotation: 14 },
  // The crumbs: how high they burst up before falling (stage px).
  crumbsUp: 30,
};

// Where a drawn point / box ends up, with the cookie at COOKIE.size and
// sitting at COOKIE.place.
export const shownPoint = (p) => ({
  x: COOKIE.place.x + (p.x - COOKIE.bottom.x) * COOKIE.size,
  y: COOKIE.place.y + (p.y - COOKIE.bottom.y) * COOKIE.size,
});
export const shown = (box) => ({ ...shownPoint(box), w: box.w * COOKIE.size, h: box.h * COOKIE.size });
// The same, for a layer that's also shifted from where it's drawn.
export const shifted = (box, shift) => shown({ ...box, x: box.x + shift.x, y: box.y + shift.y });
