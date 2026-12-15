/**
 * FitFocus — Neo-Nature animated background (framework-agnostic, zero dependencies).
 *
 *   const bg = mountNeoNatureBackground(containerEl);
 *   bg.destroy();
 *
 * Every organic shape is a closed Catmull-Rom spline whose control points are displaced
 * every frame (independent noise per point, breathing/stretch transforms, and a damped
 * spring that "pulls" one side and lets it wobble back). The ribbon is a centerline with
 * a travelling wave. Honors prefers-reduced-motion (static, original composition).
 * There are intentionally NO star / sparkle elements.
 *
 * INTERACTION (on by default; options.interactive=false disables): press-and-drag any shape,
 * the ribbon or a terracotta dot to stretch it; release and it wobbles back elastically.
 * Pressing/tapping squashes the shape like jelly. Hit-testing is done on window events, so the
 * artwork stays behind your UI and never blocks links, buttons, sliders or inputs.
 */

import {
  INTERACTIVE_UI_SELECTOR,
  Morph,
  P,
  Pull,
  Spring,
  el,
  isCalmMode,
  makeGrain,
  r1,
  seeded,
  smoothPath,
  subscribeCalmMode,
  subscribeFrame,
} from './neo-nature-physics.js';

const VB = { w: 1376, h: 768 };
const BG = '#faf5e4';
let UID = 0;

/* ------------------------------------------------------------------ artwork */

