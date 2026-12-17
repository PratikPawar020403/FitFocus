import React, { useState } from "react";
import { HealthStatus, cn } from "@/lib/utils";
import {
  doesBodyFatBandStraddle,
  getBodyFatAgeBand,
  getBodyFatRange,
  getBodyFatStatus,
  getRFMStatus,
} from "@/utils/calculators";
import { storage } from "@/utils/storage";
import { STATUS_PILL_META } from "@/components/calculators/NeoNatureResultPrimitives";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  NeoNatureNote,
  SavedToDashboardBadge,
  ScaleRangeBar,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface BodyFatResultsProps {
  bodyFat: number | null;
  rfm: number | null;
  gender: "male" | "female";
  isSaved?: boolean;
  resultHeadingRef?: React.RefObject<HTMLHeadingElement>;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const BodyFatResults = ({
  bodyFat,
  rfm,
  gender,
  isSaved = false,
  resultHeadingRef,
}: BodyFatResultsProps) => {
  const theme = CALCULATOR_CATEGORY_THEMES["body-composition"];
  const storedAge = storage.getProfile().age;
  const [customAge, setCustomAge] = useState<number>(storedAge ?? 30);
  const [editingAge, setEditingAge] = useState(false);
  const [hasCustomAge, setHasCustomAge] = useState(Boolean(storedAge));
  const profileAge = customAge;
  const ageBand = getBodyFatAgeBand(gender, profileAge);
  const navyStraddles =
    bodyFat !== null ? doesBodyFatBandStraddle(bodyFat, gender, profileAge) : false;
  const rfmStraddles =
    rfm !== null ? doesBodyFatBandStraddle(rfm, gender, profileAge) : false;

  const getBodyFatInterpretation = (val: number | null) => {
    if (val === null) return "";
    if (val < ageBand.low) {
      return "Below the usual range for your age — very low body fat isn't something to chase down further.";
    }
    if (val <= ageBand.optimalMax) {
      return `Right in the usual range for your age band (${ageBand.low}–${ageBand.optimalMax}%).`;
    }
    if (val <= ageBand.upperPeekMax) {
      return `Slightly above the usual range for your age band (${ageBand.low}–${ageBand.optimalMax}%).`;
    }
    return "Higher body fat estimate — tape-measure formulas carry about ±4% uncertainty.";
  };

  const bodyFatStatus: HealthStatus =
    bodyFat !== null ? getBodyFatStatus(bodyFat, gender, profileAge) : "neutral";
  const rfmStatus: HealthStatus =
    rfm !== null ? getRFMStatus(rfm, gender, profileAge) : "neutral";

  const navyRange = {
    min: gender === "male" ? 4 : 12,
    max: gender === "male" ? 35 : 46,
    optimalStart: ageBand.low,
    optimalEnd: ageBand.optimalMax,
  };

  const rfmRange = navyRange;
  const navyBandRange = bodyFat !== null ? getBodyFatRange(bodyFat) : null;
  const rfmBandRange = rfm !== null ? getBodyFatRange(rfm) : null;
  const methodsDisagree =
    bodyFat !== null && rfm !== null && Math.abs(bodyFat - rfm) > 5;

  return (
    <div className="space-y-5 text-left">
      <NeoNatureCard categoryId="body-composition">
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2
              ref={resultHeadingRef}
              tabIndex={-1}
              style={serifFont}
              className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
            >
              Body Fat Percentage (Navy Method)
            </h2>
            {bodyFat !== null ? (
              <StatusPill
                status={bodyFatStatus}
                labelOverride={
                  navyStraddles
                    ? "Either side of the usual range"
                    : undefined
                }
              />
            ) : (
              <span className="text-xs font-medium text-[#5E645A] capitalize">
                {gender}
              </span>
            )}
          </div>

          {bodyFat === null ? (
            <div
              className="rounded-2xl border border-dashed border-[#D6CEB8] bg-[#FAF5E4]/75 p-6 text-center space-y-3.5"
              aria-live="polite"
            >
              <div className="mx-auto max-w-xs space-y-2.5 opacity-60" aria-hidden="true">
                <div className="mx-auto h-7 w-20 rounded-full bg-[#DCE9C2]" />
                <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                  <div className="absolute inset-y-0 left-[20%] w-[36%] rounded-full bg-[#C8DCA4]" />
                  <div className="absolute top-1/2 -translate-y-1/2 left-[36%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#7B9949]" />
                </div>
              </div>
              <p className="text-sm font-medium text-[#5E645A]">
                Your result will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in duration-500 motion-reduce:animate-none">
              <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span
                      style={serifFont}
                      className={cn(
                        "text-3xl sm:text-4xl font-bold leading-none tabular-nums tracking-[-0.02em]",
                        theme.valueText
                      )}
                    >
                      {navyBandRange ? `${navyBandRange.low.toFixed(1)}–${navyBandRange.high.toFixed(1)}%` : `${bodyFat.toFixed(1)}%`}
                    </span>
                    <span className="text-xs font-medium text-[#5E645A] tabular-nums">
                      (est. {bodyFat.toFixed(1)}% ±4%)
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#5E645A] capitalize">
                    {gender}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4F554D]">
                  {getBodyFatInterpretation(bodyFat)}
                </p>

                <ScaleRangeBar
                  value={bodyFat}
                  min={navyRange.min}
                  max={navyRange.max}
                  optimalStart={navyRange.optimalStart}
                  optimalEnd={navyRange.optimalEnd}
                  status={bodyFatStatus}
                  unit="%"
                  uncertaintyMargin={4}
                  segments={[
                    { label: "Low", range: `<${ageBand.low}%` },
                    { label: "Usual", range: `${ageBand.low}–${ageBand.optimalMax}%` },
                    { label: "Peek", range: `${ageBand.optimalMax}–${ageBand.upperPeekMax}%` },
                    { label: "Higher", range: `${ageBand.upperPeekMax}%+` },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </NeoNatureCard>

      <NeoNatureCard categoryId="body-composition">
        <div className="p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2
              style={serifFont}
              className="text-lg sm:text-xl font-bold text-[#262A27]"
            >
              Relative Fat Mass (RFM)
            </h2>
            {rfm !== null ? (
              <StatusPill
                status={rfmStatus}
                labelOverride={
                  rfmStraddles
                    ? "Either side of the usual range"
                    : undefined
                }
              />
            ) : (
              <span className="text-xs font-medium text-[#5E645A] capitalize">
                {gender}
              </span>
            )}
          </div>

          {rfm === null ? (
            <div
              className="rounded-2xl border border-dashed border-[#D6CEB8] bg-[#FAF5E4]/75 p-6 text-center space-y-3.5"
              aria-live="polite"
            >
              <div className="mx-auto max-w-xs space-y-2.5 opacity-60" aria-hidden="true">
                <div className="mx-auto h-7 w-20 rounded-full bg-[#DCE9C2]" />
                <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                  <div className="absolute inset-y-0 left-[22%] w-[34%] rounded-full bg-[#C8DCA4]" />
                  <div className="absolute top-1/2 -translate-y-1/2 left-[38%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#7B9949]" />
                </div>
              </div>
              <p className="text-sm font-medium text-[#5E645A]">
                Your result will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in duration-500 motion-reduce:animate-none">
              <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-2 flex-wrap">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span
                      style={serifFont}
                      className={cn(
                        "text-3xl sm:text-4xl font-bold leading-none tabular-nums tracking-[-0.02em]",
                        theme.valueText
                      )}
                    >
                      {rfmBandRange ? `${rfmBandRange.low.toFixed(1)}–${rfmBandRange.high.toFixed(1)}%` : `${rfm.toFixed(1)}%`}
                    </span>
                    <span className="text-xs font-medium text-[#5E645A] tabular-nums">
                      (est. {rfm.toFixed(1)}% ±4%)
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#5E645A] capitalize">
                    {gender}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4F554D]">
                  {getBodyFatInterpretation(rfm)}
                </p>

                <ScaleRangeBar
                  value={rfm}
                  min={rfmRange.min}
                  max={rfmRange.max}
                  optimalStart={rfmRange.optimalStart}
                  optimalEnd={rfmRange.optimalEnd}
                  status={rfmStatus}
                  unit="%"
                  uncertaintyMargin={4}
                  segments={[
                    { label: "Low", range: `<${ageBand.low}%` },
                    { label: "Usual", range: `${ageBand.low}–${ageBand.optimalMax}%` },
                    { label: "Peek", range: `${ageBand.optimalMax}–${ageBand.upperPeekMax}%` },
                    { label: "Higher", range: `${ageBand.upperPeekMax}%+` },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </NeoNatureCard>

      {(bodyFat !== null || rfm !== null) && (
        <div className="space-y-4">
          {methodsDisagree && (
            <NeoNatureNote
              title="These two methods disagree — here's why"
              tone="warning"
            >
              Navy and RFM differ by {Math.abs((bodyFat ?? 0) - (rfm ?? 0)).toFixed(1)} points here. Navy uses neck and hip circumferences, while RFM relies strictly on height-to-waist ratio — different body proportions (like a wider hip or thicker neck) can pull them apart.
            </NeoNatureNote>
          )}

          {!hasCustomAge && !editingAge && (
            <button
              type="button"
              onClick={() => setEditingAge(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE2CE] bg-[#FAF5E4] px-3 py-1 text-xs font-medium text-[#25472F] hover:bg-[#EFEAD8]"
            >
              Using age 30, change
            </button>
          )}
          {editingAge && (
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="bf-age-inline" className="font-medium text-[#262A27]">
                Age:
              </label>
              <input
                id="bf-age-inline"
                type="number"
                min={18}
                max={100}
                value={customAge}
                onChange={(e) => {
                  const val = Math.max(18, Math.min(100, Number(e.target.value) || 30));
                  setCustomAge(val);
                  setHasCustomAge(true);
                  storage.saveProfile({ age: val });
                }}
                className="w-20 rounded-lg border border-[#DCE2CE] bg-[#FAF5E4] px-2 py-1 text-xs text-[#262A27]"
              />
              <button
                type="button"
                onClick={() => setEditingAge(false)}
                className="rounded-full bg-[#4E6B24] px-2.5 py-1 text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          )}

          <NeoNatureNote
            title={
              navyStraddles
                ? "Either side of the usual range"
                : STATUS_PILL_META[bodyFatStatus].label
            }
            tone={
              bodyFatStatus === "optimal"
                ? "optimal"
                : bodyFatStatus === "warning"
                  ? "warning"
                  : "risk"
            }
          >
            {bodyFatStatus === "optimal"
              ? "Your estimated body fat range sits right in the usual band for your age (Gallagher et al., 2000). Tape-measure formulas are rough guides (~±4%), not lab scans."
              : bodyFat !== null && bodyFat < ageBand.low
                ? "Your estimate sits below the usual range for your age (Gallagher et al., 2000). Very low body fat can affect energy and hormones, so it isn't something to push lower."
                : "Your estimate sits above the usual band for your age (Gallagher et al., 2000). Pairing this with Waist-to-Height Ratio gives more context than any single percentage."}
          </NeoNatureNote>

          <NeoNatureNote
            title="Tape-measure guide"
            tone="category"
            categoryId="body-composition"
          >
            Keep the tape snug without indenting skin, and measure after a normal breath out. For U.S. Navy: men measure waist at the navel, women at the narrowest point; neck just below the larynx; hips at the widest point. For WHO waist ratios, measure midway between your lowest rib and top of your hip bone.
          </NeoNatureNote>

          <SavedToDashboardBadge visible={isSaved} />
        </div>
      )}
    </div>
  );
};

export default BodyFatResults;
