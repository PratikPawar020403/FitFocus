/**
 * FitFocus — Interactive Neo-Nature corner blobs for middle homepage sections.
 * Reuses Spring, Morph, smoothPath, makeGrain, and shared rAF ticker from neo-nature-physics.js.
 * Intentionally NO star / sparkle elements.
 */

import {
  INTERACTIVE_UI_SELECTOR,
  IdleLife,
  Morph,
  P,
  Spring,
  el,
  makeGrain,
  r1,
  seeded,
  smoothPath,
  subscribeFrame,
} from './neo-nature-physics.js';

let UID = 0;

const PRESETS = {
  tools: {
    vb: { w: 1440, h: 620 },
    seed: 20261210,
    shapes: [
      // 1. Top-left: large soft light-green blob, mostly off-screen
      {
        id: 'toolsTopLeft',
        fill: 'g:lightGreen',
        amp: 0.025,
        speed: 0.28,
        breathe: 0.024,
        rot: 0.9,
        drift: [4, 4],
        mobileHidden: false,
        pts: P(
          -90, -45,
          65, -50,
          145, -10,
          165, 58,
          132, 128,
          58, 165,
          -25, 162,
          -95, 110
        ),
        inner: {
          pts: P(-65, -20, 40, -18, 105, 22, 102, 95, 35, 130, -55, 118),
          fill: '#8FB57D',
          opacity: 0.45,
        },
      },
      // 2. Top-right: smaller mustard blob
      {
        id: 'toolsTopRightMustard',
        fill: 'g:mustard',
        amp: 0.028,
        speed: 0.33,
        breathe: 0.026,
        rot: 1.2,
        drift: [4, 3],
        mobileHidden: false,
        pts: P(
          1315, 24,
          1385, -10,
          1485, 0,
          1515, 85,
          1480, 162,
          1395, 182,
          1328, 140,
          1302, 76
        ),
        inner: {
          pts: P(1345, 55, 1410, 28, 1465, 62, 1455, 135, 1385, 152, 1338, 108),
          fill: '#E2AA30',
          opacity: 0.42,
        },
      },
      // 3. Top-right: terracotta dot near the mustard blob (hidden on tablet/mobile)
      {
        id: 'toolsTopRightTerracotta',
        fill: '#C96D4B',
        amp: 0.03,
        speed: 0.39,
        breathe: 0.03,
        rot: 2.0,
        drift: [3, 4],
        mobileHidden: true,
        pts: P(
          1268, 118,
          1288, 104,
          1312, 114,
          1318, 138,
          1302, 158,
          1276, 156,
          1260, 138
        ),
      },
      // 4. Bottom-left: olive blob
      {
        id: 'toolsBottomLeftOlive',
        fill: 'g:olive',
        amp: 0.025,
        speed: 0.26,
        breathe: 0.022,
        rot: 1.0,
        drift: [3, 4],
        mobileHidden: true,
        pts: P(
          -85, 455,
          15, 442,
          102, 472,
          145, 535,
          125, 610,
          45, 650,
          -65, 645
        ),
        inner: {
          pts: P(-55, 488, 28, 482, 92, 520, 92, 588, 22, 618, -55, 608),
          fill: '#6E8C3B',
          opacity: 0.5,
        },
      },
      // 5. Bottom-right: warm terracotta blob peeking in from the right edge
      {
        id: 'toolsBottomRightTerracotta',
        fill: 'g:terracotta',
        amp: 0.028,
        speed: 0.32,
        breathe: 0.025,
        rot: 1.1,
        drift: [4, 3],
        mobileHidden: true,
        pts: P(
          1328, 492,
          1392, 462,
          1485, 472,
          1515, 550,
          1488, 635,
          1402, 650,
          1332, 610,
          1310, 548
        ),
        inner: {
          pts: P(1355, 520, 1418, 492, 1475, 518, 1465, 598, 1398, 616, 1344, 572),
          fill: '#B15435',
          opacity: 0.42,
        },
      },
    ],
  },
  closing: {
    vb: { w: 1440, h: 260 },
    seed: 20261211,
    shapes: [
      // 6. Bottom-right of closing section: cobalt blob peeking in from right edge
      {
        id: 'closingBottomRightCobalt',
        fill: 'g:cobalt',
        amp: 0.026,
        speed: 0.31,
        breathe: 0.025,
        rot: 1.1,
        drift: [4, 3],
        mobileHidden: false,
        pts: P(
          1310, 132,
          1378, 96,
          1475, 106,
          1505, 185,
          1475, 265,
          1385, 278,
          1318, 240,
          1296, 182
        ),
        inner: {
          pts: P(1342, 158, 1405, 128, 1465, 152, 1455, 232, 1388, 250, 1332, 206),
          fill: '#3B5899',
          opacity: 0.42,
        },
      },
    ],
  },
};

