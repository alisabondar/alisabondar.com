/**
 * Keeps the floating background icons off the page's foreground content.
 *
 * Icons are placed in % of the viewport (constants/icons.ts), but the hero's headshot and text have fixed
 * sizes, so no single set of percentages clears them on every screen. After layout, each icon that would touch
 * an element marked `data-icon-clear` is nudged (with a margin offset, so React's left/top and the float
 * animation's transform are untouched) the shortest distance left, right, up or down that clears everything
 * and stays on screen. If no direction works, the icon is hidden for that screen size.
 *
 * Marked elements are measured as they sit with the page scrolled to the top (where the icons are at rest; see
 * the parallax in AnimatedBackground.tsx). Fixed elements (the theme toggle, the side nav) are marked
 * `data-icon-clear="fixed"`.
 */

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}

/** Room for the float animation (up to ~11px) plus breathing space. */
const FLOAT_PAD = 14;
/** The spotlighted icon scales up 35%; leave room for it on every icon, since the spotlight is random. */
const GROW = 0.18;
const OBSTACLE_PAD = 6;
const EDGE = 8;

const hits = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
const shift = (a: Box, dx: number, dy: number): Box => ({ l: a.l + dx, t: a.t + dy, r: a.r + dx, b: a.b + dy });

function obstacleBoxes(): Box[] {
  const boxes: Box[] = [];
  document.querySelectorAll<HTMLElement>('[data-icon-clear]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return; // hidden at this size (e.g. the side nav on small screens)
    const y = el.dataset.iconClear === 'fixed' ? 0 : window.scrollY;
    boxes.push({ l: r.left - OBSTACLE_PAD, t: r.top + y - OBSTACLE_PAD, r: r.right + OBSTACLE_PAD, b: r.bottom + y + OBSTACLE_PAD });
  });
  return boxes;
}

/** Moves `box` in one direction until it clears every obstacle; null if that runs it off screen. */
function slide(box: Box, obstacles: Box[], dir: 'left' | 'right' | 'up' | 'down'): Box | null {
  let b = box;
  for (let i = 0; i < obstacles.length + 1; i++) {
    const o = obstacles.find((x) => hits(b, x));
    if (!o) break;
    if (dir === 'left') b = shift(b, o.l - b.r, 0);
    if (dir === 'right') b = shift(b, o.r - b.l, 0);
    if (dir === 'up') b = shift(b, 0, o.t - b.b);
    if (dir === 'down') b = shift(b, 0, o.b - b.t);
  }
  const onScreen = b.l >= EDGE && b.t >= EDGE && b.r <= window.innerWidth - EDGE && b.b <= window.innerHeight - EDGE;
  return onScreen && !obstacles.some((x) => hits(b, x)) ? b : null;
}

/** Clamps a box onto the screen (an icon placed near an edge can otherwise drift past it). */
function clampToScreen(b: Box): Box {
  const dx = Math.max(EDGE - b.l, Math.min(0, window.innerWidth - EDGE - b.r));
  const dy = Math.max(EDGE - b.t, Math.min(0, window.innerHeight - EDGE - b.b));
  return shift(b, dx, dy);
}

export function clearIcons(icons: HTMLElement[]) {
  icons.forEach((el) => {
    el.style.marginLeft = '';
    el.style.marginTop = '';
    el.style.visibility = '';
  });
  const obstacles = obstacleBoxes();

  for (const el of icons) {
    const size = el.offsetWidth;
    const pad = FLOAT_PAD + size * GROW;
    // offsetLeft/Top are the resting position (the icon layer isn't translated at the top of the page).
    const rest: Box = { l: el.offsetLeft - pad, t: el.offsetTop - pad, r: el.offsetLeft + size + pad, b: el.offsetTop + el.offsetHeight + pad };
    const clamped = clampToScreen(rest);
    const start = clamped.l === rest.l && clamped.t === rest.t ? rest : clamped;

    let placed: Box | null = start;
    if (obstacles.some((o) => hits(start, o))) {
      const options = (['left', 'right', 'up', 'down'] as const)
        .map((dir) => slide(start, obstacles, dir))
        .filter((b): b is Box => b !== null);
      const distance = (b: Box) => Math.hypot(b.l - start.l, b.t - start.t);
      placed = options.sort((a, b) => distance(a) - distance(b))[0] ?? null;
    }

    if (!placed) {
      el.style.visibility = 'hidden';
      continue;
    }
    if (placed === rest) continue;
    el.style.marginLeft = `${placed.l - rest.l}px`;
    el.style.marginTop = `${placed.t - rest.t}px`;
    // Icons nudged later steer around this one too, so they don't pile up in the same clear spot.
    obstacles.push({ l: placed.l + pad, t: placed.t + pad, r: placed.r - pad, b: placed.b - pad });
  }
}
