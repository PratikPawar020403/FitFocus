/**
 * FitFocus — Interactive Neo-Nature footer artwork (D2 Forest-Green theme).
 * Reuses Spring, Morph, P, el, r1, seeded, smoothPath, subscribeFrame, and
 * INTERACTIVE_UI_SELECTOR from ../landing/neo-nature-physics.js (no duplicated physics).
 */

import {
  INTERACTIVE_UI_SELECTOR,
  IdleLife,
  Morph,
  P,
  Spring,
  el,
  r1,
  seeded,
  smoothPath,
  subscribeFrame,
} from '../landing/neo-nature-physics.js';

let UID = 0;

function setupPointerInteraction({
  container,
  svg,
  layer,
  items,
  canInteract,
  hoverMq,
}) {
  const toLocal = (node, cx, cy) => {
    const m = node.getScreenCTM();
    if (!m) return null;
    const p = svg.createSVGPoint();
    p.x = cx;
    p.y = cy;
    return p.matrixTransform(m.inverse());
  };

  const inContainer = (x, y) => {
    const r = container.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  function hit(cx, cy) {
    if (!inContainer(cx, cy)) return null;
    for (let i = items.length - 1; i >= 0; i--) {
      const s = items[i];
      if (s.g.style.display === 'none') continue;
      const p = toLocal(s.g, cx, cy);
      if (p && s.path.isPointInFill(p)) return { s, p };
    }
    return null;
  }

  let drag = null;
  let hovered = null;
  let touchHold = null;
  let cursorSet = false;
  let prevCursor = '';
  let prevSelect = '';
  let alive = true;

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

  const isUI = (t) => Boolean(t && t.closest && t.closest(INTERACTIVE_UI_SELECTOR));

  function clearHover() {
    if (hovered) {
      hovered.hoverX.target = 0;
      hovered.hoverY.target = 0;
      hovered = null;
    }
  }

  function cancelTouchHold() {
    if (touchHold) {
      clearTimeout(touchHold.timer);
      touchHold = null;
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
      max: Math.min(95, h.s.morph.mean * 0.72),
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

  function onDown(ev) {
    if (!canInteract() || drag || ev.button > 0 || isUI(ev.target)) return;
    const h = hit(ev.clientX, ev.clientY);
    if (!h) return;

    if (ev.pointerType === 'touch') {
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
    } else if (ev.pointerType === 'mouse' && hoverMq.matches) {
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
        h.s.hoverX.target = (dx / dlen) * 9;
        h.s.hoverY.target = (dy / dlen) * 9;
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
        tapShape.press.set(55, 3.6);
        tapShape.press.target = 1;
        tapShape.press.vel += 6;
        setTimeout(() => {
          if (alive) tapShape.press.target = 0;
        }, 110);
      }
    }

    if (!drag || ev.pointerId !== drag.id) return;
    const s = drag.s;
    s.grabActive = false;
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

  return () => {
    alive = false;
    cancelTouchHold();
    window.removeEventListener('pointerdown', onDown, true);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp, true);
    window.removeEventListener('pointercancel', onUp, true);
    document.documentElement.style.userSelect = prevSelect;
    setCursor(null);
  };
}

/**
 * 5 organic pebbles placed around the headline and CTA, clear of text and links.
 */
const PEBBLE_DEFS = [
  {
    id: 'pebbleMustardLeft',
    fill: '#F2B83E',
    bobPeriod: 4.2,
    bobAmp: 7,
    amp: 0.025,
    speed: 0.35,
    mobile: false,
    pts: P(140, 126, 174, 108, 206, 128, 204, 166, 172, 184, 138, 164),
  },
  {
    id: 'pebbleTerracottaRight',
    fill: '#C96D4B',
    bobPeriod: 5.1,
    bobAmp: 8,
    amp: 0.024,
    speed: 0.32,
    mobile: false,
    pts: P(1224, 96, 1268, 76, 1308, 102, 1304, 152, 1262, 172, 1220, 144),
  },
  {
    id: 'pebbleTerracottaLowLeft',
    fill: '#C96D4B',
    bobPeriod: 3.4,
    bobAmp: 5.5,
    amp: 0.022,
    speed: 0.38,
    mobile: false,
    pts: P(280, 246, 296, 234, 314, 246, 312, 266, 294, 276, 278, 264),
  },
  {
    id: 'pebbleOliveLowRight',
    fill: '#8FAC52',
    bobPeriod: 4.7,
    bobAmp: 6.5,
    amp: 0.025,
    speed: 0.34,
    mobile: false,
    pts: P(1126, 236, 1152, 222, 1178, 240, 1174, 270, 1146, 282, 1122, 264),
  },
  {
    id: 'pebbleCobaltMidRight',
    fill: '#4967AC',
    bobPeriod: 5.8,
    bobAmp: 6,
    amp: 0.022,
    speed: 0.3,
    mobile: false,
    pts: P(1348, 240, 1370, 228, 1392, 242, 1390, 268, 1368, 280, 1346, 266),
  },
  // Mobile-only (320-767px) compact pebbles placed in outer margins (~10% smaller, clear of headline)
  {
    id: 'mobMustardLeft',
    fill: '#F2B83E',
    bobPeriod: 4.1,
    bobAmp: 4.5,
    amp: 0.024,
    speed: 0.36,
    mobile: true,
    pts: P(4, 30, 16, 22, 28, 31, 27, 45, 15, 52, 3, 43),
  },
  {
    id: 'mobTerracottaRight',
    fill: '#C96D4B',
    bobPeriod: 5.0,
    bobAmp: 5,
    amp: 0.024,
    speed: 0.33,
    mobile: true,
    pts: P(358, 24, 372, 15, 385, 25, 383, 41, 369, 49, 356, 39),
  },
  {
    id: 'mobCobaltLowLeft',
    fill: '#4967AC',
    bobPeriod: 4.6,
    bobAmp: 4.5,
    amp: 0.022,
    speed: 0.34,
    mobile: true,
    pts: P(20, 166, 31, 159, 42, 167, 41, 180, 30, 186, 19, 178),
  },
  {
    id: 'mobOliveLowRight',
    fill: '#8FAC52',
    bobPeriod: 5.4,
    bobAmp: 4.5,
    amp: 0.023,
    speed: 0.31,
    mobile: true,
    pts: P(344, 162, 356, 154, 368, 163, 366, 177, 354, 184, 342, 175),
  },
];

export function mountFooterPebbles(container, options = {}) {
  const uid = `nfp${++UID}`;
  const rng = seeded(20261216);

  const svg = el('svg', {
    viewBox: '0 0 1440 360',
    preserveAspectRatio: 'xMidYMid slice',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  Object.assign(svg.style, {
    width: '100%',
    height: '100%',
    display: 'block',
    overflow: 'visible',
    pointerEvents: 'none',
  });

  const layer = el('g', {}, svg);
  const items = PEBBLE_DEFS.map((def) => {
    const g = el('g', {}, layer);
    const path = el('path', { fill: def.fill }, g);
    const morph = new Morph(def.pts, rng);
    return {
      def,
      g,
      path,
      morph,
      c: morph.c,
      ph: rng() * 6.283,
      dX: new Spring(16, 2.2),
      dY: new Spring(16, 2.2),
      hoverX: new Spring(26, 7),
      hoverY: new Spring(26, 7),
      press: new Spring(45, 3.2),
      idle: new IdleLife(rng, Math.min(80, morph.mean * 0.7)),
      grab: [0, 0],
      grabActive: false,
    };
  });

  container.appendChild(svg);

  let isCompact = false;
  function updateCompact() {
    isCompact = window.innerWidth < 768;
    svg.setAttribute('viewBox', isCompact ? '0 0 390 290' : '0 0 1440 360');
    svg.setAttribute('preserveAspectRatio', isCompact ? 'xMidYMid meet' : 'xMidYMid slice');
    items.forEach((it) => {
      const show = isCompact ? it.def.mobile : !it.def.mobile;
      it.g.style.display = show ? '' : 'none';
    });
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateCompact) : null;
  ro && ro.observe(container);
  updateCompact();

  const mq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  const hoverMq = window.matchMedia
    ? window.matchMedia('(hover: hover)')
    : { matches: true };

  let reduced = options.reducedMotion != null ? options.reducedMotion : mq.matches;
  let visible = true;
  let destroyed = false;
  let unsubRaf = null;

  function draw(t, dt) {
    const ms = reduced ? 0 : isCompact ? 0.65 : 1;
    const svgScale = isCompact
      ? (container.clientWidth || 390) / 390
      : (container.clientWidth || 1440) / 1440;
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
        ? { gx: s.grab[0], gy: s.grab[1], dx: totalDx, dy: totalDy, sig: Math.max(30, s.morph.mean * 0.52) }
        : null;

      s.path.setAttribute('d', smoothPath(s.morph.compute(t, def.amp, def.speed, null, ms, dr)));

      const bob = ms * def.bobAmp * Math.sin((t * Math.PI * 2) / def.bobPeriod + s.ph);
      const pr = ms ? s.press.pos : 0;
      const sx = 1 + 0.09 * pr;
      const sy = 1 - 0.11 * pr;
      s.g.setAttribute(
        'transform',
        `translate(${r1(s.c[0] + idle.dx * 0.65 + totalDx * 0.18)},${r1(s.c[1] + bob + idle.dy * 0.65 + totalDy * 0.18)}) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(${r1(-s.c[0])},${r1(-s.c[1])})`
      );
    }
  }

  function start() {
    if (!unsubRaf && !reduced && visible && !destroyed) {
      unsubRaf = subscribeFrame((t, dt) => {
        if (!destroyed && visible && !reduced) draw(t + 2, dt);
      });
    }
  }

  function stop() {
    if (unsubRaf) {
      unsubRaf();
      unsubRaf = null;
    }
  }

  function applyMotion() {
    reduced = options.reducedMotion != null ? options.reducedMotion : mq.matches;
    if (reduced) {
      stop();
      items.forEach((s) => {
        s.dX.reset();
        s.dY.reset();
        s.hoverX.reset();
        s.hoverY.reset();
        s.press.reset();
      });
      draw(0, 0);
    } else {
      start();
    }
  }

  const onMq = () => applyMotion();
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

  const cleanupPointer = setupPointerInteraction({
    container,
    svg,
    layer,
    items,
    hoverMq,
    canInteract: () => !reduced && visible && !destroyed,
  });

  draw(0, 0);
  applyMotion();

  return {
    svg,
    destroy() {
      destroyed = true;
      stop();
      cleanupPointer();
      ro && ro.disconnect();
      io && io.disconnect();
      mq.removeEventListener
        ? mq.removeEventListener('change', onMq)
        : mq.removeListener && mq.removeListener(onMq);
      svg.remove();
    },
  };
}

/**
 * Cobalt flowing ribbon (#4967ac, opacity 0.85) behind the giant wordmark only.
 * Drifts slowly sideways (~9s alternate) and responds to press/drag via shared physics.
 */
export function mountFooterRibbon(container, options = {}) {
  const rng = seeded(20261217);

  const svg = el('svg', {
    viewBox: '0 0 1440 240',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
    focusable: 'false',
  });
  Object.assign(svg.style, {
    width: '100%',
    height: '100%',
    display: 'block',
    overflow: 'visible',
    pointerEvents: 'none',
  });

  const layer = el('g', {}, svg);
  const ribbonPts = P(
    -120, 74,
    220, 52,
    560, 82,
    920, 48,
    1240, 72,
    1560, 50,
    1560, 178,
    1240, 196,
    920, 170,
    560, 202,
    220, 174,
    -120, 198
  );
  const morph = new Morph(ribbonPts, rng);
  const g = el('g', {}, layer);
  const path = el('path', { fill: '#4967AC', opacity: '0.85' }, g);

  const item = {
    g,
    path,
    morph,
    c: morph.c,
    dX: new Spring(16, 2.2),
    dY: new Spring(16, 2.2),
    hoverX: new Spring(26, 7),
    hoverY: new Spring(26, 7),
    press: new Spring(45, 3.2),
    grab: [0, 0],
  };

  container.appendChild(svg);

  const mq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  const hoverMq = window.matchMedia
    ? window.matchMedia('(hover: hover)')
    : { matches: true };

  let reduced = options.reducedMotion != null ? options.reducedMotion : mq.matches;
  let visible = true;
  let destroyed = false;
  let unsubRaf = null;

  function draw(t, dt) {
    const ms = reduced ? 0 : 1;
    if (ms) {
      item.dX.step(dt);
      item.dY.step(dt);
      item.hoverX.step(dt);
      item.hoverY.step(dt);
      item.press.step(dt);
    }
    const totalDx = item.dX.pos + item.hoverX.pos;
    const totalDy = item.dY.pos + item.hoverY.pos;
    const dragging = ms && (Math.abs(totalDx) > 0.05 || Math.abs(totalDy) > 0.05);
    const dr = dragging
      ? { gx: item.grab[0], gy: item.grab[1], dx: totalDx, dy: totalDy, sig: 120 }
      : null;

    path.setAttribute('d', smoothPath(morph.compute(t, 0.018, 0.28, null, ms, dr)));

    // ~9s gentle sideways drift
    const driftX = ms * 28 * Math.sin((t * Math.PI) / 9);
    const driftY = ms * 5 * Math.sin((t * Math.PI) / 6 + 0.7);
    const pr = ms ? item.press.pos : 0;
    const sy = 1 - 0.06 * pr;
    g.setAttribute(
      'transform',
      `translate(${r1(item.c[0] + driftX + totalDx * 0.14)},${r1(item.c[1] + driftY + totalDy * 0.14)}) scale(1,${sy.toFixed(4)}) translate(${r1(-item.c[0])},${r1(-item.c[1])})`
    );
  }

  function start() {
    if (!unsubRaf && !reduced && visible && !destroyed) {
      unsubRaf = subscribeFrame((t, dt) => {
        if (!destroyed && visible && !reduced) draw(t + 1, dt);
      });
    }
  }

  function stop() {
    if (unsubRaf) {
      unsubRaf();
      unsubRaf = null;
    }
  }

  function applyMotion() {
    reduced = options.reducedMotion != null ? options.reducedMotion : mq.matches;
    if (reduced) {
      stop();
      item.dX.reset();
      item.dY.reset();
      item.hoverX.reset();
      item.hoverY.reset();
      item.press.reset();
      draw(0, 0);
    } else {
      start();
    }
  }

  const onMq = () => applyMotion();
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

  const cleanupPointer = setupPointerInteraction({
    container,
    svg,
    layer,
    items: [item],
    hoverMq,
    canInteract: () => !reduced && visible && !destroyed,
  });

  draw(0, 0);
  applyMotion();

  return {
    svg,
    destroy() {
      destroyed = true;
      stop();
      cleanupPointer();
      io && io.disconnect();
      mq.removeEventListener
        ? mq.removeEventListener('change', onMq)
        : mq.removeListener && mq.removeListener(onMq);
      svg.remove();
    },
  };
}

export function mountNeoNatureFooterBackground(container, options = {}) {
  return mountFooterPebbles(container, options);
}

export default mountNeoNatureFooterBackground;
