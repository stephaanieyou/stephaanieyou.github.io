// ── What clicking the spoon does ───────────────────────────────
//   Spoon on the table   → click once:          put it in the soup
//   Spoon in the soup    → click once:          open About Me
//                        → double-click fast:   put it back on the table
// Keyboard: Enter/Space works as a click (press twice fast = double-click).
import { moveSpoon } from './spoon-move.js';
import { openAbout } from './about-spoon.js';

const scene = document.getElementById('scene');
const tableSpoon = document.getElementById('spoon-table');
const bowlSpoon = document.getElementById('spoon-bowl');

// How long to wait for a second click before deciding it was a single click.
const DOUBLE_CLICK_MS = 300;

// Where the spoon is: 'table' | 'moving' | 'bowl' | 'about'.
// Saved on #scene as data-spoon="…" so CSS can react to it too.
const state = () => scene.dataset.spoon;
const setState = (value) => (scene.dataset.spoon = value);

// Move the spoon, and if the spoon had keyboard focus, hand focus to the
// drawing it ends up as (the other one is hidden during the move).
async function move(direction) {
  const from = direction === 'in' ? tableSpoon : bowlSpoon;
  const to = direction === 'in' ? bowlSpoon : tableSpoon;
  const hadFocus = document.activeElement === from;
  setState('moving');
  await moveSpoon(direction);
  setState(direction === 'in' ? 'bowl' : 'table');
  if (hadFocus) to.focus();
}

tableSpoon.addEventListener('click', () => {
  if (state() === 'table') move('in');
});

let waiting = null; // timer for "was that a single click?"
bowlSpoon.addEventListener('click', () => {
  if (state() !== 'bowl') return;

  if (waiting) {
    // Second click arrived in time → double-click: put the spoon away.
    clearTimeout(waiting);
    waiting = null;
    move('out');
    return;
  }

  // First click: wait a moment to see if a second one comes.
  waiting = setTimeout(() => {
    waiting = null;
    // (openAbout returns false if the Projects panel got opened meanwhile.)
    if (openAbout(() => setState('bowl'))) setState('about');
  }, DOUBLE_CLICK_MS);
});

// Straight to About me, no animation (pages.js: its address, or the link
// at the top). The spoon stays where it is. Focus comes back to
// `focusAfter` when About closes.
export function jumpToAbout(focusAfter, { record = true } = {}) {
  if (state() === 'moving' || state() === 'about' || waiting) return false;
  const was = state();
  if (!openAbout(() => setState(was), focusAfter, { instant: true, record })) return false;
  setState('about');
  return true;
}
