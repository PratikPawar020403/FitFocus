import React from "react";
import { HealthStatus } from "@/lib/utils";
import {
  NeoNatureCard,
  SavedToDashboardBadge,
  ScaleRangeBar,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface DailyStepsResultsProps {
  steps: number | null;
  status: string;
  description: string;
  age: number;
  isSaved?: boolean;
  resultHeadingRef?: React.RefObject<HTMLHeadingElement>;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const DailyStepsResults: React.FC<DailyStepsResultsProps> = ({
  steps,
  status,
  description,
  age,
  isSaved = false,
  resultHeadingRef,
}) => {
  if (steps === null) {
    return (
      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-5">
          <h2
            ref={resultHeadingRef}
            tabIndex={-1}
            style={serifFont}
            className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
          >
            Your Daily Steps Assessment
          </h2>
          <div
            className="rounded-2xl border border-dashed border-[#CFD9EA] bg-[#FAF5E4]/75 p-7 text-center space-y-3.5"
            aria-live="polite"
          >
            <div className="mx-auto max-w-xs space-y-2.5 opacity-65" aria-hidden="true">
              <div className="mx-auto h-8 w-24 rounded-full bg-[#DDE6F5]" />
              <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                <div className="absolute inset-y-0 left-[45%] w-[45%] rounded-full bg-[#C8DCA4]" />
                <div className="absolute top-1/2 -translate-y-1/2 left-[62%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#4967AC]" />
              </div>
            </div>
            <p className="text-sm font-medium text-[#5E645A]">
              Your result will appear here.
            </p>
          </div>
        </div>
      </NeoNatureCard>
    );
  }

  const caloriesBurned = Math.round(steps * 0.04);
  const distanceKm = Math.round(((steps * 0.7163) / 1000) * 10) / 10;
  const distanceMiles = Math.round(distanceKm * 0.62137 * 10) / 10;

  const targetSteps = age >= 60 ? 8000 : 10000;
  const optimalStart = age >= 60 ? 6000 : 8000;
  const resolvedStatus = (
    status === "optimal" || status === "warning" || status === "risk"
      ? status
      : "neutral"
  ) as HealthStatus;

  return (
    <NeoNatureCard categoryId="lifestyle">
      <div className="p-5 sm:p-6 space-y-5 animate-in fade-in duration-500 motion-reduce:animate-none">
        <div className="flex items-center justify-between gap-2">
          <h2
            ref={resultHeadingRef}
            tabIndex={-1}
            style={serifFont}
            className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
          >
            Your Daily Steps Assessment
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <StatusPill
              status={resolvedStatus === "optimal" ? "optimal" : "neutral"}
              labelOverride={resolvedStatus === "optimal" ? undefined : "Building"}
            />
            <span className="text-xs font-medium text-[#5E645A]">
              {description}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D5DEEC] bg-[#FAF5E4]/75 p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p
                style={serifFont}
                className="text-4xl sm:text-5xl font-bold leading-none tabular-nums text-[#223564]"
              >
                {steps.toLocaleString()}
              </p>
              <p className="text-xs text-[#5E645A] mt-1">steps per day</p>
            </div>
            <span className="text-xs font-medium text-[#5E645A]">
              Benchmark for age {age}
            </span>
          </div>

          <ScaleRangeBar
            value={steps}
            min={0}
            max={targetSteps + 2000}
            optimalStart={optimalStart}
            optimalEnd={targetSteps + 2000}
            status={resolvedStatus}
            segments={[
              { label: "Room to grow", range: "0" },
              { label: "Building", range: (targetSteps / 2).toLocaleString() },
              { label: "Active", range: `${targetSteps.toLocaleString()}+` },
            ]}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#D5DEEC] bg-[#F1F5FB] p-3.5 text-center">
            <p
              style={serifFont}
              className="text-2xl font-bold tabular-nums text-[#223564]"
            >
              {caloriesBurned}
            </p>
            <p className="text-xs text-[#5E645A]">Est. calories burned</p>
          </div>
          <div className="rounded-xl border border-[#D5DEEC] bg-[#F1F5FB] p-3.5 text-center">
            <p
              style={serifFont}
              className="text-2xl font-bold tabular-nums text-[#223564]"
            >
              {distanceKm} km
            </p>
            <p className="text-xs text-[#5E645A]">~{distanceMiles} miles</p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
          {age >= 60
            ? "For adults 60 and older, 6,000–8,000 steps/day sits in a strong range — and every extra 1,000 steps helps."
            : "For adults under 60, 8,000–10,000 steps/day sits in a strong range — and every extra 1,000 steps helps."}
        </p>

        <SavedToDashboardBadge visible={isSaved} />
      </div>
    </NeoNatureCard>
  );
};

export default DailyStepsResults;