function makeGradients(defs, id) {
  const g = (name, c1, c2, cx = 0.4, cy = 0.35) => {
    const e = el('radialGradient', { id: `${id}-${name}`, cx, cy, r: 0.85 }, defs);
    el('stop', { offset: 0, 'stop-color': c1 }, e);
    el('stop', { offset: 1, 'stop-color': c2 }, e);
  };
  g('lightGreen', '#AECB93', '#9DBD84');
  g('mustard', '#F6C84F', '#EBB336');
  g('olive', '#8FAC52', '#7B9944');
  g('cobalt', '#5675BB', '#4967AC');
  g('terracotta', '#D37A58', '#C46543');
}

export function mountNeoNatureCornerBlobs(container, options = {}) {
  const variant = options.variant === 'closing' ? 'closing' : 'tools';
  const preset = PRESETS[variant];
  const uid = `nnc${++UID}`;
  const rng = seeded(preset.seed);

  const svg = el('svg', {
    viewBox: `0 0 ${preset.vb.w} ${preset.vb.h}`,
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  svg.style.cssText =
    'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';

  const defs = el('defs', {}, svg);
  makeGradients(defs, uid);

  const layer = el('g', {}, svg);
  const fillOf = (f) => (f.startsWith('g:') ? `url(#${uid}-${f.slice(2)})` : f);

  const grainUrl = makeGrain(17, 26);
  if (grainUrl) {
    const pat = el(
      'pattern',
      { id: `${uid}-grain`, width: 160, height: 160, patternUnits: 'userSpaceOnUse' },
      defs
    );
    el('image', { href: grainUrl, width: 160, height: 160 }, pat);
  }

  const items = preset.shapes.map((def) => {
    const g = el('g', {}, layer);
    const main = el('path', { fill: fillOf(def.fill) }, g);
    const morph = new Morph(def.pts, rng);
    let inner = null;
    if (def.inner) {
      const cp = el('clipPath', { id: `${uid}-c-${def.id}` }, defs);
      const clipD = el('path', {}, cp);
      const pg = el('g', { 'clip-path': `url(#${uid}-c-${def.id})` }, g);
      const innerPath = el(
        'path',
        { fill: def.inner.fill, opacity: def.inner.opacity },
        pg
      );
      inner = {
        morph: new Morph(def.inner.pts, rng),
        path: innerPath,
        clipD,
      };
    }
    return {
      def,
      g,
      main,
      morph,
      inner,
      c: morph.c,
      ph: rng() * 6.283,
      ph2: rng() * 6.283,
      dX: new Spring(16, 2.2),
      dY: new Spring(16, 2.2),
      hoverX: new Spring(26, 7),
      hoverY: new Spring(26, 7),
      press: new Spring(45, 3.2),
      idle: new IdleLife(rng, Math.min(110, morph.mean * 0.68)),
      grab: [0, 0],
      grabActive: false,
    };
  });

  if (grainUrl) {
    const rect = el(
      'rect',
      {
        x: -200,
        y: -200,
        width: preset.vb.w + 400,
        height: preset.vb.h + 400,
        fill: `url(#${uid}-grain)`,
        opacity: 0.45,
      },
      svg
    );
    rect.style.mixBlendMode = 'multiply';
  }

  container.appendChild(svg);

  /* Responsive framing: fewer & smaller blobs on tablet/mobile (< 1024px) */
  let isCompact = false;
  function frame() {
    const w = container.clientWidth || 1;
    isCompact = w < 1024;
    if (isCompact) {
      svg.setAttribute(
        'preserveAspectRatio',
        variant === 'closing' ? 'xMaxYMax meet' : 'xMidYMin meet'
      );
    } else {
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    }
    items.forEach((it) => {
      const hide = isCompact && it.def.mobileHidden;
      it.g.style.display = hide ? 'none' : '';
      it.g.style.opacity = isCompact ? '0.85' : '1';
    });
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(frame) : null;
  ro && ro.observe(container);
  frame();

  /* Motion & Reduced Motion */
  const mq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  let reduced = options.reducedMotion != null ? options.reducedMotion : mq.matches;
  let visible = true;
  let destroyed = false;
  let unsubRaf = null;

  function draw(t, dt) {
    const ms = reduced ? 0 : isCompact ? 0.65 : 1;
    const svgScale = (container.clientWidth || preset.vb.w) / preset.vb.w;

    for (const s of items) {
      if (s.g.style.display === 'none') continue;
      const def = s.def;
      if (ms) {
        s.dX.step(dt);
        s.dY.step(dt);
        s.hoverX.step(dt);
        s.hoverY.step(dt);
        s.press.step(dt);
      }
      const idle = s.idle.step(dt, {
        isCompact,
        svgScale,
        paused: s.grabActive,
        enabled: Boolean(ms),
      });
      if (!s.grabActive && (Math.abs(idle.tugDx) > 0.2 || Math.abs(idle.tugDy) > 0.2)) {
        s.grab = [
          s.c[0] + Math.cos(s.idle.tugAngle) * s.morph.mean * 0.45,
          s.c[1] + Math.sin(s.idle.tugAngle) * s.morph.mean * 0.45,
        ];
      }
      const totalDx = s.dX.pos + s.hoverX.pos + idle.tugDx;
      const totalDy = s.dY.pos + s.hoverY.pos + idle.tugDy;
      const dragging = ms && (Math.abs(totalDx) > 0.05 || Math.abs(totalDy) > 0.05);
      const dr = dragging
        ? {
            gx: s.grab[0],
            gy: s.grab[1],
            dx: totalDx,
            dy: totalDy,
            sig: Math.max(55, s.morph.mean * 0.5),
          }
        : null;

      const d = smoothPath(s.morph.compute(t, def.amp, def.speed, null, ms, dr));
      s.main.setAttribute('d', d);

      if (s.inner) {
        s.inner.clipD.setAttribute('d', d);
        s.inner.path.setAttribute(
          'd',
          smoothPath(s.inner.morph.compute(t, def.amp * 1.1, def.speed * 1.1, null, ms, dr))
        );
      }

      const b = def.breathe * ms;
      const pr = ms ? s.press.pos : 0;
      const sx =
        (1 +
          b * Math.sin(t * def.speed * 0.9 + s.ph) +
          b * 0.45 * Math.sin(t * def.speed * 0.4 + s.ph2)) *
        (1 + 0.08 * pr);
      const sy =
        (1 +
          b * Math.sin(t * def.speed * 0.8 + s.ph2 + 1.5) +
          b * 0.45 * Math.sin(t * def.speed * 0.5 + s.ph)) *
        (1 - 0.1 * pr);
      const a = def.rot * ms * Math.sin(t * def.speed * 0.5 + s.ph2);
      const dx = def.drift[0] * ms * Math.sin(t * def.speed * 0.6 + s.ph) + idle.dx;
      const dy = def.drift[1] * ms * Math.sin(t * def.speed * 0.5 + s.ph2 + 0.8) + idle.dy;
      const compactScale = isCompact ? 0.78 : 1;

      s.g.setAttribute(
        'transform',
        `translate(${r1(s.c[0] + dx + totalDx * 0.18)},${r1(
          s.c[1] + dy + totalDy * 0.18
        )}) rotate(${r1(a * 10) / 10}) scale(${(sx * compactScale).toFixed(4)},${(
          sy * compactScale
        ).toFixed(4)}) translate(${r1(-s.c[0])},${r1(-s.c[1])})`
      );
    }
  }

  function start() {
    if (!unsubRaf && !reduced && visible && !destroyed) {
      unsubRaf = subscribeFrame((t, dt) => {
        if (!destroyed && visible && !reduced) draw(t + 6, dt);
      });
    }
  }

  function stop() {
    if (unsubRaf) {
      unsubRaf();
      unsubRaf = null;
    }
  }

  function resetAllSprings() {
    items.forEach((s) => {
      s.dX.reset();
      s.dY.reset();
      s.hoverX.reset();
      s.hoverY.reset();
      s.press.reset();
      s.idle.reset();
      s.grabActive = false;
    });
  }

  function applyMotion() {
    if (reduced) {
      stop();
      resetAllSprings();
      draw(0, 0);
    } else {
      start();
    }
  }

  const syncReduced = () => {
    if (options.reducedMotion == null) {
      reduced = mq.matches;
      applyMotion();
    }
  };
  mq.addEventListener
    ? mq.addEventListener('change', syncReduced)
    : mq.addListener && mq.addListener(syncReduced);

  const io =
    typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
          visible ? start() : stop();
        })
      : null;
  io && io.observe(container);

  /* ---------------------------------------------------------- interaction */
  const toLocal = (node, cx, cy) => {
    const m = node.getScreenCTM();
    if (!m) return null;
    const p = svg.createSVGPoint();
    p.x = cx;
    p.y = cy;
    return p.matrixTransform(m.inverse());
  };

  function inContainer(x, y) {
    const r = container.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  function hit(cx, cy) {
    if (!inContainer(cx, cy)) return null;
    for (let i = items.length - 1; i >= 0; i--) {
      const s = items[i];
      if (s.g.style.display === 'none') continue;
      const p = toLocal(s.g, cx, cy);
      if (p && s.main.isPointInFill(p)) return { s, p };
    }
    return null;
  }

  let drag = null;
  let hovered = null;
  let touchHold = null;
  let cursorSet = false;
  let prevCursor = '';
  let prevSelect = '';

  function setCursor(c) {
    const root = document.documentElement;
    if (c) {
      if (!cursorSet) {
        prevCursor = root.style.cursor;
        cursorSet = true;
      }
      root.style.cursor = c;
    } else if (cursorSet) {
      root.style.cursor = prevCursor;
      cursorSet = false;
    }
  }

  const canInteract = () =>
    options.interactive !== false && !reduced && visible && !destroyed;
  const isUI = (t) => Boolean(t && t.closest && t.closest(INTERACTIVE_UI_SELECTOR));

  function clearHover() {
    if (hovered) {
      hovered.hoverX.target = 0;
      hovered.hoverY.target = 0;
      hovered = null;
    }
  }

  function beginDrag(h, pointerId, clientX, clientY) {
    const lp = toLocal(layer, clientX, clientY);
    if (!lp) return;
    clearHover();
    h.s.grabActive = true;
    h.s.grab = [h.p.x, h.p.y];
    drag = {
      s: h.s,
      id: pointerId,
      lx: lp.x,
      ly: lp.y,
      max: Math.min(130, h.s.morph.mean * 0.7),
    };
    h.s.dX.set(65, 14);
    h.s.dY.set(65, 14);
    h.s.press.set(60, 4.5);
    h.s.press.target = 1;
    h.s.press.vel += 5;
    const root = document.documentElement;
    prevSelect = root.style.userSelect;
    root.style.userSelect = 'none';
    setCursor('grabbing');
  }

  function cancelTouchHold() {
    if (touchHold) {
      clearTimeout(touchHold.timer);
      touchHold = null;
    }
  }

  function onDown(ev) {
    if (!canInteract() || drag || ev.button > 0 || isUI(ev.target)) return;
    const h = hit(ev.clientX, ev.clientY);
    if (!h) return;

    if (ev.pointerType === 'touch') {
      // Touch: require ~170ms press-and-hold before dragging so vertical scroll is never hijacked
      cancelTouchHold();
      const startX = ev.clientX;
      const startY = ev.clientY;
      const id = ev.pointerId;
      const timer = setTimeout(() => {
        if (!touchHold || touchHold.id !== id) return;
        touchHold.activated = true;
        beginDrag(h, id, touchHold.x, touchHold.y);
      }, 170);
      touchHold = { id, h, startX, startY, x: startX, y: startY, timer, activated: false };
      return;
    }

    beginDrag(h, ev.pointerId, ev.clientX, ev.clientY);
  }

  function onMove(ev) {
    if (!canInteract()) return;

    if (touchHold && ev.pointerId === touchHold.id && !touchHold.activated) {
      touchHold.x = ev.clientX;
      touchHold.y = ev.clientY;
      if (Math.hypot(ev.clientX - touchHold.startX, ev.clientY - touchHold.startY) > 8) {
        // User is scrolling vertically; cancel hold immediately
        cancelTouchHold();
      }
      return;
    }

    if (drag) {
      if (ev.pointerId !== drag.id) return;
      const lp = toLocal(layer, ev.clientX, ev.clientY);
      if (!lp) return;
      let vx = lp.x - drag.lx;
      let vy = lp.y - drag.ly;
      const len = Math.hypot(vx, vy);
      if (len > 0.001) {
        const k = (drag.max * Math.tanh(len / drag.max)) / len;
        vx *= k;
        vy *= k;
      }
      drag.s.dX.target = vx;
      drag.s.dY.target = vy;
    } else if (ev.pointerType === 'mouse') {
      if (isUI(ev.target)) {
        clearHover();
        setCursor(null);
        return;
      }
      const h = hit(ev.clientX, ev.clientY);
      if (h) {
        if (hovered && hovered !== h.s) {
          hovered.hoverX.target = 0;
          hovered.hoverY.target = 0;
        }
        hovered = h.s;
        h.s.grab = [h.p.x, h.p.y];
        const dx = h.p.x - h.s.c[0];
        const dy = h.p.y - h.s.c[1];
        const dlen = Math.hypot(dx, dy) || 1;
        // Lean slightly toward the cursor
        h.s.hoverX.target = (dx / dlen) * 12;
        h.s.hoverY.target = (dy / dlen) * 12;
        setCursor('grab');
      } else {
        clearHover();
        setCursor(null);
      }
    }
  }

  function onUp(ev) {
    if (touchHold && ev.pointerId === touchHold.id) {
      const wasTap = !touchHold.activated;
      const tapShape = touchHold.h.s;
      cancelTouchHold();
      if (wasTap) {
        // Quick tap on touch: clay squash & soft rebound without blocking scroll
        tapShape.press.set(55, 3.6);
        tapShape.press.target = 1;
        tapShape.press.vel += 6;
        setTimeout(() => {
          if (!destroyed) tapShape.press.target = 0;
        }, 110);
      }
    }

    if (!drag || ev.pointerId !== drag.id) return;
    const s = drag.s;
    s.grabActive = false;
    // Slow, gentle elastic wobble (~500-700ms settle)
    s.dX.set(16, 2.1);
    s.dY.set(16, 2.1);
    s.press.set(38, 3.0);
    s.dX.target = 0;
    s.dY.target = 0;
    s.press.target = 0;
    drag = null;
    document.documentElement.style.userSelect = prevSelect;
    setCursor(null);
  }

  window.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);

  draw(0, 0);
  applyMotion();

  return {
    svg,
    destroy() {
      destroyed = true;
      stop();
      cancelTouchHold();
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      document.documentElement.style.userSelect = prevSelect;
      setCursor(null);
      ro && ro.disconnect();
      io && io.disconnect();
      mq.removeEventListener
        ? mq.removeEventListener('change', syncReduced)
        : mq.removeListener && mq.removeListener(syncReduced);
      svg.remove();
    },
  };
}

export default mountNeoNatureCornerBlobs;
