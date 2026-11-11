// Measurements of the two spoon drawings, in design px (the 1440×900
// scene). Used by the page (to crop the spoons out of their SVGs) and by
// the animations. If you redraw or move a spoon, these need re-measuring.
//
// Both drawings are the same 181px-long spoon, placed differently.
export const SPOON = {
  // Resting on the table (art/wonton-soup/spoon-lifted.svg): upright and empty.
  table: {
    box: { x: 381, y: 344, w: 90, h: 201 }, // crop around the spoon
    mid: { x: 425.6, y: 444.5 }, // middle of the spoon (it turns around this point)
  },

  // In the soup (art/wonton-soup/spoon-in-bowl.svg): tilted, with broth in the scoop.
  bowl: {
    box: { x: 769, y: 533, w: 133, h: 186 },
    mid: { x: 839.3, y: 629.7 },
  },

  // How far the in-soup spoon is turned from upright (negative = counter-clockwise).
  angle: -31.6,

  // Tip of the handle to tip of the scoop.
  length: 181,

  // Middle of the scoop, measured from the spoon's middle when upright.
  scoop: { x: 1, y: -56 },

  // The oval of broth inside the in-soup spoon's scoop: its center, its two
  // radii (long and short), and the tilt of its long side.
  broth: { x: 810.0, y: 580.7, rx: 18.7, ry: 12.9, angle: -77 },
};
