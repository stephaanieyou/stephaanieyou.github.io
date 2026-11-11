// ── The mochi tray and the chopsticks ──────────────────────────
// Measured from the art in art/mochi-svg/ and art/chopsticks-svg/ (in
// stage px: 1440×900, which is the 2880×1800 art at half size). Used by the page (to place and crop it)
// and by mochi.js (to move things around).
export const MOCHI = {
  // The tray (it doesn't move), with a little room around it.
  plate: { x: 745, y: 116, w: 278, h: 153 },

  // Where a dropped mochi can land: the inside of the tray. A mochi lands
  // if the middle of its bottom ends up in here.
  landing: { x: 764, y: 134, w: 239, h: 118 },

  // How far a held mochi is above the table: dropping it falls this far.
  fall: 30,

  // Each mochi: its file name, what it's called (for screen readers), and a
  // box around its drawing (it's cropped to this box and moves as one).
  pieces: [
    { name: 'mochi-korean', label: 'Korean mochi', box: { x: 784, y: 142, w: 77.5, h: 89 } },
    { name: 'mochi-mango', label: 'mango mochi', box: { x: 859, y: 161.5, w: 66, h: 82.5 } },
    { name: 'mochi-daifuku', label: 'strawberry daifuku', box: { x: 920, y: 150.5, w: 67.5, h: 76 } },
  ],

  // The chopsticks (art/chopsticks-svg/), drawn diagonally with the tips at
  // the bottom-left. They're the cursor while you hold them: the tips sit on
  // the pointer and the sticks trail up and to the right. The pinch tilts
  // around the tips too. (The art's (1860, 1525) at half size.)
  chopsticks: {
    tip: { x: 930, y: 762.5 },
  },
};
