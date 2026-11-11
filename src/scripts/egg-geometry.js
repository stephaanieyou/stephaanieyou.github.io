// ── Where the tea egg is ───────────────────────────────────────
// Measured from the art in art/tea-egg-svg/ (in stage px: 1440×900, which
// is the 2880×1800 art at half size). Used by the page (to place and crop
// it) and by egg.js (to animate it).
export const EGG = {
  // A box around the plate (and its star anise). Every layer is cropped to it.
  box: { x: 80, y: 336, w: 260, h: 290 },

  // How far it's shown from where it's drawn (stage px): moved so the plate
  // doesn't touch the clipboard below it. Change this to move it.
  nudge: { x: -30, y: -12 },

  // The peeled egg (it bounces on the middle of its bottom).
  egg: { x: 176, y: 407.5, w: 93.5, h: 123.5 },

  // The middle of each piece of shell (each one spins around its middle).
  shells: {
    'shell-1': { x: 203.75, y: 491 }, // left piece
    'shell-2': { x: 235.5, y: 487.25 }, // right piece
    'shell-3': { x: 222, y: 443 }, // the top cap
  },
};
