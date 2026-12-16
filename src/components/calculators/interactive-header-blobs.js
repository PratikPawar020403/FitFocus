/**
 * Shared interactive SVG header-blob mounter for FitFocus pages (Dashboard, Calculator pages).
 * Reuses Spring, Morph, smoothPath, makeGrain, and shared rAF ticker from neo-nature-physics.js.
 * Mobile-first: shows up to maxMobile shapes (< 768px) and full cluster on tablet/desktop.
 */

import {
  INTERACTIVE_UI_SELECTOR,
  IdleLife,
  Morph,
  Spring,
  el,
  makeGrain,
  r1,
  seeded,
  smoothPath,
  subscribeFrame,
} from '../landing/neo-nature-physics.js';

let UID = 0;

export function mountInteractiveHeaderBlobs(container, config) {
  const {
    viewBox = { w: 460, h: 320 },
    seed = 20261215,
    gradients = [],
    shapes = [],
    timeOffset = 5,
    reducedMotion,
    interactive = true,
  } = config;

  const uid = `ihb${++UID}`;
  const rng = seeded(seed);

  const svg = el('svg', {
    viewBox: `0 0 ${viewBox.w} ${viewBox.h}`,
    preserveAspectRatio: 'xMaxYMin slice',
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

  const defs = el('defs', {}, svg);
  for (const grad of gradients) {
    const g = el(
      'radialGradient',
      { id: `${uid}-${grad.id}`, cx: grad.cx ?? 0.4, cy: grad.cy ?? 0.35, r: grad.r ?? 0.85 },
      defs
    );
    el('stop', { offset: 0, 'stop-color': grad.c1 }, g);
    el('stop', { offset: 1, 'stop-color': grad.c2 }, g);
  }

  const grainUrl = makeGrain(23, 26);
  if (grainUrl) {
    const pat = el(
      'pattern',
      { id: `${uid}-grain`, width: 160, height: 160, patternUnits: 'userSpaceOnUse' },
      defs
    );
    el('image', { href: grainUrl, width: 160, height: 160 }, pat);
  }

  const layer = el('g', {}, svg);
  const fillOf = (f) => (f.startsWith('g:') ? `url(#${uid}-${f.slice(2)})` : f);

  const items = shapes.map((def) => {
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
        { fill: def.inner.fill, opacity: def.inner.opacity ?? 0.4 },
        pg
      );
      if (grainUrl) {
        const gRect = el(
          'rect',
          { x: -120, y: -120, width: viewBox.w + 240, height: viewBox.h + 240, fill: `url(#${uid}-grain)`, opacity: 0.35 },
          pg
        );
        gRect.style.mixBlendMode = 'multiply';
        gRect.style.pointerEvents = 'none';
      }
      inner = { morph: new Morph(def.inner.pts, rng), path: innerPath, clipD };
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
      idle: new IdleLife(rng, Math.min(100, morph.mean * 0.68)),
      grab: [0, 0],
      grabActive: false,
    };
  });

  container.appendChild(svg);

  let isCompact = false;
  function frame() {
    isCompact = window.innerWidth < 768;
    items.forEach((it) => {
      const hide = isCompact && it.def.mobileHidden;
      it.g.style.display = hide ? 'none' : '';
    });
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(frame) : null;
  ro && ro.observe(container);
  frame();

  const mq = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };
  const hoverMq = window.matchMedia
    ? window.matchMedia('(hover: hover)')
    : { matches: true };

  let reduced = reducedMotion != null ? reducedMotion : mq.matches;
  let visible = true;
  let destroyed = false;
  let unsubRaf = null;

  function draw(t, dt) {
    const ms = reduced ? 0 : isCompact ? 0.65 : 1;
    const svgScale = (container.clientWidth || viewBox.w) / viewBox.w;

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
        ? { gx: s.grab[0], gy: s.grab[1], dx: totalDx, dy: totalDy, sig: Math.max(40, s.morph.mean * 0.48) }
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
        (1 + b * Math.sin(t * def.speed * 0.9 + s.ph) + b * 0.45 * Math.sin(t * def.speed * 0.4 + s.ph2)) *
        (1 + 0.08 * pr);
      const sy =
        (1 + b * Math.sin(t * def.speed * 0.8 + s.ph2 + 1.5) + b * 0.45 * Math.sin(t * def.speed * 0.5 + s.ph)) *
        (1 - 0.1 * pr);
      const a = def.rot * ms * Math.sin(t * def.speed * 0.5 + s.ph2);
      const dx = def.drift[0] * ms * Math.sin(t * def.speed * 0.6 + s.ph) + idle.dx;
      const dy = def.drift[1] * ms * Math.sin(t * def.speed * 0.5 + s.ph2 + 0.8) + idle.dy;

      s.g.setAttribute(
        'transform',
        `translate(${r1(s.c[0] + dx + totalDx * 0.18)},${r1(
          s.c[1] + dy + totalDy * 0.18
        )}) rotate(${r1(a * 10) / 10}) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(${r1(-s.c[0])},${r1(-s.c[1])})`
      );
    }
  }

  function start() {
    if (!unsubRaf && !reduced && visible && !destroyed) {
      unsubRaf = subscribeFrame((t, dt) => {
        if (!destroyed && visible && !reduced) draw(t + timeOffset, dt);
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
    if (reducedMotion == null) {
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

  const canInteract = () => interactive !== false && !reduced && visible && !destroyed;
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
      max: Math.min(100, h.s.morph.mean * 0.68),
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
        h.s.hoverX.target = (dx / dlen) * 10;
        h.s.hoverY.target = (dy / dlen) * 10;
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
          if (!destroyed) tapShape.press.target = 0;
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

export default mountInteractiveHeaderBlobs;
