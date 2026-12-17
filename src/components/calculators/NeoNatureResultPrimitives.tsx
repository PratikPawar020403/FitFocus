import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertCircle, ArrowRight, Check, CircleDot, Leaf } from "lucide-react";
import { cn, HealthStatus } from "@/lib/utils";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import {
  ActiveCalculatorCategory,
  CALCULATOR_CATEGORY_THEMES,
} from "@/components/calculators/calculatorTheme";

export const STATUS_PILL_META = CLINICAL_STATUS_META;

export const StatusPill: React.FC<{
  status: HealthStatus;
  labelOverride?: string;
}> = ({ status, labelOverride }) => {
  const meta = STATUS_PILL_META[status] || STATUS_PILL_META.neutral;
  const Icon =
    status === "optimal" ? Leaf : status === "risk" ? AlertCircle : CircleDot;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border whitespace-normal text-left",
        meta.pillClass
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{labelOverride || meta.label}</span>
    </span>
  );
};

export const NeoNatureCard: React.FC<{
  categoryId: ActiveCalculatorCategory;
  className?: string;
  children: React.ReactNode;
}> = ({ categoryId, className, children }) => {
  const theme = CALCULATOR_CATEGORY_THEMES[categoryId];
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border bg-[#FCF9F0] shadow-[0_6px_24px_rgba(45,42,30,0.06)] text-left",
        theme.border,
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(#2d2a1e 0.65px, transparent 0.65px)",
          backgroundSize: "10px 10px",
        }}
      />
      <div className="relative">{children}</div>
    </div>
  );
};

