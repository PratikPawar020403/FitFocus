import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Table2 } from "lucide-react";
import {
  getWeightAndWaistChartModel,
  WEIGHT_WAIST_REGION_COPY,
} from "@/utils/calculators/chartSummaries";
import type { EthnicityBackground } from "@/utils/calculators/clinicalConfig";
import { StatusPill } from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

interface WeightWaistScatterChartProps {
  bmi?: number;
  whtr?: number;
  heightCm?: number;
  age?: number;
  isUnder18?: boolean;
  adultConfirmed?: boolean;
  ethnicityBackground?: EthnicityBackground;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const X_MIN = 15;
const X_MAX = 40;
const Y_MIN = 0.35;
const Y_MAX = 0.75;

const PAD_L = 56;
const PAD_R = 20;
const PAD_T = 22;
const PAD_B = 42;
const W = 620;
const H = 330;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

const toX = (bmi: number) =>
  PAD_L + ((Math.max(X_MIN, Math.min(X_MAX, bmi)) - X_MIN) / (X_MAX - X_MIN)) * PLOT_W;

const toY = (whtr: number) =>
  PAD_T +
  (1 - (Math.max(Y_MIN, Math.min(Y_MAX, whtr)) - Y_MIN) / (Y_MAX - Y_MIN)) * PLOT_H;

const WeightWaistScatterChart: React.FC<WeightWaistScatterChartProps> = (props) => {
  const [showTable, setShowTable] = useState(false);
  const model = getWeightAndWaistChartModel(props);

  if (model.hidden) {
    return null;
  }

  return (
    <div className="space-y-4 text-left">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 style={serifFont} className="text-lg sm:text-xl font-bold text-[#262A27]">
            Weight and waist together
          </h3>
          <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
            How does your weight compare with where you carry it around your middle?
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {model.hasData && (
            <StatusPill status={model.status} labelOverride={model.statusLabel} />
          )}
          {model.hasData && (
            <button
              type="button"
              onClick={() => setShowTable((v) => !v)}
              aria-pressed={showTable}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3 py-1.5 text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{showTable ? "View as chart" : "View as table"}</span>
            </button>
          )}
        </div>
      </div>

      {!model.hasData ? (
        <div className="rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FAF5E4]/75 p-6 text-center space-y-3">
          <p className="text-sm font-medium text-[#4F554D]">
            {typeof props.bmi !== "number"
              ? "Calculate your BMI and add your waist in Waist Ratios to see this"
              : "Add your waist in Waist Ratios to see this"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {typeof props.bmi !== "number" && (
              <Link
                to="/calculators/bmi"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#4E6B24] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3F591B] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
              >
                <span>Open BMI</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            )}
            <Link
              to="/calculators/waist-ratios"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8BA85A] bg-[#FCF9F0] px-4 py-2 text-xs font-semibold text-[#25472F] hover:bg-[#EEF4E0] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
            >
              <span>Open Waist Ratios</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : showTable ? (
        <div className="overflow-x-auto rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/75">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E4DEC9] bg-[#F3EDE0] text-[#4F554D]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Measure</th>
                <th className="px-4 py-2.5 font-semibold">Value</th>
                <th className="px-4 py-2.5 font-semibold">Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4D3]">
              {model.tableRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-2.5 font-medium text-[#262A27]">{row.label}</td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-[#25472F]">
                    {row.value}
                  </td>
                  <td className="px-4 py-2.5 text-[#4F554D]">{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-3">
          {(() => {
            const xSplit = toX(model.bmiUpper);
            const ySplit = toY(model.whtrLine);
            const xDot = toX(model.bmi!);
            const yDot = toY(model.whtr!);
            const yHaloTop = toY(model.whtr! + model.tapeWobbleY);
            const yHaloBot = toY(model.whtr! - model.tapeWobbleY);

            return (
              <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/65 p-3 sm:p-4">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  role="figure"
                  aria-label={model.summaryText}
                  className="w-full h-auto block select-none"
                >
                  <defs>
                    <pattern id="pat-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                      <circle cx="3" cy="3" r="1" fill="#7B9949" opacity="0.22" />
                    </pattern>
                    <pattern id="pat-diag-a" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <line x1="0" y1="0" x2="0" y2="10" stroke="#C48B14" strokeWidth="1.5" opacity="0.2" />
                    </pattern>
                    <pattern id="pat-diag-b" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                      <line x1="0" y1="0" x2="0" y2="10" stroke="#8F6A30" strokeWidth="1.5" opacity="0.18" />
                    </pattern>
                    <pattern id="pat-cross" width="12" height="12" patternUnits="userSpaceOnUse">
                      <path d="M0 6 H12 M6 0 V12" stroke="#B8862D" strokeWidth="1" opacity="0.16" />
                    </pattern>
                  </defs>

                  {/* Top-left: BMI usual, WHtR > 0.5 */}
                  <rect x={PAD_L} y={PAD_T} width={xSplit - PAD_L} height={ySplit - PAD_T} fill="#FDF4DA" />
                  <rect x={PAD_L} y={PAD_T} width={xSplit - PAD_L} height={ySplit - PAD_T} fill="url(#pat-diag-a)" />

                  {/* Top-right: both above (calm warm sand/mustard, no alarm red) */}
                  <rect x={xSplit} y={PAD_T} width={PAD_L + PLOT_W - xSplit} height={ySplit - PAD_T} fill="#F5EAD0" />
                  <rect x={xSplit} y={PAD_T} width={PAD_L + PLOT_W - xSplit} height={ySplit - PAD_T} fill="url(#pat-cross)" />

                  {/* Bottom-left: both usual */}
                  <rect x={PAD_L} y={ySplit} width={xSplit - PAD_L} height={PAD_T + PLOT_H - ySplit} fill="#EAF2DA" />
                  <rect x={PAD_L} y={ySplit} width={xSplit - PAD_L} height={PAD_T + PLOT_H - ySplit} fill="url(#pat-dots)" />

                  {/* Bottom-right: BMI above, WHtR <= 0.5 */}
                  <rect x={xSplit} y={ySplit} width={PAD_L + PLOT_W - xSplit} height={PAD_T + PLOT_H - ySplit} fill="#F5EDE0" />
                  <rect x={xSplit} y={ySplit} width={PAD_L + PLOT_W - xSplit} height={PAD_T + PLOT_H - ySplit} fill="url(#pat-diag-b)" />

                  {/* Region labels */}
                  <text x={PAD_L + 10} y={PAD_T + 20} fontSize="11" fontWeight="600" fill="#664405">
                    {WEIGHT_WAIST_REGION_COPY["bmi-usual-waist-above"].shortLabel}
                  </text>
                  <text x={xSplit + 10} y={PAD_T + 20} fontSize="11" fontWeight="600" fill="#5A420E">
                    {WEIGHT_WAIST_REGION_COPY["both-above"].shortLabel}
                  </text>
                  <text x={PAD_L + 10} y={PAD_T + PLOT_H - 12} fontSize="11" fontWeight="600" fill="#2B4612">
                    {WEIGHT_WAIST_REGION_COPY["both-usual"].shortLabel}
                  </text>
                  <text x={xSplit + 10} y={PAD_T + PLOT_H - 12} fontSize="11" fontWeight="600" fill="#5A420E">
                    {WEIGHT_WAIST_REGION_COPY["bmi-above-waist-usual"].shortLabel}
                  </text>

                  {/* Threshold lines */}
                  <line
                    x1={xSplit}
                    y1={PAD_T}
                    x2={xSplit}
                    y2={PAD_T + PLOT_H}
                    stroke="#5E645A"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                  <line
                    x1={PAD_L}
                    y1={ySplit}
                    x2={PAD_L + PLOT_W}
                    y2={ySplit}
                    stroke="#25472F"
                    strokeWidth="2.5"
                  />
                  <text x={PAD_L + PLOT_W - 6} y={ySplit - 6} textAnchor="end" fontSize="11" fontWeight="700" fill="#25472F">
                    0.5 waist line
                  </text>
                  <text x={xSplit + 5} y={PAD_T + 36} fontSize="10" fontWeight="600" fill="#5E645A">
                    BMI {model.bmiUpper}
                  </text>

                  {/* Axes */}
                  <line x1={PAD_L} y1={PAD_T + PLOT_H} x2={PAD_L + PLOT_W} y2={PAD_T + PLOT_H} stroke="#B8B29E" strokeWidth="1" />
                  <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={PAD_T + PLOT_H} stroke="#B8B29E" strokeWidth="1" />

                  {[15, 20, 25, 30, 35, 40].map((tick) => (
                    <text key={tick} x={toX(tick)} y={H - 16} textAnchor="middle" fontSize="10.5" fill="#5E645A">
                      {tick}
                    </text>
                  ))}
                  <text x={PAD_L + PLOT_W / 2} y={H - 2} textAnchor="middle" fontSize="11" fontWeight="600" fill="#4F554D">
                    BMI (kg/m²)
                  </text>

                  {[0.35, 0.45, 0.5, 0.6, 0.7].map((tick) => (
                    <text key={tick} x={PAD_L - 8} y={toY(tick) + 3.5} textAnchor="end" fontSize="10.5" fill="#5E645A">
                      {tick.toFixed(2)}
                    </text>
                  ))}
                  <text
                    x={14}
                    y={PAD_T + PLOT_H / 2}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#4F554D"
                    transform={`rotate(-90 14 ${PAD_T + PLOT_H / 2})`}
                  >
                    WHtR
                  </text>

                  {/* Faint tape-wobble halo (±2 / heightCm) on y-axis */}
                  <line
                    x1={xDot}
                    y1={yHaloTop}
                    x2={xDot}
                    y2={yHaloBot}
                    stroke="#4967AC"
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity="0.28"
                  />

                  {/* Keyboard-focusable "You" dot */}
                  <g
                    tabIndex={0}
                    role="button"
                    aria-label={`You: ${model.summaryText}`}
                    className="focus:outline-none"
                  >
                    <circle
                      cx={xDot}
                      cy={yDot}
                      r="9"
                      fill="#4967AC"
                      stroke="#FAF5E4"
                      strokeWidth="3"
                    />
                    <text
                      aria-hidden="true"
                      x={xDot}
                      y={yDot - 14}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="700"
                      fill="#223564"
                    >
                      You
                    </text>
                  </g>
                </svg>
              </div>
            );
          })()}

          <p className="text-xs sm:text-sm text-[#353B34] leading-relaxed">
            {model.summaryText}
          </p>

          {model.olderAdultNote && (
            <p className="text-xs text-[#664405] bg-[#FDF7E4] border border-[#E4C472] rounded-xl px-3.5 py-2">
              {model.olderAdultNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default WeightWaistScatterChart;
