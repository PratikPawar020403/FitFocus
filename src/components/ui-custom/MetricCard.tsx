import React, { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber, HealthStatus } from "@/lib/utils";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import {
  getHasAnimatedDashboardOnce,
  isPlainNumericDisplay,
  prefersReducedMotion,
  useCountUpNumber,
} from "@/hooks/useCountUp";
import {
  DashboardMetricId,
  getMetricExplainer,
  MetricExplainerContext,
} from "@/data/metricExplainers";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleDot,
  GitCompareArrows,
  Leaf,
  LucideIcon,
  TrendingUp,
} from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type MetricCategory =
  | "body-composition"
  | "cardiovascular"
  | "metabolism"
  | "lifestyle";

export interface MetricRange {
  min: number;
  max: number;
  optimalStart: number;
  optimalEnd: number;
  numericValue: number;
}

interface MetricCardProps {
  metricId: DashboardMetricId;
  explainerContext?: MetricExplainerContext;
  title: string;
  value: number | string;
  icon: LucideIcon;
  unit?: string;
  status?: HealthStatus;
  statusLabel?: string;
  category?: MetricCategory;
  description?: string;
  range?: MetricRange;
  progress?: number;
  className?: string;
  onClick?: () => void;
  tooltipText?: string;
  decimals?: number;
  isExpanded?: boolean;
  onToggleExpand?: (metricId: DashboardMetricId) => void;
  detailsPanelId?: string;
  isPlaying?: boolean;
  isPinned?: boolean;
  onTogglePin?: (metricId: DashboardMetricId) => void;
}

const categoryThemes: Record<
  MetricCategory,
  {
    blobBg: string;
    iconColor: string;
    valueColor: string;
    border: string;
    hoverBorder: string;
    focusRing: string;
    accentDot: string;
  }
> = {
  "body-composition": {
    blobBg: "bg-[#E9F1D8]",
    iconColor: "text-[#4A6623]",
    valueColor: "text-[#25472F]",
    border: "border-[#DCE2CE]",
    hoverBorder: "hover:border-[#8BA85A]",
    focusRing: "focus-visible:ring-[#4A6623]",
    accentDot: "bg-[#5D7E30]",
  },
  cardiovascular: {
    blobBg: "bg-[#F8E2DA]",
    iconColor: "text-[#B14E2F]",
    valueColor: "text-[#7A3018]",
    border: "border-[#E9D8CE]",
    hoverBorder: "hover:border-[#C96D4B]",
    focusRing: "focus-visible:ring-[#B14E2F]",
    accentDot: "bg-[#C96D4B]",
  },
  metabolism: {
    blobBg: "bg-[#FCEEC8]",
    iconColor: "text-[#9A6A09]",
    valueColor: "text-[#684505]",
    border: "border-[#EAE0C8]",
    hoverBorder: "hover:border-[#E2A92C]",
    focusRing: "focus-visible:ring-[#9A6A09]",
    accentDot: "bg-[#D99B1C]",
  },
  lifestyle: {
    blobBg: "bg-[#E2EAF7]",
    iconColor: "text-[#385393]",
    valueColor: "text-[#223564]",
    border: "border-[#D5DEEC]",
    hoverBorder: "hover:border-[#5D7EC4]",
    focusRing: "focus-visible:ring-[#385393]",
    accentDot: "bg-[#4967AC]",
  },
};

const statusMeta = CLINICAL_STATUS_META;

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const clampPercent = (val: number, min: number, max: number) => {
  if (max <= min) return 50;
  return Math.max(3, Math.min(97, ((val - min) / (max - min)) * 100));
};

