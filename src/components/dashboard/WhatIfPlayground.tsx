import React, { useEffect, useState } from "react";
import { ChevronUp, RotateCcw, SlidersHorizontal, X } from "lucide-react";
import {
  SliderAvailability,
  WhatIfOverrides,
  WhatMovedItem,
} from "@/utils/calculators/whatIfPlayground";
import { UserMetrics } from "@/utils/storage";
import {
  convertLengthForDisplay,
  convertLengthToMetric,
  convertWeightForDisplay,
  convertWeightToMetric,
  UnitSystem,
} from "@/utils/calculators/units";
import { cn } from "@/lib/utils";

interface WhatIfPlaygroundProps {
  availability: SliderAvailability;
  overrides: WhatIfOverrides;
  onChangeOverrides: (next: WhatIfOverrides) => void;
  onReset: () => void;
  hasAnyChange: boolean;
  exploredLowWeightGuard: boolean;
  effectiveMetrics: UserMetrics;
  whatMoved: WhatMovedItem[];
  unitSystem?: UnitSystem;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

export const WhatIfPlayground: React.FC<WhatIfPlaygroundProps> = ({
  availability,
  overrides,
  onChangeOverrides,
  onReset,
  hasAnyChange,
  exploredLowWeightGuard,
  effectiveMetrics,
  whatMoved,
  unitSystem = "metric",
}) => {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [liveSummary, setLiveSummary] = useState("");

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

  const renderCompactSliders = (idPrefix: string, isMobile: boolean) => (
    <div
      className={cn(
        "grid gap-2.5",
        isMobile ? "grid-cols-2" : "grid-cols-4"
      )}
    >
      {availability.showWeight && availability.weightRange && (() => {
        const r = availability.weightRange;
        const valKg = overrides.weightKg ?? r.recorded;
        const displayVal = convertWeightForDisplay(valKg, unitSystem);
        const minDisp = convertWeightForDisplay(r.min, unitSystem);
        const maxDisp = convertWeightForDisplay(r.max, unitSystem);
        const stepDisp = unitSystem === "imperial" ? 0.5 : r.step;
        const unitLabel = unitSystem === "imperial" ? "lb" : "kg";
        return (
          <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/90 px-2.5 py-2 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <label htmlFor={`${idPrefix}-weight`} className="font-bold text-[#262A27]">
                Weight
              </label>
              <span className="font-semibold tabular-nums text-[#223564]">
                {displayVal.toFixed(1)} {unitLabel}
              </span>
            </div>
            <input
              id={`${idPrefix}-weight`}
              type="range"
              min={Number(minDisp.toFixed(1))}
              max={Number(maxDisp.toFixed(1))}
              step={stepDisp}
              value={Number(displayVal.toFixed(1))}
              aria-valuetext={`${displayVal.toFixed(1)} ${unitLabel}`}
              onChange={(e) =>
                onChangeOverrides({
                  ...overrides,
                  weightKg: convertWeightToMetric(Number(e.target.value), unitSystem),
                })
              }
              className="w-full accent-[#3F63A8] cursor-pointer h-5"
            />
          </div>
        );
      })()}

      {availability.showWaist && availability.waistRange && (() => {
        const r = availability.waistRange;
        const valCm = overrides.waistWhoCm ?? r.recorded;
        const displayVal = convertLengthForDisplay(valCm, unitSystem);
        const minDisp = convertLengthForDisplay(r.min, unitSystem);
        const maxDisp = convertLengthForDisplay(r.max, unitSystem);
        const stepDisp = unitSystem === "imperial" ? 0.1 : r.step;
        const unitLabel = unitSystem === "imperial" ? "in" : "cm";
        return (
          <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/90 px-2.5 py-2 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <label htmlFor={`${idPrefix}-waist`} className="font-bold text-[#262A27]">
                Waist
              </label>
              <span className="font-semibold tabular-nums text-[#223564]">
                {displayVal.toFixed(1)} {unitLabel}
              </span>
            </div>
            <input
              id={`${idPrefix}-waist`}
              type="range"
              min={Number(minDisp.toFixed(1))}
              max={Number(maxDisp.toFixed(1))}
              step={stepDisp}
              value={Number(displayVal.toFixed(1))}
              aria-valuetext={`${displayVal.toFixed(1)} ${unitLabel}`}
              onChange={(e) =>
                onChangeOverrides({
                  ...overrides,
                  waistWhoCm: convertLengthToMetric(Number(e.target.value), unitSystem),
                })
              }
              className="w-full accent-[#3F63A8] cursor-pointer h-5"
            />
          </div>
        );
      })()}

      {availability.showSteps && availability.stepsRange && (() => {
        const r = availability.stepsRange;
        const val = overrides.dailySteps ?? r.recorded;
        return (
          <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/90 px-2.5 py-2 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <label htmlFor={`${idPrefix}-steps`} className="font-bold text-[#262A27]">
                Steps
              </label>
              <span className="font-semibold tabular-nums text-[#223564]">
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
              className="w-full accent-[#3F63A8] cursor-pointer h-5"
            />
          </div>
        );
      })()}

      {availability.showSleep && availability.sleepRange && (() => {
        const r = availability.sleepRange;
        const val = overrides.sleepHours ?? r.recorded;
        return (
          <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/90 px-2.5 py-2 space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px]">
              <label htmlFor={`${idPrefix}-sleep`} className="font-bold text-[#262A27]">
                Sleep
              </label>
              <span className="font-semibold tabular-nums text-[#223564]">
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
              className="w-full accent-[#3F63A8] cursor-pointer h-5"
            />
          </div>
        );
      })()}
    </div>
  );

