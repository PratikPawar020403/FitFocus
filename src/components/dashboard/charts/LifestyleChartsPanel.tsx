import React, { useState } from "react";
import { Table } from "lucide-react";
import {
  getSleepEverydayModel,
  getStepsPathModel,
  getWaterEverydayModel,
} from "@/utils/calculators/chartSummaries";
import JargonTooltip from "./JargonTooltip";
import { mlToFlOz, UnitSystem } from "@/utils/calculators/units";

interface LifestyleChartsPanelProps {
  dailySteps?: number;
  age?: number;
  sleepEfficiency?: number;
  waterIntakeL?: number;
  unitSystem?: UnitSystem;
}

const LifestyleChartsPanel: React.FC<LifestyleChartsPanelProps> = ({
  dailySteps,
  age,
  sleepEfficiency,
  waterIntakeL,
  unitSystem = "metric",
}) => {
  const [stepsTable, setStepsTable] = useState(false);
  const [sleepTable, setSleepTable] = useState(false);
  const [waterTable, setWaterTable] = useState(false);

  const stepsModel = getStepsPathModel({ dailySteps, age });
  const sleepModel = getSleepEverydayModel({ sleepEfficiency });
  const waterModel = getWaterEverydayModel({ waterIntakeL, unitSystem });

  const renderTable = (
    rows: Array<{ label: string; value: string; note?: string }>
  ) => (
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
          {rows.map((row) => (
            <tr key={row.label}>
              <td className="px-4 py-2.5 font-medium text-[#262A27]">
                {row.label}
              </td>
              <td className="px-4 py-2.5 font-semibold tabular-nums text-[#223564]">
                {row.value}
              </td>
              <td className="px-4 py-2.5 text-[#4F554D]">{row.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  // Winding path geometry in viewBox 0 0 480 96
  const pathX = (pct: number) => 20 + (440 * pct) / 100;
  const pathY = (pct: number) => 48 - Math.sin((pct / 100) * Math.PI * 2) * 20;
  const targetPct = stepsModel.hasData
    ? Math.max(0, Math.min(100, (stepsModel.targetSteps / stepsModel.scaleMax) * 100))
    : 70;

  return (
    <div className="space-y-6">
      {/* 1. Steps Path */}
      {stepsModel.hasData && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-[#262A27]">
                Steps path
              </h3>
              <p className="text-xs sm:text-sm text-[#5E645A]">
                {stepsModel.headlineText}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStepsTable((v) => !v)}
              aria-pressed={stepsTable}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1.5 text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{stepsTable ? "View as chart" : "View as table"}</span>
            </button>
          </div>

          {stepsTable ? (
            renderTable(stepsModel.tableRows)
          ) : (
            <div className="space-y-3">
              <div
                role="figure"
                aria-label={stepsModel.summaryText}
                className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5"
              >
                <svg
                  viewBox="0 -14 480 116"
                  className="w-full h-auto block"
                  aria-hidden="true"
                >
                  {/* Winding trail */}
                  <path
                    d="M 20 48 C 130 12, 210 12, 240 48 C 270 84, 350 84, 460 48"
                    fill="none"
                    stroke="#DED7C1"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                  {/* Filled progress trail up to the user's marker */}
                  <path
                    d="M 20 48 C 130 12, 210 12, 240 48 C 270 84, 350 84, 460 48"
                    fill="none"
                    stroke="#4967AC"
                    strokeWidth="10"
                    strokeLinecap="round"
                    pathLength={100}
                    strokeDasharray={`${Math.max(1, stepsModel.progressPct)} 100`}
                  />
                  {/* Target flag */}
                  <line
                    x1={pathX(targetPct)}
                    y1={pathY(targetPct) - 18}
                    x2={pathX(targetPct)}
                    y2={pathY(targetPct) + 14}
                    stroke="#2F4A2C"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <text
                    x={pathX(targetPct)}
                    y={pathY(targetPct) + 28}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="600"
                    fill="#2F4A2C"
                  >
                    Target {stepsModel.targetSteps.toLocaleString()}
                  </text>
                  {/* User marker */}
                  <circle
                    cx={pathX(stepsModel.progressPct)}
                    cy={pathY(stepsModel.progressPct)}
                    r="10"
                    fill="#3F63A8"
                    stroke="#FFFCF0"
                    strokeWidth="3"
                  />
                  <text
                    x={pathX(stepsModel.progressPct)}
                    y={pathY(stepsModel.progressPct) - 22}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="700"
                    fill="#223564"
                  >
                    You ({stepsModel.steps.toLocaleString()})
                  </text>
                </svg>
              </div>
              <p className="text-xs sm:text-sm text-[#353B34] leading-relaxed">
                {stepsModel.summaryText}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. Sleep in Everyday Terms */}
      {sleepModel.hasData && (
        <div
          className={
            stepsModel.hasData ? "space-y-4 pt-4 border-t border-[#E4DEC9]" : "space-y-4"
          }
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-[#262A27]">
                Sleep in everyday terms
              </h3>
              <p className="text-xs sm:text-sm text-[#5E645A]">
                Based on your{" "}
                <JargonTooltip
                  term="sleep efficiency"
                  explanation="The percentage of your total time in bed that you actually spend asleep."
                />{" "}
                ({sleepModel.efficiencyPct.toFixed(1)}%).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSleepTable((v) => !v)}
              aria-pressed={sleepTable}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1.5 text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{sleepTable ? "View as chart" : "View as table"}</span>
            </button>
          </div>

          {sleepTable ? (
            renderTable(sleepModel.tableRows)
          ) : (
            <div className="space-y-3">
              <div
                role="figure"
                aria-label={sleepModel.summaryText}
                className="rounded-2xl border border-[#E4DEC9] bg-[#2F4A2C] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-3 flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-semibold">
                    {sleepModel.everydayLine}
                  </p>
                  <div className="h-5 w-full rounded-full bg-[#1F331D] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#A9C172] transition-all duration-500 motion-reduce:transition-none"
                      style={{
                        width: `${Math.min(100, (sleepModel.minutesAsleepPerHour / 60) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="text-xs text-[#DCE9C2] tabular-nums">
                    {sleepModel.minutesAsleepPerHour} min asleep / 60 min in bed
                  </p>
                </div>

                {/* Moon gauge */}
                <svg
                  viewBox="0 0 120 120"
                  className="h-20 w-20 shrink-0 self-center"
                  aria-hidden="true"
                >
                  <circle cx="60" cy="60" r="52" fill="#F0B232" />
                  <path
                    d="M60 8A52 52 0 0 1 60 112A38 52 0 0 0 60 8Z"
                    fill="#41603B"
                  />
                </svg>
              </div>
              <p className="text-xs sm:text-sm text-[#353B34] leading-relaxed">
                {sleepModel.summaryText}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 3. Water in Everyday Terms */}
      {waterModel.hasData && (
        <div
          className={
            stepsModel.hasData || sleepModel.hasData
              ? "space-y-4 pt-4 border-t border-[#E4DEC9]"
              : "space-y-4"
          }
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-[#262A27]">
                Water in everyday terms
              </h3>
              <p className="text-xs sm:text-sm text-[#5E645A]">
                Shown as{" "}
                <JargonTooltip
                  term={
                    unitSystem === "imperial"
                      ? `${mlToFlOz(waterModel.glassMl).toFixed(1)} fl oz glasses`
                      : `${waterModel.glassMl} mL glasses`
                  }
                  explanation={`One standard ${waterModel.glassMl} mL drinking glass (about ${mlToFlOz(waterModel.glassMl).toFixed(1)} fl oz), used here as an everyday visual.`}
                />{" "}
                — an everyday guide with no strict cutoff.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setWaterTable((v) => !v)}
              aria-pressed={waterTable}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1.5 text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
            >
              <Table className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{waterTable ? "View as chart" : "View as table"}</span>
            </button>
          </div>

          {waterTable ? (
            renderTable(waterModel.tableRows)
          ) : (
            <div className="space-y-3">
              <div
                role="figure"
                aria-label={waterModel.summaryText}
                className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2.5" aria-hidden="true">
                  {Array.from({ length: Math.min(waterModel.glasses, 16) }).map(
                    (_, idx) => (
                      <svg key={idx} viewBox="0 0 36 52" className="h-10 w-7">
                        <path
                          d="M4 6H32L28 46H8Z"
                          fill="#3F63A8"
                          stroke="#223564"
                          strokeWidth="1.5"
                        />
                      </svg>
                    )
                  )}
                </div>
                <p className="text-sm font-semibold text-[#223564]">
                  {waterModel.everydayLine}
                </p>
              </div>
              <p className="text-xs sm:text-sm text-[#353B34] leading-relaxed">
                {waterModel.summaryText}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LifestyleChartsPanel;