const MetricCard: React.FC<MetricCardProps> = ({
  metricId,
  explainerContext,
  title,
  value,
  icon: Icon,
  unit = "",
  status = "neutral",
  statusLabel,
  category = "body-composition",
  description = "",
  range,
  progress,
  className = "",
  onClick,
  tooltipText,
  decimals = 1,
  isExpanded: controlledExpanded,
  onToggleExpand,
  detailsPanelId,
  isPlaying = false,
  isPinned = false,
  onTogglePin,
}) => {
  const theme = categoryThemes[category];
  const meta = statusMeta[status] || statusMeta.neutral;
  const resolvedLabel = statusLabel || meta.label;
  const displayValue =
    typeof value === "number" ? formatNumber(value, decimals) : value;
  const numericTarget =
    typeof value === "number"
      ? value
      : isPlainNumericDisplay(value)
        ? Number(String(value).replace(/,/g, ""))
        : NaN;
  const canCountUp =
    typeof value === "number"
      ? Number.isFinite(value)
      : isPlainNumericDisplay(value);
  const { value: countedValue, isAnimating } = useCountUpNumber(
    Number.isFinite(numericTarget) ? numericTarget : 0,
    { decimals, enabled: canCountUp }
  );
  const animatedText = canCountUp
    ? typeof value === "number"
      ? formatNumber(countedValue, decimals)
      : countedValue.toLocaleString("en-US", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
    : displayValue;

  const [settled, setSettled] = useState(
    () => getHasAnimatedDashboardOnce() || prefersReducedMotion()
  );
  const [localExpanded, setLocalExpanded] = useState(false);
  const fallbackPanelId = useId();
  const isControlled = typeof onToggleExpand === "function";
  const expanded = isControlled ? Boolean(controlledExpanded) : localExpanded;
  const panelId = detailsPanelId || fallbackPanelId;
  const explainer = getMetricExplainer(metricId, explainerContext);

  useEffect(() => {
    if (!range) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettled(true);
      return;
    }
    const raf = window.requestAnimationFrame(() => setSettled(true));
    return () => window.cancelAnimationFrame(raf);
  }, [range]);

  const renderStatusIcon = () => {
    if (status === "optimal") return <Leaf className="h-3 w-3 shrink-0" aria-hidden="true" />;
    if (status === "risk") return <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />;
    if (resolvedLabel === "Building")
      return <TrendingUp className="h-3 w-3 shrink-0" aria-hidden="true" />;
    return <CircleDot className="h-3 w-3 shrink-0" aria-hidden="true" />;
  };

  let markerPct = 50;
  let optLeftPct = 25;
  let optWidthPct = 40;
  if (range) {
    markerPct = clampPercent(range.numericValue, range.min, range.max);
    const left = Math.max(0, Math.min(100, ((range.optimalStart - range.min) / (range.max - range.min)) * 100));
    const right = Math.max(left, Math.min(100, ((range.optimalEnd - range.min) / (range.max - range.min)) * 100));
    optLeftPct = left;
    optWidthPct = Math.max(6, right - left);
  }

  return (
    <Card
      className={cn(
        "group relative overflow-hidden bg-[#FCF9F0] text-[#262A27] rounded-2xl border shadow-[0_6px_22px_rgba(45,42,30,0.05)] transition-all duration-300 ease-out motion-reduce:transition-none text-left h-full",
        isPlaying ? "border-dashed border-[#4967AC]" : theme.border,
        expanded && "ring-2 ring-[#4A6623]/40 border-[#4A6623]",
        onClick &&
          cn(
            "hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:shadow-[0_12px_28px_rgba(45,42,30,0.09)]",
            theme.hoverBorder
          ),
        className
      )}
    >
      {/* Subtle warm paper grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(#2d2a1e 0.65px, transparent 0.65px)",
          backgroundSize: "10px 10px",
        }}
      />

      <CardContent className="relative p-4 sm:p-5 flex flex-col gap-3">
        {/* Main clickable card body (opens calculator) — kept separate from the expand button */}
        <div
          onClick={onClick}
          role={onClick ? "button" : undefined}
          tabIndex={onClick ? 0 : undefined}
          onKeyDown={(e) => {
            if (onClick && (e.key === "Enter" || e.key === " ")) {
              e.preventDefault();
              onClick();
            }
          }}
          className={cn(
            "flex flex-col gap-3.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF5E4]",
            onClick && "cursor-pointer",
            theme.focusRing
          )}
        >
        {/* Top Row: Title + Pale organic icon blob */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 pt-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span
                className={cn("h-2 w-2 rounded-full shrink-0", theme.accentDot)}
                aria-hidden="true"
              />
              <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B6056] truncate">
                {title}
              </h3>
              {isPlaying && (
                <span className="inline-flex items-center rounded-full bg-[#E2EAF7] border border-[#B4C5E4] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.04em] text-[#223564]">
                  Playing
                </span>
              )}
            </div>
            {description && (
              <p className="text-xs text-[#6B7066] mt-0.5 truncate">
                {description}
              </p>
            )}
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <div
                style={{ borderRadius: "46% 54% 50% 50% / 52% 46% 54% 48%" }}
                className={cn(
                  "flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                  theme.blobBg,
                  theme.iconColor
                )}
              >
                <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px]" aria-hidden="true" />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{tooltipText || title}</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Middle Row: Serif Value + Status Pill (wraps cleanly below value when long) */}
        <div className="flex items-baseline justify-between gap-2 flex-wrap">
          <div className="flex items-baseline gap-1.5 shrink-0">
            <span
              style={serifFont}
              className={cn(
                "relative inline-grid text-[1.7rem] sm:text-[1.9rem] font-bold leading-none tabular-nums tracking-[-0.02em]",
                theme.valueColor
              )}
            >
              {/* Reserve final width so count-up causes zero layout shift */}
              <span className="invisible col-start-1 row-start-1" aria-hidden="true">
                {displayValue}
              </span>
              <span className="sr-only">{displayValue}</span>
              <span className="col-start-1 row-start-1" aria-hidden="true">
                {isAnimating ? animatedText : displayValue}
              </span>
            </span>
            {unit && (
              <span className="text-xs sm:text-sm font-medium text-[#6B7066]">
                {unit}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 min-w-0 max-w-full">
            {status !== "neutral" && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border max-w-full",
                  meta.pillClass
                )}
              >
                {renderStatusIcon()}
                <span className="leading-tight">{resolvedLabel}</span>
              </span>
            )}
            {onClick && (
              <ArrowUpRight
                className="h-4 w-4 shrink-0 text-[#7B8075] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#262A27] motion-reduce:transition-none"
                aria-hidden="true"
              />
            )}
          </div>
        </div>

        {/* Bottom: "Where you sit" horizontal range bar (only when thresholds exist) */}
        {range ? (
          <div className="pt-1 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#6B7066]">
              <span>Where you sit</span>
              <span className="tabular-nums opacity-80">
                {range.optimalStart}–{range.optimalEnd}
                {unit ? ` ${unit}` : ""}
              </span>
            </div>
            <div
              role="img"
              aria-label={`${title}: ${displayValue}${unit ? ` ${unit}` : ""}, usual range ${range.optimalStart} to ${range.optimalEnd}${unit ? ` ${unit}` : ""}, status ${resolvedLabel}`}
              className="relative h-2 rounded-full bg-[#ECE6D4] overflow-visible"
            >
              <div
                aria-hidden="true"
                className="absolute inset-y-0 rounded-full bg-[#C8DCA4]/85"
                style={{
                  left: `${optLeftPct}%`,
                  width: `${optWidthPct}%`,
                }}
              />
              <div
                aria-hidden="true"
                className={cn(
                  "absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full border-2 border-[#FCF9F0] shadow-sm transition-all duration-500 ease-out motion-reduce:transition-none",
                  meta.markerClass
                )}
                style={{
                  left: `calc(${settled ? markerPct : 6}% - 7px)`,
                }}
              />
            </div>
          </div>
        ) : progress !== undefined ? (
          <div className="pt-1">
            <div className="h-1.5 rounded-full w-full overflow-hidden bg-[#ECE6D4]">
              <div
                className={cn("h-full rounded-full transition-all duration-500", meta.markerClass)}
                style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
          </div>
        ) : null}
        </div>

        {/* Separate "More about this" + "Pin to compare" controls (sibling to card body, never nested) */}
        <div className="pt-2 border-t border-[#ECE6D4]/80 flex items-center justify-between gap-2">
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={panelId}
            onClick={() => {
              if (isControlled && onToggleExpand) {
                onToggleExpand(metricId);
              } else {
                setLocalExpanded((v) => !v);
              }
            }}
            className={cn(
              "flex-1 flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-xs font-semibold text-[#4F554D] hover:text-[#262A27] hover:bg-[#FAF5E4]/80 transition-colors focus-visible:outline-none focus-visible:ring-2",
              theme.focusRing
            )}
          >
            <span>More about this</span>
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none",
                expanded && "rotate-180"
              )}
              aria-hidden="true"
            />
          </button>

          {onTogglePin && (
            <button
              type="button"
              aria-pressed={isPinned}
              aria-label={
                isPinned
                  ? `Pinned: unpin ${title} from compare`
                  : `Compare: pin ${title} to compare`
              }
              onClick={() => onTogglePin(metricId)}
              className={cn(
                "shrink-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]",
                isPinned
                  ? "bg-[#3F63A8] border-[#3F63A8] text-white"
                  : "bg-[#FAF5E4] border-[#D8D1BE] text-[#4F554D] hover:border-[#3F63A8] hover:text-[#223564]"
              )}
            >
              <GitCompareArrows className="h-3 w-3" aria-hidden="true" />
              <span>{isPinned ? "Pinned" : "Compare"}</span>
            </button>
          )}
        </div>

        {!isControlled && (
            <div
              id={panelId}
              hidden={!expanded}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none",
                expanded ? "grid-rows-[1fr] opacity-100 mt-2.5" : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <div className="space-y-2 rounded-xl bg-[#FAF5E4]/85 border border-[#E4DEC9] p-3 text-xs leading-relaxed text-[#353B34]">
                  <p>
                    <strong className="font-semibold text-[#262A27]">How it works:</strong>{" "}
                    {explainer.formulaPlain}
                  </p>
                  <p>
                    <strong className="font-semibold text-[#262A27]">Usual range:</strong>{" "}
                    {explainer.usualRange}
                  </p>
                  <p>
                    <strong className="font-semibold text-[#262A27]">What moves it:</strong>{" "}
                    {explainer.whatMovesIt}
                  </p>
                  <p>
                    <strong className="font-semibold text-[#262A27]">How to measure:</strong>{" "}
                    {explainer.howToMeasure}
                  </p>
                  <p className="text-[#2F4A2C] font-medium">
                    Pip: {explainer.pipLine}
                  </p>
                  <div className="pt-1">
                    <Link
                      to={explainer.calculatorTo}
                      className="inline-flex items-center gap-1 font-semibold text-[#223564] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] rounded px-0.5"
                    >
                      <span>Open calculator</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MetricCard;
