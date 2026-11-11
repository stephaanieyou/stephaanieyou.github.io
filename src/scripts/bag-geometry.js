// ── The thank-you bag (contact) ────────────────────────────────
// Measured from the art in art/bag-svg/ (in stage px: 1440×900, which is
// the 2880×1800 art at half size). Used by the page (to place and crop it)
// and by contact.js (to move things around).
export const BAG = {
  // Each layer: a box around its drawing, with a little room (it's cropped
  // to this box). Back to front: the card, the bag, the knot.
  card: {
    box: { x: 716, y: 106, w: 346, h: 424 },
    // The card itself (its light face): drawn tilted 27° clockwise. Its
    // middle is what it turns and grows around.
    face: { mid: { x: 888, y: 316 }, w: 191, h: 386, tilt: 27 },
    // Pulled out: where the face's middle goes (to the right of the bag),
    // how big it gets (so it's readable), and how much it's tilted then.
    open: { mid: { x: 1097.5, y: 450 }, scale: 1.6, tilt: 2 },
  },
  body: { box: { x: 578, y: 246, w: 378, h: 509 } },
  knot: { box: { x: 616, y: 50, w: 312, h: 240 } },

  // The bottom middle of the bag: it squishes around this when it lands.
  bottom: { x: 767, y: 749 },
  // The base of the knot (bottom middle): it pops on from here.
  knotBase: { x: 772, y: 284 },
  // How far above its spot the bag starts when it drops in.
  drop: 300,

  // How big the bag (with its card and knot) is shown, compared to how it's
  // drawn. It shrinks toward its bottom middle, so it sits in the same spot.
  // (The pulled-out card stays its full `open` size, so it's readable.)
  size: 0.88,
  // And how far it's moved from where it's drawn: lined up with the wonton
  // bowl and the buttons under it (the bowl's middle is x 729.5).
  offset: { x: -37.5, y: 0 },
};

// Where a drawn point / box ends up with the bag shown at BAG.size and
// moved by BAG.offset.
export const shownPoint = (p) => ({
  x: BAG.bottom.x + BAG.offset.x + (p.x - BAG.bottom.x) * BAG.size,
  y: BAG.bottom.y + BAG.offset.y + (p.y - BAG.bottom.y) * BAG.size,
});
export const shown = (box) => ({ ...shownPoint(box), w: box.w * BAG.size, h: box.h * BAG.size });
