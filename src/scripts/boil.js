// ── "Boiling line" on the table ────────────────────────────────
// Cartoon lines that are redrawn every frame jitter a little. To get that
// on the table and everything on it, an SVG filter (#boil, in index.astro;
// #boil-soft is a gentler one for the fortune)
// nudges the lines around by a bit of random noise. Swapping the noise's
// seed about 10 times a second, in steps rather than smoothly, makes it
// jitter like a redrawn line. The menu screen and panels aren't filtered (easier to read),
// and neither is anything flying during a zoom (it moves too fast to see).
// With "reduce motion" on, it stays still (the CSS drops the filter too).
const noises = document.querySelectorAll('.filters feTurbulence'); // #boil, and the softer #boil-soft
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const FRAMES = 4; // like drawing the line 4 times and looping them
let frame = 0;
let timer = null;

function start() {
  if (timer || reduceMotion.matches) return;
  timer = setInterval(() => {
    frame = (frame + 1) % FRAMES;
    noises.forEach((noise) => noise.setAttribute('seed', frame + 1));
  }, 100);
}

function stop() {
  clearInterval(timer);
  timer = null;
}

reduceMotion.addEventListener('change', () => (reduceMotion.matches ? stop() : start()));
start();
