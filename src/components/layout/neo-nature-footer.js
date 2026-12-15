/**
 * FitFocus — Neo-Nature animated footer wave background (zero dependencies).
 * Flowing layered organic ribbons along the top and right edge on warm ivory (#faf5e4),
 * with seeded paper grain and intentionally NO star / sparkle elements.
 */

const VB = { w: 1440, h: 460 };
const BG = '#faf5e4';
const NS = 'http://www.w3.org/2000/svg';
let UID = 0;

const r1 = (n) => Math.round(n * 10) / 10;

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

function seeded(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function P(...n) {
  const a = [];
  for (let i = 0; i < n.length; i += 2) a.push([n[i], n[i + 1]]);
  return a;
}

/** Catmull-Rom -> cubic Bezier. */
function smoothPath(p, closed = true) {
  const n = p.length;
  let d = `M${r1(p[0][0])},${r1(p[0][1])}`;
  const cnt = closed ? n : n - 1;
  for (let i = 0; i < cnt; i++) {
    const p0 = closed ? p[(i - 1 + n) % n] : p[Math.max(i - 1, 0)];
    const p1 = p[i];
    const p2 = p[(i + 1) % n];
    const p3 = closed ? p[(i + 2) % n] : p[Math.min(i + 2, n - 1)];
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)},${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)},${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])},${r1(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}

function makeGrain() {
  try {
    const s = 160;
    const cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const ctx = cv.getContext('2d');
    const im = ctx.createImageData(s, s);
    const rng = seeded(19);
    for (let i = 0; i < s * s; i++) {
      const v = Math.floor(rng() * 110);
      im.data[i * 4] = v;
      im.data[i * 4 + 1] = v * 0.9;
      im.data[i * 4 + 2] = v * 0.7;
      im.data[i * 4 + 3] = Math.floor(rng() * 28);
    }
    ctx.putImageData(im, 0, 0);
    return cv.toDataURL('image/png');
  } catch (e) {
    return null;
  }
}

/**
 * Each wave is defined by base control points and a mask of which points are interior
 * (non-edge) so edge-pinned points stay flush against the container boundary while
 * interior curves breathe gently.
 */
const WAVES = [
  // 1. Back dark-moss wave spanning top-left across to right edge
  {
    id: 'mossBack',
    fill: 'g:mossBack',
    ampY: 5.5,
    ampX: 2.5,
    speed: 0.35,
    pts: P(
      -20, 42,
      190, 22,
      430, 52,
      625, 86,
      860, 24,
      1055, 58,
      1275, 118,
      1460, 195,
      1460, 270,
      1310, 165,
      1050, 108,
      820, 102,
      580, 108,
      310, 74,
      115, 76,
      -20, 132
    ),
    pinEdge: true,
  },
  // 2. Olive outer ribbon arcing across center-right and sweeping down the right edge
  {
    id: 'oliveRibbon',
    fill: 'g:olive',
    ampY: 6,
    ampX: 4,
    speed: 0.38,
    pts: P(
      530, 86,
      740, 76,
      940, 32,
      1130, 14,
      1295, 52,
      1400, 165,
      1455, 315,
      1455, 475,
      1400, 475,
      1410, 345,
      1335, 215,
      1225, 118,
      1055, 108,
      835, 134,
      670, 118
    ),
    pinEdge: true,
  },
  // 3. Mid sage fold weaving between moss and olive
  {
    id: 'sageFold',
    fill: 'g:sage',
    ampY: 4.5,
    ampX: 3,
    speed: 0.42,
    pts: P(
      575, 88,
      760, 72,
      945, 72,
      1115, 88,
      1240, 108,
      1090, 114,
      890, 118,
      700, 102
    ),
    pinEdge: false,
  },
  // 4. Cobalt blue flowing ribbon from center-right down the right side
  {
    id: 'blueRibbon',
    fill: 'g:blue',
    ampY: 5,
    ampX: 4.5,
    speed: 0.45,
    pts: P(
      870, 72,
      1035, 42,
      1185, 46,
      1310, 92,
      1385, 190,
      1460, 255,
      1460, 320,
      1350, 240,
      1295, 142,
      1180, 94,
      1020, 78
    ),
    pinEdge: true,
  },
  // 5. Lower-right mustard yellow wave tucked behind the right edge
  {
    id: 'yellowLower',
    fill: 'g:yellow',
    ampY: 5,
    ampX: 4,
    speed: 0.4,
    pts: P(
      1335, 228,
      1395, 275,
      1445, 360,
      1460, 475,
      1408, 475,
      1412, 390,
      1360, 320,
      1325, 265
    ),
    pinEdge: true,
  },
  // 6. Upper-right mustard yellow organic cap
  {
    id: 'yellowTop',
    fill: 'g:yellow',
    ampY: 4.5,
    ampX: 3.5,
    speed: 0.36,
    pts: P(
      1240, 30,
      1305, 14,
      1390, 44,
      1460, 118,
      1460, 180,
      1365, 140,
      1305, 88,
      1248, 54
    ),
    pinEdge: true,
  },
  // 7. Far-right forest green fold
  {
    id: 'greenCap',
    fill: 'g:mossBack',
    ampY: 3.5,
    ampX: 2.5,
    speed: 0.44,
    pts: P(
      1388, 72,
      1428, 66,
      1460, 96,
      1460, 154,
      1412, 122,
      1388, 92
    ),
    pinEdge: true,
  },
];

function makeGradients(defs, id) {
  const lg = (name, x1, y1, x2, y2, stops) => {
    const g = el('linearGradient', { id: `${id}-${name}`, x1, y1, x2, y2 }, defs);
    for (const [offset, color] of stops) {
      el('stop', { offset, 'stop-color': color }, g);
    }
  };
  lg('mossBack', '0%', '0%', '100%', '100%', [
    ['0%', '#56754B'],
    ['55%', '#69885D'],
    ['100%', '#4D6B43'],
  ]);
  lg('olive', '0%', '0%', '100%', '100%', [
    ['0%', '#9EB064'],
    ['55%', '#8B9D4F'],
    ['100%', '#788B3E'],
  ]);
  lg('sage', '0%', '0%', '100%', '0%', [
    ['0%', '#7E9865'],
    ['100%', '#6B8553'],
  ]);
  lg('blue', '0%', '0%', '100%', '100%', [
    ['0%', '#567CC0'],
    ['60%', '#466AB0'],
    ['100%', '#385898'],
  ]);
  lg('yellow', '0%', '0%', '100%', '100%', [
    ['0%', '#ECC14D'],
    ['100%', '#DCA933'],
  ]);
}

export function mountNeoNatureFooterBackground(container, options = {}) {
  const uid = `nnf${++UID}`;
  if (!container.style.backgroundColor) container.style.backgroundColor = BG;

  const svg = el('svg', {
    viewBox: `0 0 ${VB.w} ${VB.h}`,
    preserveAspectRatio: 'xMaxYMin slice',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';

  const defs = el('defs', {}, svg);
  makeGradients(defs, uid);

  const layer = el('g', {}, svg);
  const rng = seeded(20260409);

  const items = WAVES.map((w) => {
    const path = el('path', { fill: `url(#${uid}-${w.fill.slice(2)})` }, layer);
    const phases = w.pts.map((pt) => {
      const isEdge =
        w.pinEdge && (pt[0] < 0 || pt[0] > VB.w || pt[1] > VB.h);
      return {
        pinned: isEdge,
        p1: rng() * 6.283,
        p2: rng() * 6.283,
        s1: 0.8 + rng() * 0.4,
      };
    });
    return { def: w, path, phases };
  });

  const grainUrl = makeGrain();
  if (grainUrl) {
    const pat = el(
      'pattern',
      { id: `${uid}-grain`, width: 160, height: 160, patternUnits: 'userSpaceOnUse' },
      defs
    );
    el('image', { href: grainUrl, width: 160, height: 160 }, pat);
    const rect = el(
      'rect',
      { x: -2000, y: -2000, width: 6000, height: 6000, fill: `url(#${uid}-grain)`, opacity: 0.45 },
      svg
    );
    rect.style.mixBlendMode = 'multiply';
  }

  container.appendChild(svg);

  function frame() {
    const w = container.clientWidth || 1;
    if (w < 640) {
      // Mobile-first: keep the full top wave crest visible across the narrow width without crowding stacked columns
      svg.setAttribute('viewBox', '0 0 1440 460');
      svg.setAttribute('preserveAspectRatio', 'xMaxYMin meet');
    } else if (w < 1024) {
      svg.setAttribute('viewBox', '120 0 1320 460');
      svg.setAttribute('preserveAspectRatio', 'xMaxYMin slice');
    } else {
      svg.setAttribute('viewBox', `0 0 ${VB.w} ${VB.h}`);
      svg.setAttribute('preserveAspectRatio', 'xMaxYMin slice');
    }
  }

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(frame) : null;
  ro && ro.observe(container);
  frame();

  const mq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  let reduced = options.reducedMotion != null ? options.reducedMotion : mq.matches;
  let raf = 0;
  let t0 = 0;
  let visible = true;
  let destroyed = false;

  function draw(t) {
    const ms = reduced ? 0 : container.clientWidth < 640 ? 0.65 : 1;
    for (const item of items) {
      const { def, path, phases } = item;
      const pts = def.pts.map((b, idx) => {
        const ph = phases[idx];
        if (!ms || ph.pinned) return [b[0], b[1]];
        const dx = def.ampX * ms * Math.sin(t * def.speed * ph.s1 + ph.p1);
        const dy = def.ampY * ms * Math.sin(t * def.speed * 0.9 * ph.s1 + ph.p2);
        return [b[0] + dx, b[1] + dy];
      });
      path.setAttribute('d', smoothPath(pts, true));
    }
  }

  function loop(now) {
    if (destroyed) return;
    if (!t0) t0 = now;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }

  function start() {
    if (!raf && !reduced && visible && !destroyed) {
      raf = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function apply() {
    if (reduced) {
      stop();
      draw(0);
    } else {
      start();
    }
  }

  const onMq = (e) => {
    if (options.reducedMotion == null) {
      reduced = e.matches;
      apply();
    }
  };
  mq.addEventListener
    ? mq.addEventListener('change', onMq)
    : mq.addListener && mq.addListener(onMq);

  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
          visible ? start() : stop();
        })
      : null;
  io && io.observe(container);

  draw(0);
  apply();

  return {
    svg,
    destroy() {
      destroyed = true;
      stop();
      ro && ro.disconnect();
      io && io.disconnect();
      mq.removeEventListener
        ? mq.removeEventListener('change', onMq)
        : mq.removeListener && mq.removeListener(onMq);
      svg.remove();
    },
  };
}

export default mountNeoNatureFooterBackground;
