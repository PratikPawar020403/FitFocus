import React, { useEffect, useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import {
  SliderAvailability,
  WhatIfOverrides,
} from "@/utils/calculators/whatIfPlayground";
import { UserMetrics } from "@/utils/storage";
import { cn } from "@/lib/utils";

interface WhatIfPlaygroundProps {
  availability: SliderAvailability;
  overrides: WhatIfOverrides;
  onChangeOverrides: (next: WhatIfOverrides) => void;
  onReset: () => void;
  hasAnyChange: boolean;
  exploredLowWeightGuard: boolean;
  effectiveMetrics: UserMetrics;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const formatDelta = (current: number, recorded: number, unit: string, decimals = 1) => {
  const diff = Math.round((current - recorded) * 10) / 10;
  if (Math.abs(diff) < 0.05) return `Recorded: ${recorded.toFixed(decimals)}${unit}`;
  const sign = diff > 0 ? "+" : "−";
  return `Recorded: ${recorded.toFixed(decimals)}${unit} → Exploring: ${current.toFixed(decimals)}${unit} (${sign}${Math.abs(diff).toFixed(decimals)}${unit})`;
};

export const WhatIfPlayground: React.FC<WhatIfPlaygroundProps> = ({
  availability,
  overrides,
  onChangeOverrides,
  onReset,
  hasAnyChange,
  exploredLowWeightGuard,
  effectiveMetrics,
}) => {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [liveSummary, setLiveSummary] = useState("");

  // Debounce screen-reader live updates so dragging sliders never spams
  useEffect(() => {
    if (!hasAnyChange) {
      setLiveSummary("");
      return;
    }
    const timer = window.setTimeout(() => {
      const parts: string[] = [];
      if (typeof effectiveMetrics.bmi === "number") parts.push(`BMI ${effectiveMetrics.bmi.toFixed(1)}`);
      if (typeof effectiveMetrics.tdee === "number") parts.push(`TDEE ${Math.round(effectiveMetrics.tdee)} kcal`);
      if (typeof effectiveMetrics.whtr === "number") parts.push(`WHtR ${effectiveMetrics.whtr.toFixed(2)}`);
      if (typeof effectiveMetrics.dailySteps === "number") parts.push(`${effectiveMetrics.dailySteps.toLocaleString()} steps`);
      if (typeof effectiveMetrics.sleepEfficiency === "number") parts.push(`Sleep ${effectiveMetrics.sleepEfficiency.toFixed(1)}%`);
      setLiveSummary(`Just exploring: ${parts.join(", ")}. Nothing is saved.`);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [hasAnyChange, effectiveMetrics]);

  if (!availability.hasAnySlider) return null;

  const renderSliders = (idPrefix: string) => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {availability.showWeight && availability.weightRange && (() => {
          const r = availability.weightRange;
          const val = overrides.weightKg ?? r.recorded;
          return (
            <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`${idPrefix}-weight`}
                  className="text-xs font-bold text-[#262A27]"
                >
                  Weight (kg)
                </label>
                <span className="text-xs font-semibold tabular-nums text-[#223564]">
                  {val.toFixed(1)} kg
                </span>
              </div>
              <input
                id={`${idPrefix}-weight`}
                type="range"
                min={r.min}
                max={r.max}
                step={r.step}
                value={val}
                aria-valuetext={`${val.toFixed(1)} kg`}
                onChange={(e) =>
                  onChangeOverrides({
                    ...overrides,
                    weightKg: Number(e.target.value),
                  })
                }
                className="w-full accent-[#3F63A8] cursor-pointer min-h-[36px]"
              />
              <p className="text-[11px] text-[#5E645A] tabular-nums">
                {formatDelta(val, r.recorded, " kg", 1)}
              </p>
            </div>
          );
        })()}

        {availability.showWaist && availability.waistRange && (() => {
          const r = availability.waistRange;
          const val = overrides.waistWhoCm ?? r.recorded;
          return (
            <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`${idPrefix}-waist`}
                  className="text-xs font-bold text-[#262A27]"
                >
                  Waist — WHO (cm)
                </label>
                <span className="text-xs font-semibold tabular-nums text-[#223564]">
                  {val.toFixed(1)} cm
                </span>
              </div>
              <input
                id={`${idPrefix}-waist`}
                type="range"
                min={r.min}
                max={r.max}
                step={r.step}
                value={val}
                aria-valuetext={`${val.toFixed(1)} cm`}
                onChange={(e) =>
                  onChangeOverrides({
                    ...overrides,
                    waistWhoCm: Number(e.target.value),
                  })
                }
                className="w-full accent-[#3F63A8] cursor-pointer min-h-[36px]"
              />
              <p className="text-[11px] text-[#5E645A] tabular-nums">
                {formatDelta(val, r.recorded, " cm", 1)}
              </p>
            </div>
          );
        })()}

        {availability.showSteps && availability.stepsRange && (() => {
          const r = availability.stepsRange;
          const val = overrides.dailySteps ?? r.recorded;
          const diff = val - r.recorded;
          return (
            <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`${idPrefix}-steps`}
                  className="text-xs font-bold text-[#262A27]"
                >
                  Daily steps
                </label>
                <span className="text-xs font-semibold tabular-nums text-[#223564]">
                  {val.toLocaleString()}
                </span>
              </div>
              <input
                id={`${idPrefix}-steps`}
                type="range"
                min={r.min}
                max={r.max}
                step={r.step}
                value={val}
                aria-valuetext={`${val.toLocaleString()} steps`}
                onChange={(e) =>
                  onChangeOverrides({
                    ...overrides,
                    dailySteps: Number(e.target.value),
                  })
                }
                className="w-full accent-[#3F63A8] cursor-pointer min-h-[36px]"
              />
              <p className="text-[11px] text-[#5E645A] tabular-nums">
                {diff === 0
                  ? `Recorded: ${r.recorded.toLocaleString()}`
                  : `Recorded: ${r.recorded.toLocaleString()} → Exploring: ${val.toLocaleString()}`}
              </p>
            </div>
          );
        })()}

        {availability.showSleep && availability.sleepRange && (() => {
          const r = availability.sleepRange;
          const val = overrides.sleepHours ?? r.recorded;
          return (
            <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`${idPrefix}-sleep`}
                  className="text-xs font-bold text-[#262A27]"
                >
                  Sleep hours
                </label>
                <span className="text-xs font-semibold tabular-nums text-[#223564]">
                  {val.toFixed(1)} h
                </span>
              </div>
              <input
                id={`${idPrefix}-sleep`}
                type="range"
                min={r.min}
                max={r.max}
                step={r.step}
                value={val}
                aria-valuetext={`${val.toFixed(1)} hours asleep`}
                onChange={(e) =>
                  onChangeOverrides({
                    ...overrides,
                    sleepHours: Number(e.target.value),
                  })
                }
                className="w-full accent-[#3F63A8] cursor-pointer min-h-[36px]"
              />
              <p className="text-[11px] text-[#5E645A] tabular-nums">
                {formatDelta(val, r.recorded, " h", 1)}
              </p>
            </div>
          );
        })()}
      </div>

      {exploredLowWeightGuard && (
        <p className="rounded-xl border border-[#E4DEC9] bg-[#FDF6E4] px-3.5 py-2 text-xs text-[#664405]">
          There's no need to push these numbers lower — these ranges are only here for calm curiosity.
        </p>
      )}
    </div>
  );

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveSummary}
      </div>

      {/* Desktop inline collapsible playground */}
      <section
        aria-label="What-if playground"
        className="hidden lg:block rounded-2xl border border-[#D5DEEC] bg-[#FCF9F0] p-4 sm:p-5 shadow-[0_6px_22px_rgba(45,42,30,0.05)] text-left"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#E2EAF7] text-[#385393]">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 style={serifFont} className="text-lg font-bold text-[#262A27]">
                  Explore what changes
                </h2>
                <span className="rounded-full bg-[#EFEAD8] border border-[#D8D1BE] px-2.5 py-0.5 text-[11px] font-semibold text-[#4C5248]">
                  Just playing, nothing is saved
                </span>
              </div>
              <p className="text-xs text-[#5E645A]">
                Slide any input to see how your cards, hero, and charts move together. Summary notes and tips stay on your recorded numbers.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasAnyChange && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1.5 text-xs font-semibold text-[#223564] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset all</span>
              </button>
            )}
            <button
              type="button"
              aria-expanded={desktopOpen}
              onClick={() => setDesktopOpen((v) => !v)}
              className={cn(
                "inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]",
                desktopOpen
                  ? "bg-[#3F63A8] text-white"
                  : "bg-[#E2EAF7] text-[#223564] hover:bg-[#D4E0F4]"
              )}
            >
              <span>{desktopOpen ? "Hide sliders" : "Open playground"}</span>
            </button>
          </div>
        </div>

        {desktopOpen && <div className="mt-4 pt-4 border-t border-[#E4DEC9]">{renderSliders("desktop-whatif")}</div>}
      </section>

      {/* Mobile compact bottom bar + non-blocking bottom sheet (keeps cards above visible) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-3 pointer-events-none">
        <div className="mx-auto max-w-lg pointer-events-auto rounded-2xl border border-[#C7D3E8] bg-[#FCF9F0]/95 backdrop-blur-md shadow-[0_-6px_28px_rgba(31,43,28,0.16)] overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
            <button
              type="button"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex min-h-[40px] items-center gap-2 text-xs font-bold text-[#223564] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] rounded-lg px-1"
            >
              <SlidersHorizontal className="h-4 w-4 text-[#3F63A8]" aria-hidden="true" />
              <span>{mobileOpen ? "Hide playground" : "Explore what-if"}</span>
              {hasAnyChange && (
                <span className="rounded-full bg-[#3F63A8] text-white px-2 py-0.5 text-[10px]">
                  Playing
                </span>
              )}
            </button>

            <div className="flex items-center gap-1.5">
              {hasAnyChange && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-2.5 py-1 text-[11px] font-semibold text-[#223564]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
              {mobileOpen && (
                <button
                  type="button"
                  aria-label="Close playground"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4F554D] hover:bg-[#EFEAD8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-[#E4DEC9] px-3.5 py-3 max-h-[42vh] overflow-y-auto space-y-2.5">
              <p className="text-[11px] font-medium text-[#5E645A]">
                Just playing, nothing is saved — watch cards above update live.
              </p>
              {renderSliders("mobile-whatif")}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default WhatIfPlayground;
