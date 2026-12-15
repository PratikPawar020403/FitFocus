import React from "react";
import { HealthStatus, cn } from "@/lib/utils";
import { getBodyFatStatus, getRFMStatus } from "@/utils/calculators";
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

  const getBodyFatInterpretation = () => {
    if (bodyFat === null) return "";

    if (gender === "male") {
      if (bodyFat < 6)
        return "Essential fat level — extremely low body fat, which can pose health risks.";
      if (bodyFat >= 6 && bodyFat < 14)
        return "Athletic level — typical for athletes, excellent fitness.";
      if (bodyFat >= 14 && bodyFat < 18)
        return "Fitness level — indicates good fitness, healthy range.";
      if (bodyFat >= 18 && bodyFat < 25)
        return "Average level — typical for many men, acceptable range.";
      return "Above average — higher than recommended, may increase health risks.";
    } else {
      if (bodyFat < 16)
        return "Essential fat level — extremely low body fat, which can pose health risks.";
      if (bodyFat >= 16 && bodyFat < 23)
        return "Athletic level — typical for female athletes, excellent fitness.";
      if (bodyFat >= 23 && bodyFat < 30)
        return "Fitness level — indicates good fitness, healthy range.";
      if (bodyFat >= 30 && bodyFat < 35)
        return "Average level — typical for many women, acceptable range.";
      return "Above average — higher than recommended, may increase health risks.";
    }
  };

  const getRFMInterpretation = () => {
    if (rfm === null) return "";

    if (gender === "male") {
      if (rfm < 6) return "Very low fat — potentially unhealthy low level.";
      if (rfm >= 6 && rfm < 18) return "Healthy range — optimal fat levels for most men.";
      if (rfm >= 18 && rfm < 25)
        return "Moderately high — above optimal, consider lifestyle changes.";
      return "High fat — significantly above recommended levels, increased health risks.";
    } else {
      if (rfm < 14) return "Very low fat — potentially unhealthy low level.";
      if (rfm >= 14 && rfm < 30)
        return "Healthy range — optimal fat levels for most women.";
      if (rfm >= 30 && rfm < 35)
        return "Moderately high — above optimal, consider lifestyle changes.";
      return "High fat — significantly above recommended levels, increased health risks.";
    }
  };

  const bodyFatStatus: HealthStatus =
    bodyFat !== null ? getBodyFatStatus(bodyFat, gender) : "neutral";
  const rfmStatus: HealthStatus =
    rfm !== null ? getRFMStatus(rfm, gender) : "neutral";

  const navyRange =
    gender === "male"
      ? { min: 4, max: 35, optimalStart: 6, optimalEnd: 18 }
      : { min: 12, max: 45, optimalStart: 16, optimalEnd: 30 };

  const rfmRange =
    gender === "male"
      ? { min: 4, max: 35, optimalStart: 6, optimalEnd: 18 }
      : { min: 12, max: 45, optimalStart: 14, optimalEnd: 30 };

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
              <StatusPill status={bodyFatStatus} />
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
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-1.5">
                    <span
                      style={serifFont}
                      className={cn(
                        "text-4xl sm:text-5xl font-bold leading-none tabular-nums tracking-[-0.02em]",
                        theme.valueText
                      )}
                    >
                      {bodyFat.toFixed(1)}%
                    </span>
                  </div>
                  <span className="text-xs font-medium text-[#5E645A] capitalize">
                    {gender}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4F554D]">
                  {getBodyFatInterpretation()}
                </p>

                <ScaleRangeBar
                  value={bodyFat}
                  min={navyRange.min}
                  max={navyRange.max}
                  optimalStart={navyRange.optimalStart}
                  optimalEnd={navyRange.optimalEnd}
                  status={bodyFatStatus}
                  unit="%"
                  segments={[
                    { label: "Essential", range: gender === "male" ? "<6%" : "<16%" },
                    { label: "Athletic", range: gender === "male" ? "6–14%" : "16–23%" },
                    { label: "Fitness", range: gender === "male" ? "14–18%" : "23–30%" },
                    { label: "Average", range: gender === "male" ? "18–25%" : "30–35%" },
                    { label: "Above", range: gender === "male" ? "25%+" : "35%+" },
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
              <StatusPill status={rfmStatus} />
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
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    style={serifFont}
                    className={cn(
                      "text-4xl sm:text-5xl font-bold leading-none tabular-nums tracking-[-0.02em]",
                      theme.valueText
                    )}
                  >
                    {rfm.toFixed(1)}%
                  </span>
                  <span className="text-xs font-medium text-[#5E645A] capitalize">
                    {gender}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#4F554D]">
                  {getRFMInterpretation()}
                </p>

                <ScaleRangeBar
                  value={rfm}
                  min={rfmRange.min}
                  max={rfmRange.max}
                  optimalStart={rfmRange.optimalStart}
                  optimalEnd={rfmRange.optimalEnd}
                  status={rfmStatus}
                  unit="%"
                  segments={[
                    { label: "Low", range: gender === "male" ? "<6%" : "<14%" },
                    { label: "Healthy", range: gender === "male" ? "6–18%" : "14–30%" },
                    { label: "Moderate", range: gender === "male" ? "18–25%" : "30–35%" },
                    { label: "High", range: gender === "male" ? "25%+" : "35%+" },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </NeoNatureCard>

      {(bodyFat !== null || rfm !== null) && (
        <div className="space-y-4">
          <NeoNatureNote
            title={
              bodyFatStatus === "optimal"
                ? "Healthy Body Fat Range"
                : bodyFatStatus === "warning"
                  ? "Worth a Look"
                  : "Needs Care"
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
              ? "Your body fat percentage is in a healthy range. Maintain your current lifestyle habits."
              : bodyFatStatus === "warning" &&
                  bodyFat !== null &&
                  bodyFat < (gender === "male" ? 6 : 16)
                ? "Your body fat percentage is below the essential fat level. This may affect your health and hormone function."
                : bodyFatStatus === "warning"
                  ? "Your body fat percentage is above the recommended range. Consider lifestyle adjustments."
                  : "Your body fat percentage indicates increased health risks. Consider consulting with a healthcare professional."}
          </NeoNatureNote>

          <SavedToDashboardBadge visible={isSaved} />
        </div>
      )}
    </div>
  );
};

export default BodyFatResults;
