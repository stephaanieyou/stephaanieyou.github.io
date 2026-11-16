// ── Shared: zoom into something on the table, then show a panel ──
// About Me (the spoon) and Projects (the milk tea) work the same way:
//   1. a copy of the clicked thing (the "flyer") animates in a full-screen
//      layer, until a flat color covers the screen
//   2. that color changes to the page's own color (red or green)
//   3. the panel (<dialog>) fades in on top of it
//   4. closing (X or Esc) plays it all backwards and returns focus
// Opened by its address or a link at the top instead (pages.js), a page is
// just there, with no animation, and closes the same way.
// This file does everything that's the same for both. Each dish's own file
// only supplies its flyer and its animation (the `animate` function).
import { gsap } from 'gsap';
import { trapTab } from './focus-trap.js';
import { showing } from './address.js';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stage = document.getElementById('stage'); // the table and everything on it

let busy = false; // only one panel can be open (or opening) at a time

// How much an oval centered on screen has to grow to cover the whole window.
// rx/ry: the oval's radii on screen right now. angle: its tilt in degrees.
// Checks each window corner against the oval and takes the biggest answer.
export function coverScale(rx, ry, angle) {
  const tilt = (angle * Math.PI) / 180;
  let scale = 0;
  for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x = (sx * innerWidth) / 2;
    const y = (sy * innerHeight) / 2;
    const along = x * Math.cos(tilt) + y * Math.sin(tilt); // corner, in the oval's own directions
    const across = -x * Math.sin(tilt) + y * Math.cos(tilt);
    scale = Math.max(scale, Math.hypot(along / rx, across / ry));
  }
  return scale * 1.2; // a little extra: hand-drawn ovals aren't perfect
}

