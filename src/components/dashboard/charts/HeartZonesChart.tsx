import React, { useState } from "react";
import { Table } from "lucide-react";
import { getHeartZonesChartModel } from "@/utils/calculators/chartSummaries";
import { cn } from "@/lib/utils";

interface HeartZonesChartProps {
  age?: number;
  restingHR?: number;
  targetHeartRate?: { lower: number; upper: number };
}

const ZONE_BG = [
  "bg-[#E9F1D8] text-[#1F2B1C]",
  "bg-[#DCE8C4] text-[#1F2B1C]",
  "bg-[#FBEAC0] text-[#1F2B1C]",
  "bg-[#F4D078] text-[#1F2B1C]",
  "bg-[#DCE6FA] text-[#1F2B1C]",
];

const HeartZonesChart: React.FC<HeartZonesChartProps> = ({
  age,
  restingHR,
  targetHeartRate,
}) => {
  const [method, setMethod] = useState<"tanaka" | "karvonen">("tanaka");
  const [viewTable, setViewTable] = useState(false);

  const model = getHeartZonesChartModel({
    age,
    restingHR,
    targetHeartRate,
    method,
  });

  if (!model.visible) return null;

  const scaleMin = Math.min(
    model.restingHR ?? model.zones[0].lower,
    model.zones[0].lower
  );
  const scaleMax = Math.max(model.mhr, model.zones[model.zones.length - 1].upper);
  const span = Math.max(1, scaleMax - scaleMin);
  const toPct = (val: number) =>
    Math.max(0, Math.min(100, ((val - scaleMin) / span) * 100));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-[#262A27]">
            Heart zones
          </h3>
          <p className="text-xs sm:text-sm text-[#5E645A]">
            How does effort step up from an easy stroll to all-out?
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {model.karvonenAvailable && (
            <div
              role="group"
              aria-label="Heart zone formula"
              className="inline-flex rounded-full bg-[#EFEAD8] p-0.5 border border-[#D8D1BE]"
            >
              <button
                type="button"
                aria-pressed={model.method === "tanaka"}
                onClick={() => setMethod("tanaka")}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                  model.method === "tanaka"
                    ? "bg-[#4E6B24] text-white"
                    : "text-[#4F554D] hover:text-[#262A27]"
                )}
              >
                Tanaka
              </button>
              <button
                type="button"
                aria-pressed={model.method === "karvonen"}
                onClick={() => setMethod("karvonen")}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                  model.method === "karvonen"
                    ? "bg-[#4E6B24] text-white"
                    : "text-[#4F554D] hover:text-[#262A27]"
                )}
              >
                Karvonen
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setViewTable((v) => !v)}
            aria-pressed={viewTable}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1.5 text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
          >
            <Table className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{viewTable ? "View as chart" : "View as table"}</span>
          </button>
        </div>
      </div>

      {viewTable ? (
        <div className="overflow-x-auto rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/65">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E4DEC9] bg-[#F3EEDB] text-[#4F554D]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Zone</th>
                <th className="px-4 py-2.5 font-semibold">Range</th>
                <th className="px-4 py-2.5 font-semibold">Basis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE6D4]">
              {model.tableRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-2.5 font-medium text-[#262A27]">
                    {row.label}
                  </td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-[#223564]">
                    {row.value}
                  </td>
                  <td className="px-4 py-2.5 text-[#4F554D]">
                    {row.note || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          <div
            role="figure"
            aria-label={model.summaryText}
            className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5 space-y-4"
          >
            {/* Resting HR & Max HR markers */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#262A27]">
              <span>
                {model.restingHR !== undefined
                  ? `▼ Resting ${model.restingHR} bpm`
                  : `Starts at ${model.zones[0].lower} bpm`}
              </span>
              <span>Max {model.mhr} bpm (Tanaka) ▼</span>
            </div>

            {/* Five horizontal zones */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
              {model.zones.map((zone, idx) => (
                <div
                  key={zone.id}
                  tabIndex={0}
                  aria-label={`${zone.label}: ${zone.lower} to ${zone.upper} bpm (${zone.pctLabel})`}
                  className={cn(
                    "rounded-xl px-3 py-2.5 flex sm:flex-col items-center sm:items-start justify-between gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                    ZONE_BG[idx]
                  )}
                >
                  <div className="text-xs font-bold leading-tight">
                    {zone.label}
                  </div>
                  <div className="text-xs font-semibold tabular-nums">
                    {zone.lower}–{zone.upper} bpm
                  </div>
                </div>
              ))}
            </div>

            {/* Existing Target Heart Rate card range overlay */}
            {model.targetRange && (
              <div className="pt-1 space-y-1.5">
                <div className="relative h-3 w-full rounded-full bg-[#EAE3CF]">
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 rounded-full bg-[#3F63A8] transition-all duration-300 motion-reduce:transition-none"
                    style={{
                      left: `${toPct(model.targetRange.lower)}%`,
                      width: `${Math.max(
                        8,
                        toPct(model.targetRange.upper) -
                          toPct(model.targetRange.lower)
                      )}%`,
                    }}
                  />
                </div>
                <p className="text-xs font-semibold text-[#223564] tabular-nums">
                  Your target range: {model.targetRange.lower}–
                  {model.targetRange.upper} bpm
                </p>
              </div>
            )}
          </div>

          <p className="text-xs sm:text-sm text-[#353B34] leading-relaxed">
            {model.summaryText}
          </p>
        </div>
      )}
    </div>
  );
};

export default HeartZonesChart;
