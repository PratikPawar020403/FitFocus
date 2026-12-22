import React, { useState } from "react";
import { Table } from "lucide-react";
import { getBodyFatTwoMethodsModel } from "@/utils/calculators/chartSummaries";
import JargonTooltip from "./JargonTooltip";

interface BodyFatTwoMethodsChartProps {
  navy?: number;
  rfm?: number;
  gender?: "male" | "female";
  age?: number;
}

const BodyFatTwoMethodsChart: React.FC<BodyFatTwoMethodsChartProps> = ({
  navy,
  rfm,
  gender,
  age,
}) => {
  const [viewTable, setViewTable] = useState(false);
  const model = getBodyFatTwoMethodsModel({ navy, rfm, gender, age });

  if (!model.hasData) return null;

  const span = Math.max(1, model.scaleMax - model.scaleMin);
  const toPct = (val: number) =>
    Math.max(2, Math.min(98, ((val - model.scaleMin) / span) * 100));

  const bandStart = (val: number) => toPct(Math.max(model.scaleMin, val - model.marginPct));
  const bandEnd = (val: number) => toPct(Math.min(model.scaleMax, val + model.marginPct));

  return (
    <div className="space-y-4 pt-4 border-t border-[#E4DEC9]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-[#262A27]">
            Body fat, two methods
          </h3>
          <p className="text-xs sm:text-sm text-[#5E645A]">
            How do{" "}
            <JargonTooltip
              term="U.S. Navy"
              explanation="Estimates body fat from your neck, waist, and hip tape measurements."
            />{" "}
            and{" "}
            <JargonTooltip
              term="RFM"
              explanation="Relative Fat Mass estimates body fat from just your height and waist."
            />{" "}
            compare with a{" "}
            <JargonTooltip
              term={`±${model.marginPct}% band`}
              explanation="Tape-based estimates often sit within about 4 percentage points of lab scans, and the margin can be larger for very lean or higher-BMI people."
            />
            ?
          </p>
        </div>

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

      {viewTable ? (
        <div className="overflow-x-auto rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/65">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E4DEC9] bg-[#F3EEDB] text-[#4F554D]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Method</th>
                <th className="px-4 py-2.5 font-semibold">Estimate</th>
                <th className="px-4 py-2.5 font-semibold">Context</th>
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
            {/* Scale track */}
            <div className="relative h-10 w-full flex items-center">
              <div className="relative h-4 w-full rounded-full bg-[#E9E5D3]">
                {model.usualBand && (
                  <div
                    aria-hidden="true"
                    title={`Usual age-banded range: ${model.usualBand.low}–${model.usualBand.optimalMax}%`}
                    className="absolute inset-y-0 rounded-full bg-[#DCE8C4]"
                    style={{
                      left: `${toPct(model.usualBand.low)}%`,
                      width: `${Math.max(
                        4,
                        toPct(model.usualBand.optimalMax) - toPct(model.usualBand.low)
                      )}%`,
                    }}
                  />
                )}

                {/* Uncertainty bands (±4%, light outline-tinted so overlaps stay clean) */}
                {model.rfm !== undefined && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 rounded-full bg-[#4967AC]/10 border border-dashed border-[#4967AC]/55"
                    style={{
                      left: `${bandStart(model.rfm)}%`,
                      width: `${Math.max(4, bandEnd(model.rfm) - bandStart(model.rfm))}%`,
                    }}
                  />
                )}
                {model.navy !== undefined && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-y-0 rounded-full bg-[#E5A92A]/12 border border-dashed border-[#B8862D]/60"
                    style={{
                      left: `${bandStart(model.navy)}%`,
                      width: `${Math.max(4, bandEnd(model.navy) - bandStart(model.navy))}%`,
                    }}
                  />
                )}
              </div>

              {/* RFM circle marker */}
              {model.rfm !== undefined && (
                <div
                  role="img"
                  tabIndex={0}
                  aria-label={`RFM: ${model.rfm.toFixed(1)}% (±${model.marginPct}%)`}
                  style={{ left: `calc(${toPct(model.rfm)}% - 10px)` }}
                  className="absolute h-5 w-5 rounded-full bg-[#3F63A8] border-2 border-[#FFFCF0] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
                />
              )}

              {/* Navy square marker */}
              {model.navy !== undefined && (
                <div
                  role="img"
                  tabIndex={0}
                  aria-label={`U.S. Navy: ${model.navy.toFixed(1)}% (±${model.marginPct}%)`}
                  style={{ left: `calc(${toPct(model.navy)}% - 9px)` }}
                  className="absolute h-[18px] w-[18px] rounded-[3px] bg-[#E5A92A] border-2 border-[#1F2B1C] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
                />
              )}
            </div>

            {/* Scale ticks & Legend (shape + colour + text) */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4F554D] tabular-nums">
              <span>{model.scaleMin}%</span>
              <div className="flex flex-wrap items-center gap-4 text-[#262A27] font-semibold">
                {model.usualBand && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#2B4612]">
                    <span
                      className="inline-block h-3 w-4 rounded-sm bg-[#DCE8C4] border border-[#9EBA76]"
                      aria-hidden="true"
                    />
                    <span>Usual range ({model.usualBand.low}–{model.usualBand.optimalMax}%)</span>
                  </span>
                )}
                {model.rfm !== undefined && (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-3 w-3 rounded-full bg-[#3F63A8]"
                      aria-hidden="true"
                    />
                    <span>● RFM {model.rfm.toFixed(1)}%</span>
                  </span>
                )}
                {model.navy !== undefined && (
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-3 w-3 rounded-[2px] bg-[#E5A92A] border border-[#1F2B1C]"
                      aria-hidden="true"
                    />
                    <span>■ Navy {model.navy.toFixed(1)}%</span>
                  </span>
                )}
              </div>
              <span>{model.scaleMax}%</span>
            </div>

            {model.singleMethodLabel && (
              <p className="text-xs text-[#4F554D]">
                Only the {model.singleMethodLabel} estimate is recorded so far.
              </p>
            )}

            {model.showsDifferenceNote && (
              <div className="rounded-xl border border-[#E4C472] bg-[#FDF6E4] px-3.5 py-2.5 text-xs text-[#664405]">
                <strong className="font-semibold">Why these differ:</strong>{" "}
                Navy uses neck and waist (plus hip for women), while RFM uses height and waist. Natural body proportions or tape placement can put them {model.diffPoints?.toFixed(1)} points apart.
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

export default BodyFatTwoMethodsChart;