// Set up one panel. Options:
//   page:    its name in the address bar ('about' → /about)
//   trigger: the button on the table that opens it (focus returns here)
//   dialog:  the <dialog> panel
//   color:   the full-screen color the zoom ends on (the dish's color)
//   theme:   the color it then changes to, behind the panel (optional:
//            leave it out to keep the zoom's color)
//   flyer:   the element that does the animating
//   hide:    what the flyer replaces on the table while it animates
//            (default: the whole trigger)
//   animate(timeline, fill): adds the motion to the timeline. It must end
//            with `fill` (the full-screen color) fully visible.
//   onShow(dialog, { instant }): optional; runs the moment the panel
//            appears, for the panel's own entrance (About me uses it)
// Returns open(onClosed, focusAfter, { instant, record }): plays it;
// onClosed runs after it has fully closed, and focus goes to focusAfter
// (default: the trigger). instant: no animation, it's just open (and it
// closes the same way). record: false to leave the address bar alone.
// open() returns false if another panel is already open.
// open.close({ instant, record }) closes it from code (pages.js uses it).
// Anything inside the panel with .panel-close or [data-panel-close] closes it.
export function zoomPanel({ page, trigger, dialog, color, theme, flyer, hide = trigger, animate, onShow }) {
  // A full-screen layer for the flyer, with the flat color on top of it.
  const layer = document.createElement('div');
  layer.className = 'zoom-layer';
  layer.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('div');
  fill.className = 'zoom-fill';
  layer.append(flyer, fill);
  dialog.before(layer);

  // Show the panel when playing forward; close it when playing backward.
  // (GSAP runs this both ways as the playhead passes it.)
  function togglePanel() {
    if (timeline.reversed()) {
      if (dialog.open) dialog.close();
    } else if (!dialog.open) {
      dialog.showModal(); // moves focus inside and makes the page behind un-clickable
      onShow?.(dialog, { instant: false });
    }
  }

  // ── Build the timeline ──
  // Positions depend on the window size, so this is rebuilt after a resize.
  // A CSS color (even var(--green)) as the browser sees it, so GSAP can
  // blend between two of them.
  function resolve(cssColor) {
    fill.style.backgroundColor = cssColor;
    return getComputedStyle(fill).backgroundColor;
  }

  function build() {
    const dishColor = resolve(color);
    const pageColor = theme ? resolve(theme) : dishColor;
    const tl = gsap.timeline({ paused: true, onReverseComplete: finishClose });
    tl.set(layer, { autoAlpha: 1 });

    if (reduceMotion.matches) {
      // No motion: just fade the page color and the panel in together.
      return tl
        .set(fill, { backgroundColor: pageColor })
        .call(togglePanel)
        .to(fill, { opacity: 1, duration: 0.3, ease: 'none' })
        .fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, '<');
    }

    tl.set(hide, { opacity: 0 }) // the flyer takes over from the real thing
      .set(fill, { backgroundColor: dishColor });
    animate(tl, fill);
    // The dish's color turns into the page's color...
    if (theme) tl.to(fill, { backgroundColor: pageColor, duration: 0.5, ease: 'power1.inOut' });
    return tl
      // ...and the panel fades in as it finishes.
      .call(togglePanel, null, '-=0.15')
      .fromTo(dialog, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '-=0.15');
  }

  // ── Open / close ──
  let timeline = null;
  let isOpen = false;
  let needsRebuild = true; // true when the window size (or motion setting) changed
  let onClosed = null;
  let returnFocus = trigger;
  let openedInstantly = false; // then it closes instantly too
  let recordClose = true; // put the table back in the address bar on close

  function open(callback, focusAfter = trigger, { instant = false, record = true } = {}) {
    if (busy || isOpen) return false;
    busy = true;
    isOpen = true;
    onClosed = callback;
    returnFocus = focusAfter;
    openedInstantly = instant;
    stage.inert = true; // nothing on the table reacts while this is going
    if (needsRebuild && (!timeline || timeline.progress() === 0)) {
      timeline?.revert();
      timeline = build();
      needsRebuild = false;
    }
    showing(page, { record });
    if (instant) {
      // Straight to the end: the page's color, and the panel on it.
      timeline.pause().progress(1, true);
      dialog.showModal();
      onShow?.(dialog, { instant: true });
    } else {
      timeline.play(0);
    }
    return true;
  }

  function close({ instant = openedInstantly, record = true } = {}) {
    if (!isOpen) return;
    isOpen = false;
    recordClose = record;
    if (instant) {
      // Straight back to the table: undo everything the timeline did (it's
      // built again next time).
      if (dialog.open) dialog.close();
      timeline.revert();
      timeline = null;
      needsRebuild = true;
      finishClose();
      return;
    }
    // If the window changed size while the panel was open, re-aim the
    // timeline so everything flies back to where it now is.
    if (needsRebuild && timeline.progress() === 1) {
      timeline.revert();
      timeline = build();
      timeline.progress(1, true); // jump to the end without re-opening the panel
      needsRebuild = false;
    }
    timeline.reverse();
  }

  // When the reverse finishes: the table works again, focus goes back to
  // the thing that was clicked, and whoever opened the panel is told.
  function finishClose() {
    busy = false;
    stage.inert = false;
    showing('table', { record: recordClose });
    returnFocus.focus();
    onClosed?.();
  }

  // ── Wiring ──
  for (const button of dialog.querySelectorAll('.panel-close, [data-panel-close]')) {
    button.addEventListener('click', () => close());
  }

  // Esc while the panel is open: run the animation instead of closing instantly.
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  // If the browser closes the panel anyway (e.g. Esc pressed twice quickly),
  // still play the rest of the closing animation.
  dialog.addEventListener('close', () => {
    if (isOpen) close();
  });
  // Keep Tab / Shift+Tab looping inside the panel.
  trapTab(dialog);
  // Esc, any time it's open (or opening). The browser's own Esc for
  // dialogs (the 'cancel' above) doesn't always come through (some
  // browsers skip it, or only on a second press), so listen for the key
  // too. Whichever comes first closes it; the other then does nothing.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !isOpen) return;
    event.preventDefault();
    close();
  });

  addEventListener('resize', () => (needsRebuild = true));
  reduceMotion.addEventListener('change', () => (needsRebuild = true));

  open.close = close;
  return open;
}
