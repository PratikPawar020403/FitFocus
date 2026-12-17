import React, { useEffect, useRef } from "react";

const LETTERS = ["F", "i", "t", "F", "o", "c", "u", "s"] as const;
const N_POINTS = 64;
const FIXED_DT_MS = 1000 / 60;

interface LetterNode {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  down: boolean;
  sq: number;
  ang: number;
  ph: number;
  w: number;
  h: number;
  hx: number;
  hy: number;
  pointerId: number | null;
  grabOffsetX: number;
  grabOffsetY: number;
}

interface BandGrab {
  pointerId: number;
  x: number;
  clientStartY: number;
  dy: number;
}

interface FooterWordmarkProps {
  footerRef: React.RefObject<HTMLElement>;
  topRef: React.RefObject<HTMLDivElement>;
  legalRef: React.RefObject<HTMLDivElement>;
  onMinHeightFallback?: (dropMinHeight: boolean) => void;
}

function catmullSegment(
  pts: Array<[number, number]>,
  reverse = false,
  continueFromPrev = false
): string {
  const arr = reverse ? [...pts].reverse() : pts;
  const n = arr.length;
  if (n < 2) return "";
  let d = continueFromPrev
    ? `L${arr[0][0].toFixed(1)},${arr[0][1].toFixed(1)}`
    : `M${arr[0][0].toFixed(1)},${arr[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = arr[Math.max(i - 1, 0)];
    const p1 = arr[i];
    const p2 = arr[i + 1];
    const p3 = arr[Math.min(i + 2, n - 1)];
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(
      1
    )} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  return d;
}

export const FooterWordmark: React.FC<FooterWordmarkProps> = ({
  footerRef,
  topRef,
  legalRef,
  onMinHeightFallback,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const stage = stageRef.current;
    const svg = svgRef.current;
    const bandPath = pathRef.current;
    const word = wordRef.current;
    if (!wrap || !stage || !svg || !bandPath || !word) return;

    const spans = spanRefs.current.filter((s): s is HTMLSpanElement => Boolean(s));
    if (spans.length !== LETTERS.length) return;

    const letters: LetterNode[] = spans.map((el, idx) => ({
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      tx: 0,
      ty: 0,
      down: false,
      sq: 0,
      ang: 0,
      ph: idx * 0.77 + 0.35,
      w: el.offsetWidth || 40,
      h: el.offsetHeight || 60,
      hx: el.offsetLeft + (el.offsetWidth || 40) / 2,
      hy: el.offsetTop + (el.offsetHeight || 60) / 2,
      pointerId: null,
      grabOffsetX: 0,
      grabOffsetY: 0,
    }));

    const xs = new Float64Array(N_POINTS);
    const topHome = new Float64Array(N_POINTS);
    const botHome = new Float64Array(N_POINTS);
    const topO = new Float64Array(N_POINTS);
    const topV = new Float64Array(N_POINTS);
    const botO = new Float64Array(N_POINTS);
    const botV = new Float64Array(N_POINTS);
    const topPts: Array<[number, number]> = new Array(N_POINTS);
    const botPts: Array<[number, number]> = new Array(N_POINTS);

    let W = 1200;
    let H = 160;
    let C = 140;
    let Ct = 10;
    let Bl = 150;
    let lastFitW = 0;
    let lastFitVh = 0;
    let lastDropMin = false;
    let grab: BandGrab | null = null;
    let t = 0;
    let frameCount = 0;
    let rafId = 0;
    let lastFrameTime = 0;
    let accMs = 0;
    let isVisible = true;
    let destroyed = false;

    const mq = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
    let reducedMotion = mq ? mq.matches : false;

    function measureLetters() {
      for (const l of letters) {
        l.w = l.el.offsetWidth;
        l.h = l.el.offsetHeight;
        l.hx = l.el.offsetLeft + l.w / 2;
        l.hy = l.el.offsetTop + l.h / 2;
      }
    }

    function resetOffsets() {
      topO.fill(0);
      topV.fill(0);
      botO.fill(0);
      botV.fill(0);
      for (const l of letters) {
        l.x = 0;
        l.y = 0;
        l.vx = 0;
        l.vy = 0;
        l.tx = 0;
        l.ty = 0;
        l.sq = 0;
        l.el.style.transform = "translate(0px, 0px)";
      }
    }

    function rebuildBand(fs: number) {
      C = fs * 0.7;
      Bl = H;
      Ct = Bl - C;
      const amp = 0.07 * C;
      const waveLen = Math.max(1, 1.1 * W);

      for (let i = 0; i < N_POINTS; i++) {
        const x = -20 + ((W + 40) * i) / (N_POINTS - 1);
        xs[i] = x;
        topHome[i] =
          Ct + 0.36 * C + amp * Math.sin((2 * Math.PI * x) / waveLen + 0.6);
        botHome[i] = Bl + amp * Math.sin((2 * Math.PI * x) / waveLen + 1.3);
      }
    }

    function buildBandPath(time: number) {
      const idleAmp = reducedMotion ? 0 : Math.min(2.5, C * 0.015);
      const minThick = 0.25 * C;

      for (let i = 0; i < N_POINTS; i++) {
        const x = xs[i];
        const idle = idleAmp * Math.sin((time * 2 * Math.PI) / 14 + i * 0.14);
        const ty = topHome[i] + topO[i] + idle;
        let by = botHome[i] + botO[i] + idle * 0.7;
        if (by - ty < minThick) {
          by = ty + minThick;
        }
        topPts[i] = [x, ty];
        botPts[i] = [x, by];
      }

      const dTop = catmullSegment(topPts, false, false);
      const dBot = catmullSegment(botPts, true, true);
      bandPath.setAttribute("d", `${dTop}${dBot}Z`);
    }

    function fit(force = false) {
      const footerEl = footerRef.current ?? stage.closest("footer");
      if (!footerEl) return;

      const footerWidth = footerEl.clientWidth || window.innerWidth || 390;
      const vh = window.innerHeight || 844;

      if (
        !force &&
        Math.abs(footerWidth - lastFitW) < 2 &&
        Math.abs(vh - lastFitVh) < 36
      ) {
        return;
      }

      lastFitW = footerWidth;
      lastFitVh = vh;

      const topH = topRef.current?.offsetHeight ?? 0;
      const legalH = legalRef.current?.offsetHeight ?? 0;

      const footerStyle = getComputedStyle(footerEl);
      const padTop = parseFloat(footerStyle.paddingTop) || 0;
      const padBottom = parseFloat(footerStyle.paddingBottom) || 0;
      const wrapStyle = getComputedStyle(wrap);
      const wrapPadB = parseFloat(wrapStyle.paddingBottom) || 0;
      const wrapMarT = parseFloat(wrapStyle.marginTop) || 0;

      stage.style.setProperty("--fs", "100px");
      let total = 0;
      for (const l of letters) {
        total += l.el.offsetWidth;
      }
      if (total <= 0) total = 400;

      const fsByWidth = (100 * footerWidth * 0.84) / total;
      const availH = Math.max(
        0,
        vh - topH - legalH - padTop - padBottom - wrapPadB - wrapMarT - 12
      );
      const fsByHeight = availH / 0.8;

      const rawFs = Math.min(fsByWidth, fsByHeight, 460);
      const dropMinHeight = rawFs < 90;
      if (dropMinHeight !== lastDropMin) {
        lastDropMin = dropMinHeight;
        onMinHeightFallback?.(dropMinHeight);
      }

      const fs = Math.max(90, rawFs);
      stage.style.setProperty("--fs", `${fs.toFixed(2)}px`);

      W = footerWidth;
      H = fs * 0.8;
      stage.style.height = `${H.toFixed(1)}px`;

      svg.style.top = "0px";
      svg.style.height = `${H.toFixed(1)}px`;
      svg.setAttribute("viewBox", `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);

      rebuildBand(fs);
      measureLetters();
      resetOffsets();
      buildBandPath(t);
    }

    function clientToSvgX(clientX: number) {
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0) return clientX;
      return ((clientX - rect.left) / rect.width) * W;
    }

    function onBandDown(e: PointerEvent) {
      if (e.button > 0) return;
      e.preventDefault();
      grab = {
        pointerId: e.pointerId,
        x: clientToSvgX(e.clientX),
        clientStartY: e.clientY,
        dy: 0,
      };
      bandPath.style.cursor = "grabbing";
      try {
        bandPath.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture failure on synthetic events
      }
    }

    function onBandMove(e: PointerEvent) {
      if (!grab || e.pointerId !== grab.pointerId) return;
      grab.x = clientToSvgX(e.clientX);
      const maxPull = 0.8 * C;
      const rawDy = e.clientY - grab.clientStartY;
      grab.dy = Math.max(-maxPull, Math.min(maxPull, rawDy));
    }

    function onBandUp(e: PointerEvent) {
      if (!grab || e.pointerId !== grab.pointerId) return;
      grab = null;
      bandPath.style.cursor = "grab";
    }

    bandPath.addEventListener("pointerdown", onBandDown);
    bandPath.addEventListener("pointermove", onBandMove);
    bandPath.addEventListener("pointerup", onBandUp);
    bandPath.addEventListener("pointercancel", onBandUp);

    const letterCleanups: Array<() => void> = [];
    for (const l of letters) {
      const onDown = (e: PointerEvent) => {
        if (e.button > 0) return;
        e.preventDefault();
        l.down = true;
        l.pointerId = e.pointerId;
        l.grabOffsetX = e.clientX - l.x;
        l.grabOffsetY = e.clientY - l.y;
        l.tx = l.x;
        l.ty = l.y;
        l.el.style.cursor = "grabbing";
        try {
          l.el.setPointerCapture(e.pointerId);
        } catch {
          // Ignore capture failure
        }
      };

      const onMove = (e: PointerEvent) => {
        if (!l.down || e.pointerId !== l.pointerId) return;
        const maxX = W * 0.45;
        const maxY = H * 0.85;
        l.tx = Math.max(-maxX, Math.min(maxX, e.clientX - l.grabOffsetX));
        l.ty = Math.max(-maxY, Math.min(maxY, e.clientY - l.grabOffsetY));
      };

      const onUp = (e: PointerEvent) => {
        if (!l.down || e.pointerId !== l.pointerId) return;
        l.down = false;
        l.pointerId = null;
        l.el.style.cursor = "grab";
      };

      const onKeyDown = (e: KeyboardEvent) => {
        const kick = 14;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          l.vx -= kick;
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          l.vx += kick;
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          l.vy -= kick;
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          l.vy += kick;
        }
      };

      l.el.addEventListener("pointerdown", onDown);
      l.el.addEventListener("pointermove", onMove);
      l.el.addEventListener("pointerup", onUp);
      l.el.addEventListener("pointercancel", onUp);
      l.el.addEventListener("keydown", onKeyDown);

      letterCleanups.push(() => {
        l.el.removeEventListener("pointerdown", onDown);
        l.el.removeEventListener("pointermove", onMove);
        l.el.removeEventListener("pointerup", onUp);
        l.el.removeEventListener("pointercancel", onUp);
        l.el.removeEventListener("keydown", onKeyDown);
      });
    }

    function stepPhysics() {
      frameCount += 1;
      if (frameCount % 90 === 0) {
        measureLetters();
      }
      if (!reducedMotion) {
        t += 0.01;
      }

      // 1. Letter vs letter collisions (guaranteed zero rest overlap)
      for (let i = 0; i < letters.length; i++) {
        const A = letters[i];
        for (let j = i + 1; j < letters.length; j++) {
          const B = letters[j];
          const restDist = Math.abs(B.hx - A.hx);
          const colW = Math.min((A.w + B.w) * 0.46, Math.max(4, restDist - 2));
          const dx = B.hx + B.x - (A.hx + A.x);
          const dy = B.hy + B.y - (A.hy + A.y);
          const ox = colW - Math.abs(dx);
          const oy = (A.h + B.h) * 0.4 - Math.abs(dy);
          if (ox > 0 && oy > 0) {
            let nx = 0;
            let ny = 0;
            let ov = 0;
            if (ox < oy) {
              nx = dx >= 0 ? 1 : -1;
              ov = ox;
            } else {
              ny = dy >= 0 ? 1 : -1;
              ov = oy;
            }

            let wA = 0.5;
            let wB = 0.5;
            if (A.down && !B.down) {
              wA = 0;
              wB = 1;
            } else if (B.down && !A.down) {
              wA = 1;
              wB = 0;
            } else if (A.down && B.down) {
              wA = 0;
              wB = 0;
            }

            A.x -= nx * ov * wA * 0.5;
            A.y -= ny * ov * wA * 0.5;
            B.x += nx * ov * wB * 0.5;
            B.y += ny * ov * wB * 0.5;

            const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny;
            if (rv < 0) {
              const imp = -rv * 0.7;
              A.vx -= nx * imp * wA;
              A.vy -= ny * imp * wA;
              B.vx += nx * imp * wB;
              B.vy += ny * imp * wB;
            }

            const bump = Math.min(ov * 0.004, 0.08);
            A.sq = Math.min(0.3, A.sq + bump);
            B.sq = Math.min(0.3, B.sq + bump);
          }
        }
      }

      // 2. Integrate letters & ripple nearest band points
      for (const l of letters) {
        if (l.down) {
          l.vx += (l.tx - l.x) * 0.07;
          l.vy += (l.ty - l.y) * 0.07;
          l.vx *= 0.78;
          l.vy *= 0.78;
        } else {
          l.vx += -l.x * 0.03;
          l.vy += -l.y * 0.03;
          l.vx *= 0.89;
          l.vy *= 0.89;
        }
        l.x += l.vx;
        l.y += l.vy;

        const speed = Math.hypot(l.vx, l.vy);
        if (speed > 0.25) {
          const targetAng = Math.atan2(l.vy, l.vx);
          let diff = targetAng - l.ang;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          l.ang += diff * 0.25;
        }
        l.sq += (Math.min(speed * 0.014, 0.3) - l.sq) * 0.12;

        if (speed > 0.6) {
          const lx = l.hx + l.x;
          const halfSpan = Math.max(40, l.w * 1.1);
          for (let i = 0; i < N_POINTS; i++) {
            const dist = Math.abs(xs[i] - lx);
            if (dist < halfSpan) {
              const falloff = 1 - dist / halfSpan;
              const kick = l.vy * 0.05 * falloff;
              topV[i] += kick;
              botV[i] += kick;
            }
          }
        }
      }

      // 3. Stretchy band physics (two-pass Jacobi update — strictly stable, no blowup)
      const grabDenom = Math.max(1, W * 0.12);
      for (let i = 0; i < N_POINTS; i++) {
        const leftIdx = i > 0 ? i - 1 : 0;
        const rightIdx = i < N_POINTS - 1 ? i + 1 : N_POINTS - 1;

        let fTop =
          -topO[i] * 0.02 + (topO[leftIdx] + topO[rightIdx] - 2 * topO[i]) * 0.05;
        let fBot =
          -botO[i] * 0.02 + (botO[leftIdx] + botO[rightIdx] - 2 * botO[i]) * 0.05;

        if (grab) {
          const d = (xs[i] - grab.x) / grabDenom;
          const w = Math.exp(-(d * d));
          fTop += (grab.dy * w - topO[i]) * 0.12 * w;
          fBot += (grab.dy * w - botO[i]) * 0.12 * w;
        }

        topV[i] = Math.max(-40, Math.min(40, (topV[i] + fTop) * 0.78));
        botV[i] = Math.max(-40, Math.min(40, (botV[i] + fBot) * 0.78));
      }

      const maxBandOff = Math.max(40, C * 1.4);
      for (let i = 0; i < N_POINTS; i++) {
        topO[i] = Math.max(-maxBandOff, Math.min(maxBandOff, topO[i] + topV[i]));
        botO[i] = Math.max(-maxBandOff, Math.min(maxBandOff, botO[i] + botV[i]));
      }
    }

    function render() {
      for (const l of letters) {
        const br = reducedMotion ? 0 : Math.sin(t * 2 + l.ph) * 0.01;
        const scaleX = 1 + l.sq + br;
        const scaleY = 1 / (1 + l.sq) - br;

        l.el.style.transform = `translate(${l.x.toFixed(2)}px, ${l.y.toFixed(
          2
        )}px) rotate(${l.ang.toFixed(3)}rad) scale(${scaleX.toFixed(
          4
        )}, ${scaleY.toFixed(4)}) rotate(${(-l.ang).toFixed(3)}rad)`;
      }
      buildBandPath(t);
    }

    function loop(now: number) {
      if (destroyed) return;
      if (!lastFrameTime) lastFrameTime = now;
      const dtMs = Math.min(50, Math.max(0, now - lastFrameTime));
      lastFrameTime = now;
      accMs += dtMs;

      let steps = 0;
      while (accMs >= FIXED_DT_MS && steps < 3) {
        stepPhysics();
        accMs -= FIXED_DT_MS;
        steps += 1;
      }
      if (steps > 0) {
        render();
      }

      if (isVisible && !destroyed) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    }

    function startLoop() {
      if (!rafId && isVisible && !destroyed) {
        lastFrameTime = 0;
        accMs = 0;
        rafId = requestAnimationFrame(loop);
      }
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    fit(true);
    startLoop();

    let resizeTimer = 0;
    const scheduleFit = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!destroyed) fit(false);
      }, 100);
    };

    window.addEventListener("resize", scheduleFit);
    window.addEventListener("orientationchange", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (!destroyed) fit(true);
      }, 120);
    });

    const footerTarget = footerRef.current ?? stage.closest("footer");
    const ro =
      typeof ResizeObserver !== "undefined" && footerTarget
        ? new ResizeObserver(scheduleFit)
        : null;
    if (footerTarget) ro?.observe(footerTarget);

    let fontAlive = true;
    document.fonts?.ready?.then(() => {
      if (fontAlive && !destroyed) fit(true);
    });

    const onReducedChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    mq?.addEventListener?.("change", onReducedChange);

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (isVisible) startLoop();
            else stopLoop();
          })
        : null;
    io?.observe(stage);

    return () => {
      destroyed = true;
      fontAlive = false;
      window.clearTimeout(resizeTimer);
      stopLoop();
      window.removeEventListener("resize", scheduleFit);
      ro?.disconnect();
      mq?.removeEventListener?.("change", onReducedChange);
      io?.disconnect();
      bandPath.removeEventListener("pointerdown", onBandDown);
      bandPath.removeEventListener("pointermove", onBandMove);
      bandPath.removeEventListener("pointerup", onBandUp);
      bandPath.removeEventListener("pointercancel", onBandUp);
      letterCleanups.forEach((fn) => fn());
    };
  }, [footerRef, legalRef, onMinHeightFallback, topRef]);

  return (
    <div
      ref={wrapRef}
      className="mt-8 sm:mt-[56px] w-full select-none"
      style={{ paddingBottom: "clamp(28px, 4.5vh, 48px)" }}
    >
      <div ref={stageRef} className="stage relative w-full">
        <svg
          ref={svgRef}
          aria-hidden="true"
          className="band"
          style={{
            position: "absolute",
            left: 0,
            width: "100%",
            overflow: "visible",
          }}
        >
          <path
            ref={pathRef}
            fill="#46639b"
            style={{ cursor: "grab", touchAction: "none" }}
          />
        </svg>

        <div
          ref={wordRef}
          aria-label="FitFocus"
          className="word"
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            justifyContent: "center",
            alignItems: "flex-end",
            whiteSpace: "nowrap",
            pointerEvents: "none",
          }}
        >
          {LETTERS.map((ch, idx) => (
            <span
              key={idx}
              ref={(el) => {
                spanRefs.current[idx] = el;
              }}
              tabIndex={0}
              className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f2b83e] focus-visible:outline-offset-4 rounded-sm"
              style={{
                display: "inline-block",
                flex: "none",
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 900,
                fontSize: "var(--fs)",
                letterSpacing: "-0.02em",
                lineHeight: 0.8,
                color: "#fbf5e6",
                transformOrigin: "50% 85%",
                willChange: "transform",
                cursor: "grab",
                pointerEvents: "auto",
                touchAction: "none",
              }}
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FooterWordmark;