  const renderWhatMovedStrip = () => {
    if (whatMoved.length === 0) return null;
    return (
      <div
        role="region"
        tabIndex={0}
        aria-label="What moved"
        className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-0.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
      >
        <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5E645A] shrink-0 mr-1">
          What moved:
        </span>
        {whatMoved.map((item) => (
          <span
            key={item.key}
            className="inline-flex items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#EFEAD8] px-2.5 py-0.5 text-[11px] font-medium text-[#262A27] tabular-nums shrink-0"
          >
            <span className="font-bold">{item.label}</span>
            <span>
              {item.recordedText} → {item.effectiveText}
            </span>
            <span className="text-[#4F554D]">({item.deltaText})</span>
          </span>
        ))}
      </div>
    );
  };

  return (
    <>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveSummary}
      </div>

      {/* Desktop compact collapsible & sticky playground */}
      <section
        aria-label="What-if playground"
        className={cn(
          "hidden lg:block rounded-2xl border border-[#D5DEEC] bg-[#FCF9F0]/95 backdrop-blur-sm px-4 py-3 shadow-[0_6px_22px_rgba(45,42,30,0.06)] text-left",
          desktopOpen && "lg:sticky lg:top-20 lg:z-30"
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E2EAF7] text-[#385393]">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            </span>
            <h2 style={serifFont} className="text-base font-bold text-[#262A27]">
              Explore what changes
            </h2>
            <span className="rounded-full bg-[#EFEAD8] border border-[#D8D1BE] px-2.5 py-0.5 text-[11px] font-semibold text-[#4C5248]">
              Just playing, nothing is saved
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasAnyChange && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3 py-1 text-xs font-semibold text-[#223564] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Reset all</span>
              </button>
            )}
            <button
              type="button"
              aria-expanded={desktopOpen}
              onClick={() => setDesktopOpen((v) => !v)}
              className={cn(
                "inline-flex min-h-[34px] items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]",
                desktopOpen
                  ? "bg-[#3F63A8] text-white"
                  : "bg-[#E2EAF7] text-[#223564] hover:bg-[#D4E0F4]"
              )}
            >
              {desktopOpen ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Collapse</span>
                </>
              ) : (
                <span>Open playground</span>
              )}
            </button>
          </div>
        </div>

        {desktopOpen && (
          <div className="mt-2.5 pt-2.5 border-t border-[#E4DEC9] space-y-2">
            {renderCompactSliders("desktop-whatif", false)}
            {renderWhatMovedStrip()}
            {exploredLowWeightGuard && (
              <p className="text-[11px] text-[#664405]">
                There's no need to push these numbers lower — these ranges are only here for calm curiosity. Talking to a clinician or someone you trust can help.
              </p>
            )}
          </div>
        )}
      </section>

      {/* Mobile compact bottom bar + peek sheet (cards above stay visible) */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pb-2.5 pointer-events-none">
        <div className="mx-auto max-w-lg pointer-events-auto rounded-2xl border border-[#C7D3E8] bg-[#FCF9F0]/95 backdrop-blur-md shadow-[0_-6px_28px_rgba(31,43,28,0.16)] overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <button
              type="button"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex min-h-[38px] items-center gap-2 text-xs font-bold text-[#223564] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] rounded-lg px-1"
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
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-2.5 py-1 text-[11px] font-semibold text-[#223564]"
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
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4F554D] hover:bg-[#EFEAD8]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {mobileOpen && (
            <div className="border-t border-[#E4DEC9] px-3 py-2.5 max-h-[36vh] overflow-y-auto space-y-2">
              {renderCompactSliders("mobile-whatif", true)}
              {renderWhatMovedStrip()}
              {exploredLowWeightGuard && (
                <p className="text-[11px] text-[#664405]">
                  There's no need to push these numbers lower — these ranges are only here for calm curiosity. Talking to a clinician or someone you trust can help.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default WhatIfPlayground;
