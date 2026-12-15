import React from "react";
import { BMRFormula } from "./BMRInputForm";
import {
  NeoNatureNote,
  SavedToDashboardBadge,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface BMRResultsProps {
  bmr: number;
  formula: BMRFormula;
  isSaved?: boolean;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const BMRResults: React.FC<BMRResultsProps> = ({
  bmr,
  formula,
  isSaved = false,
}) => {
  const renderFormulaExplanation = () => {
    if (formula === "mifflin-st-jeor") {
      return (
        <>
          <span className="font-semibold text-[#262A27]">Mifflin-St Jeor Equation:</span>
          <br />
          Men: (10 × weight kg) + (6.25 × height cm) − (5 × age) + 5
          <br />
          Women: (10 × weight kg) + (6.25 × height cm) − (5 × age) − 161
        </>
      );
    } else if (formula === "revised-harris-benedict") {
      return (
        <>
          <span className="font-semibold text-[#262A27]">Revised Harris-Benedict Equation:</span>
          <br />
          Men: 88.362 + (13.397 × weight kg) + (4.799 × height cm) − (5.677 × age)
          <br />
          Women: 447.593 + (9.247 × weight kg) + (3.098 × height cm) − (4.330 × age)
        </>
      );
    } else {
      return (
        <>
          <span className="font-semibold text-[#262A27]">Original Harris-Benedict Equation:</span>
          <br />
          Men: 66.5 + (13.75 × weight kg) + (5.003 × height cm) − (6.75 × age)
          <br />
          Women: 655.1 + (9.563 × weight kg) + (1.850 × height cm) − (4.676 × age)
        </>
      );
    }
  };

  return (
    <div className="space-y-5 text-left">
      {bmr <= 0 ? (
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
                Basal Metabolic Rate
              </p>
              <StatusPill status="neutral" />
            </div>
            <div className="flex items-baseline gap-2 pt-1">
              <span
                style={serifFont}
                className="text-4xl sm:text-5xl font-bold leading-none tabular-nums tracking-[-0.02em] text-[#684505]"
              >
                {Math.round(bmr)}
              </span>
              <span className="text-sm font-medium text-[#5E645A]">calories/day</span>
            </div>
            <p className="text-xs sm:text-sm text-[#4F554D] pt-1">
              Minimum daily calories required by your body at complete rest.
            </p>
          </div>

          <NeoNatureNote
            title="About Your BMR"
            tone="category"
            categoryId="metabolism"
          >
            Your BMR of{" "}
            <span className="font-semibold text-[#262A27] tabular-nums">
              {Math.round(bmr)} calories
            </span>{" "}
            supports essential baseline functions including breathing, circulation, and cellular maintenance.
          </NeoNatureNote>

          <SavedToDashboardBadge visible={isSaved} />
        </div>
      )}

      <div className="rounded-xl border border-[#EAE0C8] bg-[#FAF5E4]/65 p-4 space-y-1.5">
        <h3 className="font-semibold text-sm text-[#262A27]">Formula Reference</h3>
        <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
          {renderFormulaExplanation()}
        </p>
      </div>
    </div>
  );
};

export default BMRResults;
