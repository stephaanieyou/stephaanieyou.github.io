// ── Where the clipboard (the check) is ─────────────────────────
// Measured from the art in art/clipboard-svg/ (in stage px: 1440×900, which
// is the 2880×1800 art at half size). Used by the page (to place and crop
// it) and by resume-clipboard.js (to animate it).
export const CLIPBOARD = {
  // A box around the whole clipboard, with room for the clip to pop up.
  // Every layer is cropped to it.
  box: { x: 315, y: 514, w: 175, h: 266 },

  // How far it's shown from where it's drawn (stage px): moved left so it
  // doesn't touch the soup spoon resting on the table. Change this to move
  // it; everything else follows.
  nudge: { x: -70, y: 0 },

  // The paper (the bill) held by the clip.
  paper: { x: 346, y: 551.5, w: 120, h: 180 },
  // The paper's fill color in check-paper.svg. Everything else on it (the
  // outline, writing, PAID stamp) is a "doodle" that fades away.
  paperColor: '#FCFCFC',

  // The metal clip at the top.
  clip: { x: 370.5, y: 524, w: 55.5, h: 47 },
};
