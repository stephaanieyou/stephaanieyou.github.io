// ── Shared: pick up a drink and take a sip ─────────────────────
// Any drink on the table can open a panel this way:
//   LIFT: the drink rises off whatever it sits on (a saucer, a coaster),
//         which stays on the table
//   SIP:  it comes up to you and tips toward you, until the drink's
//         surface fills the screen, and the panel fades in
// Closing plays it backwards. zoom-panel.js does the panel part (closing,
// Esc, focus, reduced motion); this file is only the drink's motion.
//
// For a new drink: draw it in layers, measure its surface (an oval, like
// cup-geometry.js), and call sipDrink() with its own options.
import { gsap } from 'gsap';
import { zoomPanel } from './zoom-panel.js';

const LIFT = 22; // how high the drink rises off the table (stage px)
const TIP = 1.4; // tipping toward you opens up the surface's oval: 1.4× taller
const TURN = -6; // degrees: the handle side comes up a little as you drink

// Options:
//   page:    its name in the address bar ('projects' → /projects)
//   button:  the drink's button on the table
//   dialog:  the panel it opens
//   color:   the full-screen color the sip ends on (the drink's color)
//   theme:   the color that then changes to, behind the panel
//   box:     the box every layer is cropped to (stage px)
//   surface: the drink's surface, an oval: { x, y, rx, ry, angle } (stage px)
//   surfaceLayer: the layer holding the surface (e.g. 'tea')
//   surfaceColor: the surface's fill color in that layer
//   edgeColor:    the surface's outline color in that layer
//   floating: layers that sit on the surface (a swirl, ice, foam). They
//             dissolve into the drink partway through the sip.
//   stays:  the layer that stays on the table (e.g. 'saucer'), if any
//   onShow(dialog, { instant }): optional; runs the moment the panel
//           appears, for its own entrance (see zoom-panel.js)
// Returns open(), the same as zoomPanel().
export function sipDrink({
  page, button, dialog, color, theme, box, surface,
  surfaceLayer, surfaceColor, edgeColor, floating = [], stays, onShow,
}) {
  const layer = (name) => `[data-layer="${name}"]`;

  // ── The flying copy ──
  // A copy of the drink does the animating, in a layer over the whole
  // window. It's laid out in stage px and scaled up to screen size.
  const flyer = document.createElement('div');
  flyer.className = 'flyer';
  flyer.innerHTML = button.innerHTML;
  if (stays) flyer.querySelector(layer(stays)).remove();
  const onTable = [...button.querySelectorAll(stays ? `.cup-layer:not(${layer(stays)})` : '.cup-layer')];

  // Everything except the surface fades away during the zoom, in two groups:
  //   early: things on the surface, plus specks drawn on it. Fading them
  //          early shows plain drink underneath.
  //   late:  the cup and the surface's outline. These fade only once the
  //          drink covers the screen, so the table never shows through.
  const fill = (path) => path.getAttribute('fill')?.toUpperCase();
  const paths = (names) => names.flatMap((name) => [...flyer.querySelectorAll(`${layer(name)} path`)]);
  const early = [
    ...paths(floating),
    ...paths([surfaceLayer]).filter((path) => ![surfaceColor, edgeColor].includes(fill(path))),
  ];
  const late = [...flyer.querySelectorAll('path')].filter((path) => fill(path) !== surfaceColor && !early.includes(path));

  // How much bigger than on the table the drink must get so its surface
  // covers the window, once it's turned by TURN and stretched by TIP.
  // Each window corner is traced back through the turn and the stretch into
  // the oval's own directions; the farthest one decides.
  const tilt = (surface.angle * Math.PI) / 180;
  function sipCover(px) {
    const turn = (TURN * Math.PI) / 180;
    let scale = 0;
    for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = (sx * innerWidth) / 2;
      const y = (sy * innerHeight) / 2;
      const x1 = x * Math.cos(turn) + y * Math.sin(turn); // undo the turn
      const y1 = (-x * Math.sin(turn) + y * Math.cos(turn)) / TIP; // undo the stretch
      const along = x1 * Math.cos(tilt) + y1 * Math.sin(tilt); // into the oval's directions
      const across = -x1 * Math.sin(tilt) + y1 * Math.cos(tilt);
      scale = Math.max(scale, Math.hypot(along / (surface.rx * px), across / (surface.ry * px)));
    }
    return scale * 1.2; // a little extra: hand-drawn ovals aren't perfect
  }

  // Adds the motion to the timeline. Runs again after a resize, since
  // positions depend on the window size.
  function animate(tl, screenFill) {
    // Where the drink is on screen, and how big a stage px is right now.
    const rect = button.getBoundingClientRect();
    const px = rect.width / box.w;

    // The copy grows around the middle of the surface. Place it so that,
    // at scale `px`, it sits exactly on top of the real drink.
    const ox = surface.x - box.x;
    const oy = surface.y - box.y;
    gsap.set(flyer, {
      left: rect.left + ox * px - ox, top: rect.top + oy * px - oy,
      width: box.w, height: box.h,
      transformOrigin: `${ox}px ${oy}px`,
      x: 0, y: 0, rotation: 0, scale: px,
      filter: 'drop-shadow(0px 0px 0px rgba(60, 40, 20, 0))',
    });

    const moveX = innerWidth / 2 - (rect.left + ox * px); // surface → screen center
    const moveY = innerHeight / 2 - (rect.top + oy * px);
    const cover = sipCover(px);

    // Size is animated as a logarithm, so the zoom feels steady. `tip`
    // stretches it taller on top of that, as the drink tips toward you.
    const zoom = { log: Math.log(px), tip: 1 };
    const applyZoom = () => {
      const size = Math.exp(zoom.log);
      gsap.set(flyer, { scaleX: size, scaleY: size * zoom.tip });
    };

    tl
      // 1. Lift: up off the table, a touch bigger (closer to you), with a
      //    shadow underneath.
      .to(flyer, { y: -LIFT * px, duration: 0.4, ease: 'power2.out' }, 'lift')
      .to(zoom, { log: Math.log(px * 1.06), duration: 0.4, ease: 'power2.out', onUpdate: applyZoom }, 'lift')
      .to(flyer, { filter: 'drop-shadow(4px 14px 8px rgba(60, 40, 20, 0.3))', duration: 0.4, ease: 'power2.out' }, 'lift')

      // 2. Sip: bring it to the middle of the screen while it grows faster
      //    and faster, tipping toward you, until the drink covers the window.
      .to(flyer, { x: moveX, y: moveY, rotation: TURN, duration: 0.9, ease: 'power2.inOut' }, 'sip')
      .to(zoom, { log: Math.log(px * cover), duration: 0.9, ease: 'power2.in', onUpdate: applyZoom }, 'sip')
      .to(zoom, { tip: TIP, duration: 0.9, ease: 'power2.inOut', onUpdate: applyZoom }, 'sip')
      .to(flyer, { filter: 'drop-shadow(0px 0px 0px rgba(60, 40, 20, 0))', duration: 0.3, ease: 'none' }, 'sip')

      //    Partway up, whatever's floating dissolves into the drink.
      .to(early, { opacity: 0, duration: 0.4, ease: 'none' }, 'sip+=0.35')

      // 3. The drink covers the screen: fade the outlines, and its flat
      //    color takes over.
      .to(late, { opacity: 0, duration: 0.2, ease: 'none' }, 'sip+=0.9')
      .to(screenFill, { opacity: 1, duration: 0.2, ease: 'none' }, 'sip+=0.9');
  }

  const open = zoomPanel({ page, trigger: button, dialog, color, theme, flyer, hide: onTable, animate, onShow });
  button.addEventListener('click', () => open());
  return open;
}
