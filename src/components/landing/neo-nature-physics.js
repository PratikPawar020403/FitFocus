/**
 * Shared Neo-Nature SVG geometry, spring physics, seeded PRNG, and paper grain utilities.
 */

export const NS = 'http://www.w3.org/2000/svg';

export const INTERACTIVE_UI_SELECTOR =
  'a,button,input,textarea,select,summary,label,[role="button"],[role="link"],[role="tab"],[role="slider"],[contenteditable="true"],[data-neo-ui]';

export const r1 = (n) => Math.round(n * 10) / 10;

export function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

export function seeded(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function P(...n) {
  const a = [];
  for (let i = 0; i < n.length; i += 2) a.push([n[i], n[i + 1]]);
  return a;
}

/** Catmull-Rom -> cubic Bezier. */
export function smoothPath(p, closed = true) {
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

/** Damped spring (substepped). Low damping => elastic wobble. */
export class Spring {
  constructor(k = 20, c = 3) {
    this.pos = 0;
    this.vel = 0;
    this.target = 0;
    this.k = k;
    this.c = c;
  }
  step(dt) {
    const n = Math.ceil(dt / 0.008);
    if (!n) return;
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      this.vel += (this.k * (this.target - this.pos) - this.c * this.vel) * h;
      this.pos += this.vel * h;
    }
  }
  set(k, c) {
    this.k = k;
    this.c = c;
  }
  reset() {
    this.pos = this.vel = this.target = 0;
  }
}

/** Per-point organic displacement. */
export class Morph {
  constructor(base, rng, around) {
    this.base = base;
    let cx = 0,
      cy = 0;
    base.forEach((p) => {
      cx += p[0];
      cy += p[1];
    });
    this.c = around || [cx / base.length, cy / base.length];
    this.u = [];
    this.len = [];
    this.ph = [];
    this.mean = 0;
    base.forEach((p) => {
      const dx = p[0] - this.c[0],
        dy = p[1] - this.c[1];
      const l = Math.hypot(dx, dy) || 1;
      this.u.push([dx / l, dy / l]);
      this.len.push(l);
      this.mean += l / base.length;
      this.ph.push([
        rng() * 6.283,
        rng() * 6.283,
        0.8 + rng() * 0.5,
        0.9 + rng() * 0.6,
      ]);
    });
  }
  compute(t, amp, speed, pull, ms, drag) {
    const out = [];
    for (let i = 0; i < this.base.length; i++) {
      const b = this.base[i],
        u = this.u[i],
        ph = this.ph[i];
      if (!ms) {
        out.push([b[0], b[1]]);
        continue;
      }
      const n1 =
        0.6 * Math.sin(t * speed * ph[2] + ph[0]) +
        0.4 * Math.sin(t * speed * 1.7 * ph[3] + ph[1]);
      const n2 = Math.sin(t * speed * 0.8 * ph[3] + ph[1] * 1.3);
      const l = this.len[i];
      let x =
        b[0] + u[0] * n1 * amp * l * ms - u[1] * n2 * amp * 0.45 * l * ms;
      let y =
        b[1] + u[1] * n1 * amp * l * ms + u[0] * n2 * amp * 0.45 * l * ms;
      if (pull && pull.pos) {
        const dot = u[0] * pull.dir[0] + u[1] * pull.dir[1];
        const w = Math.max(0, dot),
          opp = Math.max(0, -dot);
        const k = pull.pos * ms;
        x +=
          pull.dir[0] * k * w * w * (3 - 2 * w) -
          pull.dir[0] * k * 0.22 * opp;
        y +=
          pull.dir[1] * k * w * w * (3 - 2 * w) -
          pull.dir[1] * k * 0.22 * opp;
      }
      if (drag) {
        const ex = b[0] - drag.gx,
          ey = b[1] - drag.gy;
        const w = Math.exp(-(ex * ex + ey * ey) / (2 * drag.sig * drag.sig));
        x += drag.dx * w;
        y += drag.dy * w;
      }
      out.push([x, y]);
    }
    return out;
  }
}

/** Wait -> slow pull -> release with an underdamped spring (elastic wobble). */
export class Pull {
  constructor(rng, strength, min = 4, max = 9) {
    this.rng = rng;
    this.strength = strength;
    this.min = min;
    this.max = max;
    this.pos = 0;
    this.vel = 0;
    this.target = 0;
    this.dir = [1, 0];
    this.phase = 'wait';
    this.timer = 1 + rng() * max;
  }
  step(dt) {
    this.timer -= dt;
    if (this.timer <= 0) {
      if (this.phase === 'wait') {
        const a = this.rng() * 6.283;
        this.dir = [Math.cos(a), Math.sin(a)];
        this.phase = 'pull';
        this.target = this.strength * (0.6 + 0.4 * this.rng());
        this.timer = 1.8 + this.rng() * 1.2;
      } else if (this.phase === 'pull') {
        this.phase = 'release';
        this.target = 0;
        this.timer = 3;
      } else {
        this.phase = 'wait';
        this.timer = this.min + this.rng() * (this.max - this.min);
      }
    }
    const pulling = this.phase === 'pull';
    const k = pulling ? 5 : 11,
      c = pulling ? 3.2 : 1.3;
    this.vel += (k * (this.target - this.pos) - c * this.vel) * dt;
    this.pos += this.vel * dt;
  }
}

export function makeGrain(seed = 7, alphaMax = 34) {
  try {
    const s = 160,
      cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const ctx = cv.getContext('2d');
    const im = ctx.createImageData(s, s);
    const rng = seeded(seed);
    for (let i = 0; i < s * s; i++) {
      const v = Math.floor(rng() * 110);
      im.data[i * 4] = v;
      im.data[i * 4 + 1] = v * 0.9;
      im.data[i * 4 + 2] = v * 0.7;
      im.data[i * 4 + 3] = Math.floor(rng() * alphaMax);
    }
    ctx.putImageData(im, 0, 0);
    return cv.toDataURL('image/png');
  } catch (e) {
    return null;
  }
}

/** Shared Calm mode preference (persisted in localStorage as UI setting only, not health data). */
export const CALM_MODE_STORAGE_KEY = 'fitfocus-calm-mode';
const calmListeners = new Set();
let calmCached = null;

export function isCalmMode() {
  if (typeof window === 'undefined') return false;
  if (calmCached === null) {
    try {
      calmCached = window.localStorage?.getItem(CALM_MODE_STORAGE_KEY) === 'true';
    } catch {
      calmCached = false;
    }
    if (typeof document !== 'undefined') {
      document.documentElement?.setAttribute('data-calm-mode', calmCached ? 'true' : 'false');
    }
  }
  return calmCached;
}

export function setCalmMode(enabled) {
  const next = Boolean(enabled);
  calmCached = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage?.setItem(CALM_MODE_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  }
  if (typeof document !== 'undefined') {
    document.documentElement?.setAttribute('data-calm-mode', next ? 'true' : 'false');
  }
  calmListeners.forEach((fn) => fn(next));
  if (next && rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
    lastTime = 0;
  } else {
    ensureRunning();
  }
}

export function subscribeCalmMode(fn) {
  calmListeners.add(fn);
  return () => calmListeners.delete(fn);
}

/** Shared single rAF ticker that pauses automatically when tab is hidden or no subscribers are active. */
const listeners = new Set();
let rafId = 0;
let lastTime = 0;
let startTime = 0;

function tick(now) {
  if (document.hidden || listeners.size === 0 || isCalmMode()) {
    rafId = 0;
    lastTime = 0;
    return;
  }
  if (!startTime) {
    startTime = now;
    lastTime = now;
  }
  if (!lastTime) lastTime = now;
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const elapsed = (now - startTime) / 1000;
  listeners.forEach((fn) => fn(elapsed, dt));
  if (listeners.size > 0 && !document.hidden && !isCalmMode()) {
    rafId = requestAnimationFrame(tick);
  } else {
    rafId = 0;
  }
}

function ensureRunning() {
  if (!rafId && listeners.size > 0 && !document.hidden && !isCalmMode()) {
    lastTime = 0;
    rafId = requestAnimationFrame(tick);
  }
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      lastTime = 0;
    } else {
      ensureRunning();
    }
  });
}

export function subscribeFrame(fn) {
  listeners.add(fn);
  ensureRunning();
  return () => {
    listeners.delete(fn);
    if (listeners.size === 0 && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };
}
