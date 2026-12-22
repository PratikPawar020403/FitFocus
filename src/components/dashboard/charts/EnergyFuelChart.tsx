import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, RotateCcw, Table2 } from "lucide-react";
import {
  ACTIVITY_LEVEL_OPTIONS,
  ActivityLevelKey,
  getEnergyFuelChartModel,
  getEnergyWhatIfModel,
} from "@/utils/calculators/chartSummaries";

interface EnergyFuelChartProps {
  bmr?: number;
  tdee?: number;
  activityLevel?: ActivityLevelKey;
  proteinRange?: { min: number; max: number; goal: string };
  lowWeightOrFat: boolean;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const EnergyFuelChart: React.FC<EnergyFuelChartProps> = ({
  bmr,
  tdee,
  activityLevel = "moderate",
  proteinRange,
  lowWeightOrFat,
}) => {
  const [showTable, setShowTable] = useState(false);
  const [previewLevel, setPreviewLevel] = useState<ActivityLevelKey>(activityLevel);

  useEffect(() => {
    setPreviewLevel(activityLevel);
  }, [activityLevel]);

  const whatIf = getEnergyWhatIfModel({
    bmr,
    activityLevel,
    previewLevel,
  });

  const activeBmr = bmr;
  const activeTdee = whatIf.hasData && whatIf.isModified ? whatIf.totalKcal : tdee;
  const model = getEnergyFuelChartModel({
    bmr: activeBmr,
    tdee: activeTdee,
    proteinRange,
  });
  const sliderIndex = Math.max(
    0,
    ACTIVITY_LEVEL_OPTIONS.findIndex((o) => o.key === whatIf.activeLevel)
  );

  return (
    <div className="space-y-4 text-left">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 style={serifFont} className="text-lg sm:text-xl font-bold text-[#262A27]">
            Your day's energy
          </h3>
          <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
            How much energy goes to rest versus everyday movement?
          </p>
        </div>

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

      {!model.hasData ? (
        <div className="rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FAF5E4]/75 p-6 text-center space-y-3">
          <p className="text-sm font-medium text-[#4F554D]">
            Calculate your BMR and TDEE to see how your day's energy splits.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/calculators/tdee"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#8F5E04] px-4 py-2 text-xs font-semibold text-white hover:bg-[#774D03] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A6A09]"
            >
              <span>Open TDEE</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      ) : showTable ? (
        <div className="overflow-x-auto rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/75">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-[#E4DEC9] bg-[#F3EDE0] text-[#4F554D]">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Part</th>
                <th className="px-4 py-2.5 font-semibold">Amount</th>
                <th className="px-4 py-2.5 font-semibold">Context</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4D3]">
              {model.tableRows.map((row) => (
                <tr key={row.label}>
                  <td className="px-4 py-2.5 font-medium text-[#262A27]">{row.label}</td>
                  <td className="px-4 py-2.5 font-semibold tabular-nums text-[#684505]">
                    {row.value}
                  </td>
                  <td className="px-4 py-2.5 text-[#4F554D]">{row.note || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-4">
          {(() => {
            const maxScale = Math.max(model.tdeeRange.max, model.totalKcal, 1);
            const restPct = (model.restingKcal / maxScale) * 100;
            const movePct = (model.movementKcal / maxScale) * 100;
            const bracketLeft = (model.tdeeRange.min / maxScale) * 100;
            const bracketWidth =
              ((model.tdeeRange.max - model.tdeeRange.min) / maxScale) * 100;

            return (
              <div
                role="figure"
                aria-label={model.summaryText}
                className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E645A]">
                    Total per day
                  </span>
                  <span
                    tabIndex={0}
                    className="text-lg sm:text-xl font-bold tabular-nums text-[#262A27] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] rounded"
                  >
                    {model.totalKcal.toLocaleString()} kcal
                  </span>
                </div>

                {/* Horizontal stacked bar */}
                <div className="space-y-2">
                  <div className="relative h-10 w-full rounded-xl bg-[#EAE3CF] overflow-hidden flex">
                    <div
                      className="h-full bg-[#4E6B24] text-white flex items-center justify-center px-2 text-xs font-semibold tabular-nums transition-all duration-500 motion-reduce:transition-none"
                      style={{ width: `${restPct}%` }}
                      title={`What your body uses at rest: ${model.restingKcal} kcal`}
                    >
                      {restPct > 18 && `${model.restingKcal.toLocaleString()} kcal`}
                    </div>
                    <div
                      className="h-full bg-[#E5A92A] text-[#262A27] flex items-center justify-center px-2 text-xs font-semibold tabular-nums transition-all duration-500 motion-reduce:transition-none"
                      style={{ width: `${movePct}%` }}
                      title={`Movement and daily life: ${model.movementKcal} kcal`}
                    >
                      {movePct > 16 && `${model.movementKcal.toLocaleString()} kcal`}
                    </div>
                  </div>

                  {/* +/-10% range bracket */}
                  <div className="relative h-5 w-full">
                    <div
                      className="absolute top-0 h-2.5 border-x-2 border-b-2 border-[#684505] rounded-b-sm"
                      style={{
                        left: `${bracketLeft}%`,
                        width: `${Math.max(4, bracketWidth)}%`,
                      }}
                    />
                    <p className="text-[11px] text-[#5E645A] pt-3 text-right tabular-nums">
                      ±10% usual range: {model.tdeeRange.min.toLocaleString()}–
                      {model.tdeeRange.max.toLocaleString()} kcal
                    </p>
                  </div>
                </div>

                {/* Legend with labels + numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-[#DCE2CE] bg-[#F5F8EE] px-3 py-2">
                    <span className="inline-flex items-center gap-2 font-medium text-[#262A27]">
                      <span className="h-3 w-3 rounded-sm bg-[#4E6B24] shrink-0" aria-hidden="true" />
                      What your body uses at rest
                    </span>
                    <span className="font-bold tabular-nums text-[#25472F]">
                      {model.restingKcal.toLocaleString()} kcal
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#EAE0C8] bg-[#FDF6E4] px-3 py-2">
                    <span className="inline-flex items-center gap-2 font-medium text-[#262A27]">
                      <span className="h-3 w-3 rounded-sm bg-[#E5A92A] shrink-0" aria-hidden="true" />
                      Movement and daily life
                    </span>
                    <span className="font-bold tabular-nums text-[#684505]">
                      {model.movementKcal.toLocaleString()} kcal
                    </span>
                  </div>
                </div>

                {/* Thin protein strip when Protein is calculated and low-weight guard is off */}
                {model.proteinStrip && !lowWeightOrFat && (
                  <div className="pt-2 border-t border-[#E4DEC9] space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-[#262A27]">
                        Protein share of daily energy ({model.proteinStrip.gramsLabel})
                      </span>
                      <span className="font-semibold tabular-nums text-[#223564]">
                        {model.proteinStrip.pctMin === model.proteinStrip.pctMax
                          ? `${model.proteinStrip.kcalMin} kcal (${model.proteinStrip.pctMin}%)`
                          : `${model.proteinStrip.kcalMin}–${model.proteinStrip.kcalMax} kcal (${model.proteinStrip.pctMin}–${model.proteinStrip.pctMax}%)`}
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-[#EAE3CF] overflow-hidden">
                      <div
                        className="h-full bg-[#4967AC] rounded-full transition-all duration-500 motion-reduce:transition-none"
                        style={{ width: `${Math.min(100, model.proteinStrip.pctMax)}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#5E645A]">
                      General protein estimate based on body weight and activity goal.{" "}
                      <Link
                        to="/calculators/protein-lean-mass"
                        className="font-semibold underline text-[#223564] hover:text-[#385393]"
                      >
                        Open Protein tool →
                      </Link>
                    </p>
                  </div>
                )}
              </div>
            );
          })()}

          <p className="text-xs sm:text-sm text-[#353B34] leading-relaxed">
            {model.summaryText}
          </p>

          {whatIf.hasData && (
            <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="energy-whatif-slider"
                  className="text-xs sm:text-sm font-semibold text-[#262A27]"
                >
                  What if your activity changed?
                </label>
                {whatIf.isModified && (
                  <button
                    type="button"
                    onClick={() => setPreviewLevel(whatIf.savedLevel)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D8D1BE] bg-[#FFFCF0] px-2.5 py-1 text-xs font-semibold text-[#223564] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>

              <input
                id="energy-whatif-slider"
                type="range"
                min={0}
                max={ACTIVITY_LEVEL_OPTIONS.length - 1}
                step={1}
                value={sliderIndex}
                aria-valuetext={`${whatIf.label}: about ${whatIf.totalKcal.toLocaleString()} kcal a day`}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  const next = ACTIVITY_LEVEL_OPTIONS[idx];
                  if (next) setPreviewLevel(next.key);
                }}
                className="w-full accent-[#3F63A8] cursor-pointer min-h-[36px]"
              />

              {/* Tick marks and end labels */}
              <div className="space-y-1">
                <div className="flex justify-between px-1" aria-hidden="true">
                  {ACTIVITY_LEVEL_OPTIONS.map((opt) => (
                    <span
                      key={opt.key}
                      className="h-2 w-0.5 rounded-full bg-[#B8B29E]"
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-[11px] font-medium text-[#5E645A]">
                  <span>Mostly sitting</span>
                  <span>Extra active</span>
                </div>
              </div>

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <output
                  htmlFor="energy-whatif-slider"
                  aria-live="polite"
                  className="text-xs sm:text-sm font-bold text-[#223564] tabular-nums"
                >
                  {whatIf.label}: about {whatIf.totalKcal.toLocaleString()} kcal a day
                </output>
                <span className="text-[11px] text-[#5E645A]">
                  Just playing, nothing is saved
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EnergyFuelChart;