export const NeoNatureNote: React.FC<{
  title: string;
  children: React.ReactNode;
  tone?: "optimal" | "warning" | "risk" | "category";
  categoryId?: ActiveCalculatorCategory;
}> = ({ title, children, tone = "category", categoryId = "body-composition" }) => {
  const catTheme = CALCULATOR_CATEGORY_THEMES[categoryId];

  const toneClasses =
    tone === "optimal"
      ? "bg-[#F4F8EC] border-[#D8E5C0] border-l-[#6E8E3B] text-[#2B4612]"
      : tone === "warning"
        ? "bg-[#FDF6E4] border-[#ECDAA8] border-l-[#D99B1C] text-[#664405]"
        : tone === "risk"
          ? "bg-[#FBF0EB] border-[#E8C8BC] border-l-[#C96D4B] text-[#782E16]"
          : cn(catTheme.noteBg, catTheme.noteBorder, catTheme.noteLeftBorder, "text-[#262A27]");

  const Icon =
    tone === "risk" ? AlertCircle : tone === "warning" ? CircleDot : Leaf;

  return (
    <div
      className={cn(
        "rounded-xl border border-l-4 p-4 text-left",
        toneClasses
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="space-y-1 min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
            {children}
          </p>
        </div>
      </div>
    </div>
  );
};

export const StaleResultBanner: React.FC<{ visible: boolean }> = ({
  visible,
}) => {
  if (!visible) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-xl border border-[#E4C472] bg-[#FDF6E4] px-3.5 py-2.5 text-xs font-medium text-[#664405]"
    >
      <CircleDot className="h-3.5 w-3.5 shrink-0 text-[#A37008]" aria-hidden="true" />
      <span>Inputs changed. Press Calculate to update.</span>
    </div>
  );
};

export function scrollAndFocusResults(
  resultsContainerRef: React.RefObject<HTMLDivElement>,
  resultHeadingRef: React.RefObject<HTMLHeadingElement>
) {
  if (typeof window === "undefined") return;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isMobileOrTablet = window.innerWidth < 1024;
  window.requestAnimationFrame(() => {
    if (isMobileOrTablet && resultsContainerRef.current) {
      resultsContainerRef.current.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
    resultHeadingRef.current?.focus({ preventScroll: true });
  });
}

export const SavedToDashboardBadge: React.FC<{
  visible: boolean;
}> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DCE2CE] bg-[#F5F2E4] px-3.5 py-2.5 text-xs text-[#4F554D] transition-opacity duration-300 motion-reduce:transition-none"
    >
      <span className="inline-flex items-center gap-1.5 font-medium text-[#3B5719]">
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Saved to your dashboard</span>
      </span>
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1 font-semibold text-[#3B5719] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] rounded-sm"
      >
        <span>View Dashboard</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
};

export const ScaleRangeBar: React.FC<{
  value: number;
  min: number;
  max: number;
  optimalStart: number;
  optimalEnd: number;
  status: HealthStatus;
  unit?: string;
  uncertaintyMargin?: number;
  heroMarker?: { value: number; label: string };
  segments?: { label: string; range: string }[];
}> = ({
  value,
  min,
  max,
  optimalStart,
  optimalEnd,
  status,
  unit = "",
  uncertaintyMargin,
  heroMarker,
  segments,
}) => {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettled(true);
      return;
    }
    setSettled(false);
    const raf = window.requestAnimationFrame(() => setSettled(true));
    return () => window.cancelAnimationFrame(raf);
  }, [value]);

  const span = Math.max(0.001, max - min);
  const meta = STATUS_PILL_META[status] || STATUS_PILL_META.neutral;
  const clampedPct = Math.max(3, Math.min(97, ((value - min) / span) * 100));
  const optLeft = Math.max(0, Math.min(100, ((optimalStart - min) / span) * 100));
  const optRight = Math.max(
    optLeft,
    Math.min(100, ((optimalEnd - min) / span) * 100)
  );
  const uncertaintyHalfPct =
    typeof uncertaintyMargin === "number" && uncertaintyMargin > 0
      ? Math.min(25, (uncertaintyMargin / span) * 100)
      : 0;
  const heroPct = heroMarker
    ? Math.max(4, Math.min(96, ((heroMarker.value - min) / span) * 100))
    : null;

  return (
    <div className="space-y-2.5 text-left">
      <div className="flex items-center justify-between text-xs text-[#5E645A]">
        <span>Where you sit</span>
        <span className="tabular-nums font-medium">
          Usual range: {optimalStart}–{optimalEnd}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>

      <div
        className="relative h-3 rounded-full overflow-visible"
        style={{
          background:
            "linear-gradient(90deg, #E8DFC5 0%, #D9E5C1 28%, #C8DCA4 50%, #F2DBA0 76%, #E3B6A6 100%)",
        }}
      >
        <div
          className="absolute inset-y-0 rounded-full bg-[#8BAE52]/35 border border-[#7B9949]/30"
          style={{
            left: `${optLeft}%`,
            width: `${Math.max(6, optRight - optLeft)}%`,
          }}
        />
        {uncertaintyHalfPct > 0 && (
          <div
            aria-hidden="true"
            className="absolute inset-y-0 rounded-full bg-[#25472F]/20 transition-all duration-500 ease-out motion-reduce:transition-none"
            style={{
              left: `${Math.max(0, (settled ? clampedPct : 6) - uncertaintyHalfPct)}%`,
              width: `${Math.min(100, uncertaintyHalfPct * 2)}%`,
            }}
          />
        )}
        {heroPct !== null && heroMarker && (
          <div
            aria-hidden="true"
            className="absolute -top-1.5 -bottom-1.5 w-0.5 bg-[#25472F]"
            style={{ left: `${heroPct}%` }}
          >
            <span className="absolute -top-4 -translate-x-1/2 rounded bg-[#25472F] px-1.5 py-0.5 text-[10px] font-bold text-[#FAF5E4] tabular-nums">
              {heroMarker.label}
            </span>
          </div>
        )}
        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full border-2 border-[#FCF9F0] shadow-sm transition-all duration-500 ease-out motion-reduce:transition-none",
            meta.markerClass
          )}
          style={{
            left: `calc(${settled ? clampedPct : 6}% - 8px)`,
          }}
        />
      </div>

      {segments && segments.length > 0 && (
        <div
          className="grid gap-1 pt-0.5 text-[11px] text-[#5E645A]"
          style={{ gridTemplateColumns: `repeat(${segments.length}, minmax(0, 1fr))` }}
        >
          {segments.map((seg, i) => (
            <div
              key={seg.label}
              className={cn(
                i === 0
                  ? "text-left"
                  : i === segments.length - 1
                    ? "text-right"
                    : "text-center"
              )}
            >
              <span className="block font-semibold text-[#353B34]">{seg.label}</span>
              <span className="tabular-nums">{seg.range}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
