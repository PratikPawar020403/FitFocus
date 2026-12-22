import { useEffect, useState } from "react";

export const COUNT_UP_DURATION_MS = 450;

let hasAnimatedDashboardOnce = false;
let animationInFlight = false;

export function getHasAnimatedDashboardOnce(): boolean {
  return hasAnimatedDashboardOnce;
}

export function markDashboardAnimatedOnce(): void {
  hasAnimatedDashboardOnce = true;
  animationInFlight = false;
}

export function resetDashboardAnimationFlag(): void {
  hasAnimatedDashboardOnce = false;
  animationInFlight = false;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Only animate plain single numeric values (e.g. 26.1, 2718, 70).
 * Composite values (ft/in, ranges like 94-131, blood pressure 118/76) return false.
 */
export function isPlainNumericDisplay(value: number | string): boolean {
  if (typeof value === "number") return Number.isFinite(value);
  return /^[0-9,]+(?:\.[0-9]+)?$/.test(value.trim());
}

export function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export function computeCountUpValue(
  target: number,
  progress: number,
  decimals: number
): number {
  if (progress >= 1) return target;
  const raw = target * easeOutCubic(progress);
  const factor = Math.pow(10, decimals);
  return Math.round(raw * factor) / factor;
}

/**
 * StrictMode-safe count-up hook that runs only on the FIRST populated dashboard
 * mount per visit. Navigating away and back within the same visit will NOT re-run.
 */
export function useCountUpNumber(
  target: number,
  options: {
    decimals: number;
    enabled: boolean;
    durationMs?: number;
  }
): { value: number; isAnimating: boolean } {
  const { decimals, enabled, durationMs = COUNT_UP_DURATION_MS } = options;
  const shouldRun =
    enabled &&
    Number.isFinite(target) &&
    !hasAnimatedDashboardOnce &&
    !prefersReducedMotion();

  const [value, setValue] = useState<number>(() => (shouldRun ? 0 : target));
  const [isAnimating, setIsAnimating] = useState<boolean>(shouldRun);

  useEffect(() => {
    if (!enabled || !Number.isFinite(target)) {
      setValue(target);
      setIsAnimating(false);
      return;
    }

    if (hasAnimatedDashboardOnce || prefersReducedMotion()) {
      setValue(target);
      setIsAnimating(false);
      return;
    }

    animationInFlight = true;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      setValue(computeCountUpValue(target, progress, decimals));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setValue(target);
        setIsAnimating(false);
        markDashboardAnimatedOnce();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      // Do NOT mark complete on StrictMode unmount if animation hasn't finished
      if (animationInFlight) {
        animationInFlight = false;
      }
    };
  }, [target, decimals, enabled, durationMs]);

  return { value, isAnimating };
}
