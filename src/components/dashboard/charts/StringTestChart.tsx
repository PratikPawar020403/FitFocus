import React, { useState } from "react";
import { Table } from "lucide-react";
import { getStringTestChartModel } from "@/utils/calculators/chartSummaries";
import { buildChartCaptionState, CopyDepth } from "@/utils/calculators/copyDepth";
import { UnitSystem } from "@/utils/calculators/units";

interface StringTestChartProps {
  waistWho?: number;
  heightCm?: number;
  unitSystem?: UnitSystem;
  copyDepth?: CopyDepth;
}

const StringTestChart: React.FC<StringTestChartProps> = ({
  waistWho,
  heightCm,
  unitSystem = "metric",
  copyDepth = "simple",
}) => {
  const [viewTable, setViewTable] = useState(false);
  const [detailExpanded, setDetailExpanded] = useState(false);
  const model = getStringTestChartModel({ waistWho, heightCm, unitSystem });

  if (!model.hasData) return null;

  const captionState = buildChartCaptionState({
    simpleLine: `${model.waistDisplay} vs ${model.halfHeightDisplay} half height (${model.comparisonLabel.toLowerCase()}).`,
    fullCaption: model.summaryText,
    copyDepth,
    expanded: detailExpanded,
  });

  const maxCm = Math.max(model.halfHeightCm, model.waistCm, 1) * 1.12;
  const halfPct = (model.halfHeightCm / maxCm) * 100;
  const waistPct = (model.waistCm / maxCm) * 100;

  return (
    <div className="space-y-4 pt-4 border-t border-[#E4DEC9]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base sm:text-lg font-bold text-[#262A27]">
            The string test
          </h3>
          <p className="text-xs sm:text-sm text-[#5E645A]">
            How does your waist compare with half of your height?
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
                <th className="px-4 py-2.5 font-semibold">Measure</th>
                <th className="px-4 py-2.5 font-semibold">Value</th>
                <th className="px-4 py-2.5 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE6D4]">
              {model.tableRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-2.5 font-medium text-[#262A27]">
                    {row.label}
                  </td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-[#25472F]">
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
            className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5 space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#262A27]">
                <span>Half of your height</span>
                <span className="tabular-nums">{model.halfHeightDisplay}</span>
              </div>
              <div className="h-5 w-full rounded-full bg-[#EAE3CF] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#7B9949] transition-all duration-500 motion-reduce:transition-none"
                  style={{ width: `${halfPct}%` }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#262A27]">
                <span>Your waist (WHO)</span>
                <span className="tabular-nums">{model.waistDisplay}</span>
              </div>
              <div className="h-5 w-full rounded-full bg-[#EAE3CF] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#4967AC] transition-all duration-500 motion-reduce:transition-none"
                  style={{ width: `${waistPct}%` }}
                />
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs">
              <span className="text-[#5E645A]">Informational guide</span>
              <span className="font-bold text-[#223564] tabular-nums">
                {model.comparisonLabel}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-xs sm:text-sm text-[#353B34] leading-relaxed">
            {captionState.srOnlyFullText && (
              <p className="sr-only">{captionState.srOnlyFullText}</p>
            )}
            <p aria-hidden={Boolean(captionState.srOnlyFullText)}>
              {captionState.visibleText}
            </p>
            {captionState.showExpandToggle && (
              <button
                type="button"
                onClick={() => setDetailExpanded((v) => !v)}
                className="text-xs font-semibold text-[#223564] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] rounded"
              >
                {detailExpanded ? "Show less" : "Show detail"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StringTestChart;
