// ── Where the pineapple bun is ─────────────────────────────────
// Measured from the art in art/pineapple-bun-svg/ (in stage px: 1440×900,
// which is the 2880×1800 art at half size). Used by the page (to place and
// crop it) and by bun.js (to animate it).
export const BUN = {
  // A box around the plate. Every layer is cropped to it.
  box: { x: 240, y: 176, w: 304, h: 194 },

  // How far it's shown from where it's drawn (stage px): moved up so the
  // plate doesn't touch the soup spoon resting below it.
  nudge: { x: 0, y: -20 },

  // The bun itself (bun-whole and bun-bite are drawn in the same spot).
  bun: { x: 336.5, y: 205.5, w: 116.5, h: 118.5 },

  // Where the bite is taken out (the crumbs fly from here).
  bite: { x: 432, y: 245 },

  // Crumb colors: the bun's golden top and its soft inside.
  crumbColors: ['#DFA149', '#F4DAA2'],
};