const SHAPES = [
  { id: 'leftGreen', fill: 'g:leftGreen', amp: 0.03, speed: 0.4, breathe: 0.03, rot: 1, drift: [4, 4], pull: 14,
    pts: P(-30, 498, 20, 492, 62, 508, 80, 552, 76, 606, 50, 640, 86, 648, 124, 672, 140, 720, 140, 800, -30, 800) },
  { id: 'leftBlue', fill: 'g:blue', amp: 0.03, speed: 0.5, breathe: 0.03, rot: 1.5, drift: [3, 4], pull: 8,
    pts: P(88, 748, 100, 700, 140, 680, 190, 684, 232, 702, 248, 735, 248, 800, 88, 800) },
  { id: 'bottomYellow', fill: 'g:yellow', amp: 0.035, speed: 0.5, breathe: 0.035, rot: 1.5, drift: [4, 3], pull: 10,
    pts: P(212, 800, 214, 752, 250, 728, 300, 722, 350, 732, 392, 748, 430, 745, 440, 800) },
  { id: 'plant', custom: 'plant' },
  { id: 'yellow', fill: 'g:yellow', amp: 0.03, speed: 0.45, breathe: 0.03, rot: 1.4, drift: [7, 9], pull: 36,
    pts: P(850, 128, 925, 150, 985, 200, 1050, 238, 1110, 262, 1142, 310, 1140, 360, 1100, 410, 1030, 465, 950, 510, 880, 545, 805, 570, 745, 555, 700, 515, 670, 450, 662, 380, 680, 310, 720, 245, 775, 170, 810, 140),
    patches: [
      { pts: P(700, 470, 720, 400, 750, 330, 800, 270, 770, 340, 740, 410, 735, 480, 740, 540, 712, 515), fill: '#f6cc5c', opacity: 0.45 },
    ] },
  { id: 'lightGreen', fill: 'g:lightGreen', amp: 0.035, speed: 0.4, breathe: 0.03, rot: 1.2, drift: [5, 6], pull: 18,
    pts: P(1010, 215, 1020, 165, 1065, 130, 1130, 115, 1195, 118, 1255, 150, 1310, 205, 1335, 260, 1320, 340, 1290, 380, 1220, 345, 1130, 335, 1060, 255),
    patches: [
      { pts: P(1015, 230, 1060, 235, 1120, 262, 1170, 300, 1190, 345, 1130, 340, 1060, 262), fill: '#8fb57d', opacity: 0.85 },
      { pts: P(1195, 125, 1240, 140, 1275, 190, 1285, 260, 1262, 300, 1235, 250, 1215, 190), fill: '#b9d398', opacity: 0.7 },
    ] },
  { id: 'darkGreen', fill: 'g:darkGreen', amp: 0.05, speed: 0.5, breathe: 0.035, rot: 1.5, drift: [6, 5], pull: 14,
    pts: P(1376, 182, 1395, 200, 1395, 350, 1360, 372, 1310, 385, 1262, 372, 1245, 340, 1275, 310, 1295, 265, 1300, 225, 1335, 200) },
  { id: 'smallOlive', fill: 'g:olive', amp: 0.05, speed: 0.55, breathe: 0.04, rot: 2.5, drift: [4, 5], pull: 10,
    pts: P(1190, 330, 1192, 270, 1215, 230, 1250, 220, 1275, 240, 1288, 285, 1292, 320, 1262, 340, 1225, 345) },
  { id: 'ribbon', custom: 'ribbon' },
  { id: 'bigOlive', fill: 'g:bigOlive', amp: 0.028, speed: 0.38, breathe: 0.028, rot: 1, drift: [5, 6], pull: 22,
    pts: P(978, 505, 995, 450, 1050, 395, 1120, 342, 1185, 325, 1235, 340, 1275, 385, 1292, 460, 1300, 545, 1295, 610, 1260, 655, 1200, 680, 1140, 680, 1075, 655, 1020, 610, 990, 560),
    patches: [
      { pts: P(976, 512, 1020, 505, 1080, 522, 1140, 560, 1195, 605, 1200, 652, 1150, 642, 1090, 617, 1030, 587, 985, 562), fill: '#6e8c3b', opacity: 0.9 },
      { pts: P(1190, 500, 1235, 480, 1280, 520, 1300, 580, 1290, 640, 1240, 672, 1200, 642, 1195, 580), fill: '#77953f', opacity: 0.8 },
      { pts: P(1000, 470, 1040, 420, 1110, 372, 1170, 340, 1150, 382, 1090, 422, 1040, 472), fill: '#9ab55c', opacity: 0.6 },
      { pts: P(1075, 520, 1105, 513, 1132, 519, 1112, 528, 1085, 529), fill: '#58742f', opacity: 0.9 },
    ] },
  { id: 'bottomStriped', fill: 'g:striped', amp: 0.04, speed: 0.5, breathe: 0.04, rot: 3, drift: [5, 6], pull: 12,
    pts: P(880, 682, 890, 642, 935, 610, 985, 598, 1032, 615, 1052, 655, 1040, 695, 1000, 712, 950, 712, 905, 722),
    patches: [
      { open: true, stroke: '#6b8a46', sw: 7, opacity: 0.8, pts: P(905, 640, 940, 625, 985, 640, 1025, 660) },
      { open: true, stroke: '#6b8a46', sw: 6, opacity: 0.8, pts: P(895, 672, 940, 656, 985, 676, 1032, 692) },
      { open: true, stroke: '#6b8a46', sw: 5, opacity: 0.7, pts: P(930, 695, 965, 703, 1002, 696) },
      { open: true, stroke: '#6b8a46', sw: 5, opacity: 0.7, pts: P(952, 614, 975, 630, 1002, 624) },
    ] },
  { id: 'rightBlue', fill: 'g:blue', amp: 0.04, speed: 0.6, breathe: 0.04, rot: 3, drift: [4, 6], pull: 12,
    pts: P(1205, 545, 1212, 490, 1250, 450, 1305, 440, 1342, 468, 1350, 525, 1325, 575, 1275, 600, 1228, 585) },
  { id: 'dots', custom: 'dots' },
];

