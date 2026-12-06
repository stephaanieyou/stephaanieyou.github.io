// ── The fortune cookie (contact) ───────────────────────────────
// Measured from the art in art/fortune-cookie-svg/, in stage px (the
// 1440×900 table, which is the 2880×1800 art at half size), as drawn.
// It's shown smaller, next to the check (the clipboard), below the soup:
// see `size` and `spot`. Used by the page (to crop and place each layer) and by
// contact.js (to move things around).
//
// Everything below is as drawn (full size), except where it says "on the
// table": those are where things end up, in stage px.
export const COOKIE = {
  // How big it's shown (the whole plate and cookie), and where the middle
  // of the plate goes on the table: right of the check, under the soup.
  size: 0.42,
  spot: { x: 590, y: 764 },
  plateMid: { x: 635.5, y: 504.7 },
  // How much thicker its ink lines are drawn, so they're as bold as the
  // other dishes' at this small size (in the art's 5760-wide units).
  line: 10,

  // Each layer: a box around its drawing, with a little room (it's cropped
  // to this box).
  plate: { box: { x: 352, y: 403, w: 567, h: 203 } },
  left: { box: { x: 443, y: 290, w: 209, h: 265 } },
  right: { box: { x: 597, y: 290, w: 260, h: 276 } },
  slip: {
    box: { x: 422, y: 361, w: 193, h: 70 },
    // The slip is drawn off to the left. It lives between the wings,
    // tucked behind both while the cookie's closed: moved this far (half
    // of (+218, +69) in the 2880×1800 art) and tilted this much (degrees).
    shift: { x: 109, y: 34.5 },
    tilt: -3,
    // The drawn slip itself (no room around it): the text sits on this.
    paper: { x: 428.4, y: 366.9, w: 180.9, h: 58.2 },
  },
  crumbs: {
    box: { x: 469, y: 251, w: 117, h: 104 },
    // Moved from where they're drawn to just above the crack.
    shift: { x: 106, y: 186 },
  },

  // Where the wings meet at the bottom: the wiggle and the squeeze turn
  // around this.
  crease: { x: 640, y: 530 },
  // What each wing turns around as it cracks open: the left one's bottom
  // right, the right one's bottom left (both near the crease).
  hinge: { left: { x: 632, y: 540 }, right: { x: 646, y: 545 } },
  // The middle of the plate's bottom edge: the cookie squishes onto this.
  base: { x: 635, y: 600 },

  // Cracking: each wing slides this far out (and up a touch, so its outer
  // tip doesn't dip off the plate), tilting this much (degrees).
  crack: { x: 50, y: -12, rotation: 17 },
  // The fortune (on the table): where the slip's middle rises to (the
  // middle of the table, a touch high to leave room for the hint under it),
  // and how big it gets compared to as drawn.
  reveal: { x: 720, y: 430, scale: 3 },
  // The crumbs (on the table): how high they pop up, then how far they
  // fall from there.
  pop: { up: 24, fall: 40 },
};

// Where the cookie's layers are placed: everything is laid out as drawn,
// then moved and shrunk by this (CSS transform, from the top left).
export const placed = {
  x: COOKIE.spot.x - COOKIE.plateMid.x * COOKIE.size,
  y: COOKIE.spot.y - COOKIE.plateMid.y * COOKIE.size,
};

// Where something drawn at `box` is shown after moving it by `shift`.
export const shifted = (box, shift) => ({ ...box, x: box.x + shift.x, y: box.y + shift.y });

// Where the fortune's text goes on the table: the drawn slip at its
// revealed size, with its middle at reveal.x / reveal.y.
export const fortuneBox = () => {
  const { paper } = COOKIE.slip;
  const { x, y, scale } = COOKIE.reveal;
  const w = paper.w * scale;
  const h = paper.h * scale;
  return { x: x - w / 2, y: y - h / 2, w, h };
};
