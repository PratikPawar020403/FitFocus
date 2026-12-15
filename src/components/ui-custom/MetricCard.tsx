import React, { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber, HealthStatus } from "@/lib/utils";
import {
  AlertCircle,
  ArrowUpRight,
  CircleDot,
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

const statusMeta: Record<
  HealthStatus,
  {
    label: string;
    pillClass: string;
    markerClass: string;
  }
> = {
  optimal: {
    label: "In range",
    pillClass: "bg-[#E5EFD5] text-[#2B4612] border-[#C4D8A2]",
    markerClass: "bg-[#4E6E24]",
  },
  warning: {
    label: "Worth a look",
    pillClass: "bg-[#FBEAC0] text-[#664405] border-[#E4C472]",
    markerClass: "bg-[#C48B14]",
  },
  risk: {
    label: "Needs care",
    pillClass: "bg-[#F7DFD6] text-[#782E16] border-[#DDB09F]",
    markerClass: "bg-[#B95232]",
  },
  neutral: {
    label: "Tracked",
    pillClass: "bg-[#EFEAD8] text-[#4C5248] border-[#D8D1BE]",
    markerClass: "bg-[#656B5E]",
  },
};

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const clampPercent = (val: number, min: number, max: number) => {
  if (max <= min) return 50;
  return Math.max(3, Math.min(97, ((val - min) / (max - min)) * 100));
};

const MetricCard: React.FC<MetricCardProps> = ({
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
}) => {
  const theme = categoryThemes[category];
  const meta = statusMeta[status] || statusMeta.neutral;
  const resolvedLabel = statusLabel || meta.label;
  const displayValue =
    typeof value === "number" ? formatNumber(value, decimals) : value;

  const [settled, setSettled] = useState(false);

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
        "group relative overflow-hidden bg-[#FCF9F0] text-[#262A27] rounded-2xl border shadow-[0_6px_22px_rgba(45,42,30,0.05)] transition-all duration-300 ease-out motion-reduce:transition-none text-left",
        theme.border,
        onClick &&
          cn(
            "cursor-pointer hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 hover:shadow-[0_12px_28px_rgba(45,42,30,0.09)]",
            theme.hoverBorder,
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF5E4]",
            theme.focusRing
          ),
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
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

      <CardContent className="relative p-4 sm:p-5 flex flex-col justify-between h-full gap-3.5">
        {/* Top Row: Title + Pale organic icon blob */}
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0 pt-0.5">
            <div className="flex items-center gap-1.5">
              <span
                className={cn("h-2 w-2 rounded-full shrink-0", theme.accentDot)}
                aria-hidden="true"
              />
              <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5B6056] truncate">
                {title}
              </h3>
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

        {/* Middle Row: Serif Value + Status Pill on one compact row */}
        <div className="flex items-baseline justify-between gap-2 flex-wrap sm:flex-nowrap">
          <div className="flex items-baseline gap-1.5 min-w-0">
            <span
              style={serifFont}
              className={cn(
                "text-[1.7rem] sm:text-[1.9rem] font-bold leading-none tabular-nums tracking-[-0.02em]",
                theme.valueColor
              )}
            >
              {displayValue}
            </span>
            {unit && (
              <span className="text-xs sm:text-sm font-medium text-[#6B7066]">
                {unit}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {status !== "neutral" && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full border",
                  meta.pillClass
                )}
              >
                {renderStatusIcon()}
                <span>{resolvedLabel}</span>
              </span>
            )}
            {onClick && (
              <ArrowUpRight
                className="h-4 w-4 text-[#7B8075] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#262A27] motion-reduce:transition-none"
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
            <div className="relative h-2 rounded-full bg-[#ECE6D4] overflow-visible">
              <div
                className="absolute inset-y-0 rounded-full bg-[#C8DCA4]/85"
                style={{
                  left: `${optLeftPct}%`,
                  width: `${optWidthPct}%`,
                }}
              />
              <div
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
      </CardContent>
    </Card>
  );
};

export default MetricCard;
