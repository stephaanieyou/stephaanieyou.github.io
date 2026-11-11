// ── Where the milk tea cup is ──────────────────────────────────
// Measured from the art in art/milk-tea/ (in stage px: 1440×900, which is
// the 2880×1800 art at half size). Used by the page (to place and crop the
// cup) and by projects-cup.js (to zoom into the tea).
export const CUP = {
  // A box around the whole cup and saucer. Every cup layer is cropped to it.
  box: { x: 1004, y: 134, w: 304, h: 308 },

  // The tea's surface: an oval, slightly tilted (degrees, clockwise).
  // Fitted to the tea's colored pixels in tea.svg.
  tea: { x: 1162.7, y: 240.3, rx: 62.6, ry: 20.6, angle: 4.3 },

  // The tea color (the fill in tea.svg). It becomes the Projects background.
  color: '#C79E79',

  // The tea's black outline color in tea.svg.
  edge: '#030202',
};