const DOTS = [
  { x: 985, y: 147, rx: 21, ry: 25, rot: 20, c: '#c96d4b' },
  { x: 1281, y: 177, rx: 17, ry: 17, rot: 0, c: '#c96d4b' },
  { x: 1343, y: 404, rx: 10, ry: 12, rot: 0, c: '#c96d4b' },
  { x: 727, y: 585, rx: 13, ry: 13, rot: 0, c: '#c96d4b' },
  { x: 1088, y: 681, rx: 18, ry: 19, rot: 0, c: '#c96d4b' },
  { x: 24, y: 476, rx: 10, ry: 10, rot: 0, c: '#9bb869' },
];

const LEAVES = [
  [493, 640, 9, '#86a24f'], [437, 656, 8, '#98b361'], [409, 706, 7, '#86a24f'],
  [524, 692, 9, '#98b361'], [561, 745, 8, '#86a24f'], [458, 692, 7, '#7f9d4a'],
];

const RIBBON = {
  c: P(1160, 400, 1100, 418, 1030, 440, 970, 475, 915, 520, 865, 560, 820, 595, 785, 640, 750, 690, 700, 740, 635, 790, 580, 840),
  w: [40, 40, 55, 70, 80, 80, 85, 85, 90, 90, 90, 90],
};

function makeGradients(defs, id) {
  const g = (name, c1, c2, cx = 0.4, cy = 0.3) => {
    const e = el('radialGradient', { id: `${id}-${name}`, cx, cy, r: 0.85 }, defs);
    el('stop', { offset: 0, 'stop-color': c1 }, e);
    el('stop', { offset: 1, 'stop-color': c2 }, e);
  };
  g('yellow', '#f6c84f', '#efb83e');
  g('lightGreen', '#aecb93', '#9dbd84');
  g('darkGreen', '#335f43', '#25472f');
  g('olive', '#738f3f', '#648234');
  g('bigOlive', '#8fac52', '#7b9944');
  g('blue', '#5675bb', '#4967ac');
  g('leftGreen', '#cbdea6', '#bcd196');
  g('striped', '#9cb86a', '#8fac5c');
}

/* ------------------------------------------------------------------ mount */

