import React from "react";
import {
  NeoNatureNote,
  SavedToDashboardBadge,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface TDEEResultsProps {
  bmr: number;
  tdee: number;
  activityLevel: "sedentary" | "light" | "moderate" | "active" | "very-active";
  isSaved?: boolean;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const TDEEResults: React.FC<TDEEResultsProps> = ({
  bmr,
  tdee,
  activityLevel,
  isSaved = false,
}) => {
  const activityDescriptions = {
    sedentary: "Desk job, mostly sitting, minimal intentional exercise",
    light: "Desk job + a walk or two, or 1–3 light sessions per week",
    moderate: "Mostly seated work + 3–5 solid workouts per week",
    active: "On your feet often or 6–7 vigorous sessions per week",
    "very-active": "Physical job plus daily hard training",
  };

  const activityMultipliers = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    "very-active": 1.9,
  };

  const minRange = Math.round(tdee * 0.9);
  const maxRange = Math.round(tdee * 1.1);

  return (
    <div className="space-y-5 text-left">
      {tdee <= 0 ? (
        <div
          className="rounded-2xl border border-dashed border-[#E3D8BC] bg-[#FAF5E4]/75 p-7 text-center space-y-3.5"
          aria-live="polite"
        >
          <div className="mx-auto max-w-xs space-y-2.5 opacity-65" aria-hidden="true">
            <div className="mx-auto h-8 w-28 rounded-full bg-[#FBEAC0]" />
            <div className="mx-auto h-3 w-40 rounded-full bg-[#EAE3CF]" />
          </div>
          <p className="text-sm font-medium text-[#5E645A]">
            Your result will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5 animate-in fade-in duration-500 motion-reduce:animate-none">
          <div className="rounded-2xl border border-[#EAE0C8] bg-[#FAF5E4]/75 p-5 sm:p-6 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E645A]">
                Total Daily Energy Expenditure
              </p>
              <StatusPill status="neutral" />
            </div>
            <div className="flex items-baseline gap-2 pt-1 flex-wrap">
              <span
                style={serifFont}
                className="text-4xl sm:text-5xl font-bold leading-none tabular-nums tracking-[-0.02em] text-[#684505]"
              >
                {minRange}–{maxRange}
              </span>
              <span className="text-sm font-medium text-[#5E645A]">
                calories/day (mid {Math.round(tdee)})
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4F554D] pt-1">
              Shown as a ±10% range because activity estimates naturally vary day to day.
            </p>
          </div>

          {bmr > 0 && (
            <NeoNatureNote
              title="Basal Metabolic Rate (BMR)"
              tone="category"
              categoryId="metabolism"
            >
              Your resting burn is{" "}
              <span className="font-semibold text-[#262A27] tabular-nums">
                {Math.round(bmr)} calories/day
              </span>
              , representing baseline energy needed at complete rest.
            </NeoNatureNote>
          )}

          <div className="rounded-xl border border-[#EAE0C8] bg-[#FAF5E4]/65 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold text-sm text-[#262A27] capitalize">
                Activity: {activityLevel.replace("-", " ")}
              </h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#FBEAC0] text-[#664405] tabular-nums">
                {activityMultipliers[activityLevel]}× multiplier
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#4F554D]">
              {activityDescriptions[activityLevel]}
            </p>
            <p className="text-xs text-[#5E645A] tabular-nums pt-2 border-t border-[#EAE0C8]">
              TDEE = {Math.round(bmr)} × {activityMultipliers[activityLevel]} ={" "}
              <span className="font-semibold text-[#262A27]">
                {Math.round(tdee)} calories/day
              </span>
            </p>
          </div>

          <SavedToDashboardBadge visible={isSaved} />
        </div>
      )}
    </div>
  );
};

export default TDEEResults;
