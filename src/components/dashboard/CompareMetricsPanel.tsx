import React from "react";
import { GitCompareArrows, X } from "lucide-react";
import { DashboardMetricItem } from "@/utils/calculators/dashboardViews";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import { cn } from "@/lib/utils";

interface CompareMetricsPanelProps {
  pinnedItems: DashboardMetricItem[];
  onUnpin: (metricId: DashboardMetricItem["metricId"]) => void;
  onClearAll: () => void;
  announcement: string;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

export const CompareMetricsPanel: React.FC<CompareMetricsPanelProps> = ({
  pinnedItems,
  onUnpin,
  onClearAll,
  announcement,
}) => {
  if (pinnedItems.length === 0) return null;

  const first = pinnedItems[0];
  const second = pinnedItems[1];

  return (
    <section
      aria-label="Compare pinned metrics"
      className="rounded-2xl border border-[#B4C5E4] bg-[#FCF9F0] p-4 sm:p-5 shadow-[0_8px_24px_rgba(45,42,30,0.06)] space-y-4 text-left"
    >
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#E2EAF7] text-[#223564]">
            <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 style={serifFont} className="text-base sm:text-lg font-bold text-[#262A27]">
              Compare side by side
            </h2>
            <p className="text-xs text-[#5E645A]">
              {pinnedItems.length === 1
                ? "Pin one more card to place two measures side by side. Pinning a third replaces the oldest."
                : "Showing two recorded positions side by side. Pinning a third replaces the oldest."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3 py-1 text-xs font-semibold text-[#4F554D] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear compare</span>
        </button>
      </div>

      {/* Two cards side by side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pinnedItems.map((item, idx) => {
          const meta = CLINICAL_STATUS_META[item.status];
          const shapeGlyph = idx === 0 ? "●" : "■";
          return (
            <div
              key={item.metricId}
              className="rounded-xl border border-[#DFD6BA] bg-[#FAF5E4]/80 p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "text-xs font-bold",
                      idx === 0 ? "text-[#3F63A8]" : "text-[#9A6A09]"
                    )}
                  >
                    {shapeGlyph}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#262A27]">
                    {item.title}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onUnpin(item.metricId)}
                  aria-label={`Unpin ${item.title} from compare`}
                  className="inline-flex items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#FFFCF0] px-2 py-0.5 text-[11px] font-semibold text-[#4F554D] hover:bg-[#EFEAD8] hover:text-[#262A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                  <span>Unpin</span>
                </button>
              </div>

              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <div className="flex items-baseline gap-1.5">
                  <span style={serifFont} className="text-2xl font-bold text-[#25472F] tabular-nums">
                    {item.displayValue}
                  </span>
                  {item.unit && (
                    <span className="text-xs font-medium text-[#5E645A]">{item.unit}</span>
                  )}
                </div>

                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    meta.pillClass
                  )}
                >
                  {item.statusLabel}
                </span>
              </div>

              {item.range && (
                <p className="text-[11px] text-[#5E645A] tabular-nums">
                  Usual range: {item.range.optimalStart}–{item.range.optimalEnd}
                  {item.unit ? ` ${item.unit}` : ""}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* One shared normalized range bar showing both positions */}
      {(first?.normalizedPct !== undefined || second?.normalizedPct !== undefined) && (
        <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4F554D]">
            <span className="font-semibold text-[#262A27]">
              Each dot shows where that number sits within its own usual range. The numbers use different units.
            </span>
            <div className="flex items-center gap-3 text-[11px] font-semibold">
              {first?.normalizedPct !== undefined && (
                <span className="text-[#223564]">● {first.title}</span>
              )}
              {second?.normalizedPct !== undefined && (
                <span className="text-[#684505]">■ {second.title}</span>
              )}
            </div>
          </div>

          <div
            role="img"
            aria-label={`Shared comparison bar: ${pinnedItems
              .filter((p) => p.normalizedPct !== undefined)
              .map((p) => `${p.title} at ${Math.round(p.normalizedPct!)}% of its scale`)
              .join(", ")}`}
            className="relative h-3.5 w-full rounded-full bg-[#E9E5D3]"
          >
            {first?.normalizedPct !== undefined && (
              <div
                aria-hidden="true"
                style={{ left: `calc(${first.normalizedPct}% - 8px)` }}
                className="absolute top-1/2 -translate-y-1/2 h-4 w-4 rounded-full bg-[#3F63A8] border-2 border-[#FFFCF0] shadow-sm"
              />
            )}
            {second?.normalizedPct !== undefined && (
              <div
                aria-hidden="true"
                style={{ left: `calc(${second.normalizedPct}% - 7px)` }}
                className="absolute top-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-[3px] bg-[#E5A92A] border-2 border-[#1F2B1C] shadow-sm"
              />
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default CompareMetricsPanel;