export function mountNeoNatureBackground(container, options = {}) {
  const uid = `nn${++UID}`;
  if (!container.style.backgroundColor) container.style.backgroundColor = BG;

  const svg = el('svg', {
    viewBox: `0 0 ${VB.w} ${VB.h}`, preserveAspectRatio: 'xMaxYMax slice',
    'aria-hidden': 'true', focusable: 'false',
  });
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
  const defs = el('defs', {}, svg);
  makeGradients(defs, uid);
  const layer = el('g', {}, svg);
  const fillOf = (f) => (f && f.startsWith('g:') ? `url(#${uid}-${f.slice(2)})` : f);

  const grainUrl = makeGrain();
  if (grainUrl) {
    const pat = el('pattern', { id: `${uid}-grain`, width: 160, height: 160, patternUnits: 'userSpaceOnUse' }, defs);
    el('image', { href: grainUrl, width: 160, height: 160 }, pat);
  }

  const rng = seeded(20240611);
  const items = [];

  for (const def of SHAPES) {
    if (def.custom) continue;
    const g = el('g', {}, layer);
    const main = el('path', { fill: fillOf(def.fill) }, g);
    const it = { def, g, main, morph: new Morph(def.pts, rng), pull: def.pull ? new Pull(rng, def.pull) : null, ph: rng() * 6.28, ph2: rng() * 6.28, patches: [], dX: new Spring(70, 15), dY: new Spring(70, 15), press: new Spring(60, 4.5), grab: [0, 0] };
    if (def.patches) {
      const cp = el('clipPath', { id: `${uid}-c-${def.id}` }, defs);
      it.clipD = el('path', {}, cp);
      const pg = el('g', { 'clip-path': `url(#${uid}-c-${def.id})` }, g);
      for (const p of def.patches) {
        const attrs = p.open
          ? { fill: 'none', stroke: p.stroke, 'stroke-width': p.sw, 'stroke-linecap': 'round', opacity: p.opacity }
          : { fill: p.fill, opacity: p.opacity };
        it.patches.push({ p, morph: new Morph(p.pts, rng), path: el('path', attrs, pg) });
      }
    }
    it.c = it.morph.c;
    it.order = def.id;
    items.push(it);
  }

  // ribbon
  const ribbonG = el('g', {}, layer);
  const ribbonFill = el('path', { fill: '#5073b7' }, ribbonG);
  const ribbonShade = el('path', { fill: 'none', stroke: '#3f5fa4', 'stroke-width': 13, opacity: 0.45, 'stroke-linecap': 'round' }, ribbonG);
  const stripeA = el('path', { fill: 'none', stroke: '#8fb1de', 'stroke-width': 4.5, 'stroke-linecap': 'round' }, ribbonG);
  const stripeB = el('path', { fill: 'none', stroke: '#8fb1de', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.9 }, ribbonG);
  const ribbonPh = rng() * 6.28;
  const rib = { dX: new Spring(70, 15), dY: new Spring(70, 15), press: new Spring(60, 4.5), grab: [0, 0] };

  const bigOlive = items.find((i) => i.def.id === 'bigOlive');
  layer.insertBefore(ribbonG, bigOlive.g);

  // dots
  const dots = DOTS.map((d, i) => ({ d, node: el('ellipse', { cx: 0, cy: 0, rx: d.rx, ry: d.ry, fill: d.c }, layer), pull: new Pull(rng, 0.2, 5 + i, 12 + i), ph: rng() * 6.28, ph2: rng() * 6.28, dX: new Spring(70, 15), dY: new Spring(70, 15), press: new Spring(60, 4.5), grab: [0, 0] }));

  // plant
  const leaves = LEAVES.map((l) => {
    const B = [475, 775], T = [l[0], l[1]];
    const dx = T[0] - B[0], dy = T[1] - B[1], len = Math.hypot(dx, dy);
    const nx = -dy / len, ny = dx / len, w = l[2];
    const M = [B[0] + dx * 0.45, B[1] + dy * 0.45];
    const d = `M${B[0] + nx * w},${B[1] + ny * w}Q${M[0] + nx * w * 1.6},${M[1] + ny * w * 1.6} ${T[0]},${T[1]}Q${M[0] - nx * w * 1.6},${M[1] - ny * w * 1.6} ${B[0] - nx * w},${B[1] - ny * w}Z`;
    const g = el('g', {}, layer);
    el('path', { d, fill: l[3] }, g);
    return { g, ph: rng() * 6.28, sp: 0.35 + rng() * 0.25 };
  });
  // keep plant behind big shapes: move to correct z-order (right after bottomYellow)
  const bottomYellowItem = items.find((i) => i.def.id === 'bottomYellow');
  const plantAnchor = bottomYellowItem.g.nextSibling;
  leaves.forEach((l) => layer.insertBefore(l.g, plantAnchor));

  if (grainUrl) {
    const rect = el('rect', { x: -2000, y: -2000, width: 6000, height: 6000, fill: `url(#${uid}-grain)`, opacity: 0.5 }, svg);
    rect.style.mixBlendMode = 'multiply';
  }
  container.appendChild(svg);

  /* responsive framing (mobile-first: fill full portrait background with organic cluster) */
  function frame() {
    const w = container.clientWidth || 1, h = container.clientHeight || 1;
    if (w / h < 0.85) {
      svg.setAttribute('viewBox', '580 70 796 698');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    } else {
      svg.setAttribute('viewBox', `0 0 ${VB.w} ${VB.h}`);
      svg.setAttribute('preserveAspectRatio', 'xMaxYMax slice');
    }
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(frame) : null;
  ro && ro.observe(container);
  frame();

  /* animation */
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let reduced = options.reducedMotion != null ? options.reducedMotion : (mq.matches || isCalmMode());
  let unsubRaf = null, visible = true, destroyed = false;

  function motionScale() { return reduced ? 0 : (container.clientWidth < 700 ? 0.7 : 1); }

  function draw(t, dt) {
    const ms = motionScale();

    for (const s of items) {
      const def = s.def;
      if (s.pull && ms) s.pull.step(dt);
      s.dX.step(dt); s.dY.step(dt); s.press.step(dt);
      const dragging = ms && (Math.abs(s.dX.pos) > 0.05 || Math.abs(s.dY.pos) > 0.05);
      const dr = dragging ? { gx: s.grab[0], gy: s.grab[1], dx: s.dX.pos, dy: s.dY.pos, sig: Math.max(60, s.morph.mean * 0.45) } : null;
      const d = smoothPath(s.morph.compute(t, def.amp, def.speed, s.pull, ms, dr));
      s.main.setAttribute('d', d);
      if (s.clipD) s.clipD.setAttribute('d', d);
      for (const pt of s.patches) {
        pt.path.setAttribute('d', smoothPath(pt.morph.compute(t, def.amp * 1.3, def.speed * 1.2, s.pull, ms, dr), !pt.p.open));
      }
      const b = def.breathe * ms;
      const pr = s.press.pos;
      const sx = (1 + b * Math.sin(t * def.speed * 0.9 + s.ph) + b * 0.5 * Math.sin(t * def.speed * 0.4 + s.ph2)) * (1 + 0.07 * pr);
      const sy = (1 + b * Math.sin(t * def.speed * 0.8 + s.ph2 + 1.7) + b * 0.5 * Math.sin(t * def.speed * 0.5 + s.ph)) * (1 - 0.09 * pr);
      const a = def.rot * ms * Math.sin(t * def.speed * 0.5 + s.ph2);
      const dx = def.drift[0] * ms * Math.sin(t * def.speed * 0.6 + s.ph);
      const dy = def.drift[1] * ms * Math.sin(t * def.speed * 0.5 + s.ph2 + 0.8);
      s.g.setAttribute('transform', `translate(${r1(s.c[0] + dx + s.dX.pos * 0.15)},${r1(s.c[1] + dy + s.dY.pos * 0.15)}) rotate(${r1(a * 10) / 10}) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(${r1(-s.c[0])},${r1(-s.c[1])})`);
    }

    // ribbon: gentle travelling wave along the centerline
    rib.dX.step(dt); rib.dY.step(dt); rib.press.step(dt);
    const n = RIBBON.c.length;
    const L = [], R = [], CA = [], CB = [], CS = [];
    for (let i = 0; i < n; i++) {
      const a = RIBBON.c[Math.max(i - 1, 0)], b = RIBBON.c[Math.min(i + 1, n - 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1];
      const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = -ty, ny = tx;
      const wave = ms * (6.5 * Math.sin(t * 0.55 - i * 0.75 + ribbonPh) + 3 * Math.sin(t * 0.9 - i * 1.3 + 2));
      const gx = RIBBON.c[i][0] - rib.grab[0], gy = RIBBON.c[i][1] - rib.grab[1];
      const wt = Math.exp(-(gx * gx + gy * gy) / (2 * 140 * 140));
      const w = RIBBON.w[i] * (1 + ms * 0.06 * Math.sin(t * 0.45 - i * 0.9 + ribbonPh)) * (1 + 0.14 * rib.press.pos * wt);
      const cx = RIBBON.c[i][0] + nx * wave + rib.dX.pos * wt, cy = RIBBON.c[i][1] + ny * wave + rib.dY.pos * wt;
      L.push([cx + nx * w / 2, cy + ny * w / 2]);
      R.push([cx - nx * w / 2, cy - ny * w / 2]);
      CA.push([cx + nx * w * -0.2, cy + ny * w * -0.2]);
      CB.push([cx + nx * w * 0.1, cy + ny * w * 0.1]);
      CS.push([cx + nx * w * 0.34, cy + ny * w * 0.34]);
    }
    ribbonFill.setAttribute('d', smoothPath(L.concat(R.slice().reverse())));
    ribbonShade.setAttribute('d', smoothPath(CS.slice(2, n - 1), false));
    stripeA.setAttribute('d', smoothPath(CA.slice(3, n - 2), false));
    stripeB.setAttribute('d', smoothPath(CB.slice(2, n - 3), false));

    // terracotta dots
    for (const o of dots) {
      if (ms) o.pull.step(dt);
      o.dX.step(dt); o.dY.step(dt); o.press.step(dt);
      const bx = ms * 7 * Math.sin(t * 0.5 + o.ph), by = ms * 8 * Math.sin(t * 0.42 + o.ph2);
      const rot = o.d.rot + ms * 25 * Math.sin(t * 0.3 + o.ph2);
      const sq = o.pull.pos * ms, pr = o.press.pos;
      o.node.setAttribute('transform', `translate(${r1(o.d.x + bx + o.dX.pos)},${r1(o.d.y + by + o.dY.pos)}) rotate(${r1(rot)}) scale(${((1 + sq) * (1 + 0.25 * pr)).toFixed(3)},${((1 - sq * 0.8) * (1 - 0.3 * pr)).toFixed(3)})`);
    }

    // plant sway
    for (const l of leaves) {
      const a = ms * 3 * Math.sin(t * l.sp + l.ph);
      l.g.setAttribute('transform', `rotate(${r1(a * 10) / 10} 475 775)`);
    }
  }

  function start() {
    if (!unsubRaf && !reduced && visible && !destroyed) {
      unsubRaf = subscribeFrame((t, dt) => {
        if (!destroyed && visible && !reduced) draw(t + 12, dt);
      });
    }
  }
  function stop() {
    if (unsubRaf) { unsubRaf(); unsubRaf = null; }
  }
  function apply() {
    if (reduced) { stop(); items.forEach((s) => { if (s.pull) { s.pull.pos = 0; s.pull.vel = 0; } }); dots.forEach((o) => { o.pull.pos = 0; o.pull.vel = 0; }); resetDrag(); draw(0, 0); }
    else start();
  }

  const syncReduced = () => { if (options.reducedMotion == null) { reduced = mq.matches || isCalmMode(); apply(); } };
  mq.addEventListener ? mq.addEventListener('change', syncReduced) : mq.addListener && mq.addListener(syncReduced);
  const unsubCalm = subscribeCalmMode(syncReduced);

  const io = typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver((e) => { visible = e[0].isIntersecting; visible ? start() : stop(); })
    : null;
  io && io.observe(container);

  /* ---------------------------------------------------------- interaction */
  const interactiveSel = INTERACTIVE_UI_SELECTOR;
  const toLocal = (node, cx, cy) => {
    const m = node.getScreenCTM();
    if (!m) return null;
    const p = svg.createSVGPoint(); p.x = cx; p.y = cy;
    return p.matrixTransform(m.inverse());
  };
  const byNode = new Map();
  items.forEach((s) => byNode.set(s.g, { type: 'shape', s }));
  byNode.set(ribbonG, { type: 'ribbon' });
  dots.forEach((o) => byNode.set(o.node, { type: 'dot', o }));

  function inContainer(x, y) {
    const r = container.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  function hit(cx, cy) { // topmost artwork element under the pointer
    if (!inContainer(cx, cy)) return null;
    const kids = layer.children;
    for (let i = kids.length - 1; i >= 0; i--) {
      const e = byNode.get(kids[i]);
      if (!e) continue;
      if (e.type === 'shape') {
        const p = toLocal(e.s.g, cx, cy);
        if (p && e.s.main.isPointInFill(p)) return { e, p };
      } else if (e.type === 'ribbon') {
        const p = toLocal(ribbonG, cx, cy);
        if (p && ribbonFill.isPointInFill(p)) return { e, p };
      } else {
        const p = toLocal(e.o.node, cx, cy);
        if (p && (p.x / (e.o.d.rx + 14)) ** 2 + (p.y / (e.o.d.ry + 14)) ** 2 <= 1) return { e, p };
      }
    }
    return null;
  }
  function resetDrag() {
    const all = [...items, rib, ...dots];
    all.forEach((o) => { o.dX.reset(); o.dY.reset(); o.press.reset(); });
    drag = null; setCursor(null);
  }

  let drag = null, cursorSet = false, prevCursor = '', prevSelect = '';
  function setCursor(c) {
    const root = document.documentElement;
    if (c) { if (!cursorSet) { prevCursor = root.style.cursor; cursorSet = true; } root.style.cursor = c; }
    else if (cursorSet) { root.style.cursor = prevCursor; cursorSet = false; }
  }
  const canInteract = () => options.interactive !== false && !reduced && visible && !destroyed;
  const isUI = (t) => t && t.closest && t.closest(interactiveSel);

  function springsOf(h) {
    return h.e.type === 'shape' ? [h.e.s.dX, h.e.s.dY, h.e.s.press]
      : h.e.type === 'ribbon' ? [rib.dX, rib.dY, rib.press]
      : [h.e.o.dX, h.e.o.dY, h.e.o.press];
  }

  function onDown(ev) {
    if (!canInteract() || drag || ev.button > 0 || isUI(ev.target)) return;
    const h = hit(ev.clientX, ev.clientY);
    if (!h) return;
    const lp = toLocal(layer, ev.clientX, ev.clientY);
    if (!lp) return;
    if (h.e.type === 'shape') { h.e.s.grab = [h.p.x, h.p.y]; }
    else if (h.e.type === 'ribbon') { rib.grab = [lp.x, lp.y]; }
    drag = { h, id: ev.pointerId, lx: lp.x, ly: lp.y, max: h.e.type === 'shape' ? h.e.s.morph.mean * 0.75 : h.e.type === 'ribbon' ? 160 : 150 };
    const [sx, sy, sp] = springsOf(h);
    sx.set(70, 15); sy.set(70, 15); sp.set(60, 4.5);
    sp.target = 1; sp.vel += 5; // tap = visible jelly squash even for a very short press
    const root = document.documentElement;
    prevSelect = root.style.userSelect; root.style.userSelect = 'none';
    setCursor('grabbing');
  }

  function onMove(ev) {
    if (!canInteract()) return;
    if (drag) {
      if (ev.pointerId !== drag.id) return;
      const lp = toLocal(layer, ev.clientX, ev.clientY);
      if (!lp) return;
      let vx = lp.x - drag.lx, vy = lp.y - drag.ly;
      const len = Math.hypot(vx, vy);
      if (len > 0.001) { const k = drag.max * Math.tanh(len / drag.max) / len; vx *= k; vy *= k; } // rubber band
      const [sx, sy] = springsOf(drag.h);
      sx.target = vx; sy.target = vy;
    } else if (ev.pointerType === 'mouse') {
      setCursor(!isUI(ev.target) && hit(ev.clientX, ev.clientY) ? 'grab' : null);
    }
  }

  function onUp(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const [sx, sy, sp] = springsOf(drag.h);
    sx.set(18, 2.2); sy.set(18, 2.2); // underdamped: elastic overshoot, then settle
    sp.set(45, 3.2);
    sx.target = 0; sy.target = 0; sp.target = 0;
    drag = null;
    document.documentElement.style.userSelect = prevSelect;
    setCursor(null);
  }

  window.addEventListener('pointerdown', onDown, true);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp, true);
  window.addEventListener('pointercancel', onUp, true);

  draw(0, 0);
  apply();

  return {
    svg,
    destroy() {
      destroyed = true; stop(); unsubCalm();
      window.removeEventListener('pointerdown', onDown, true); window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true); window.removeEventListener('pointercancel', onUp, true);
      document.documentElement.style.userSelect = prevSelect; setCursor(null); ro && ro.disconnect(); io && io.disconnect();
      mq.removeEventListener ? mq.removeEventListener('change', syncReduced) : mq.removeListener && mq.removeListener(syncReduced);
      svg.remove();
    },
  };
}

export default mountNeoNatureBackground;
