import React from "react";
import { cn, formatNumber, HealthStatus } from "@/lib/utils";
import { HeartPulse, Heart, Clock } from "lucide-react";
import { getRHRDescription } from "@/utils/calculators/fitness";
import {
  NeoNatureCard,
  NeoNatureNote,
  SavedToDashboardBadge,
  ScaleRangeBar,
  StaleResultBanner,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface HeartRateResultsProps {
  hasCalculated: boolean;
  restingHR: number;
  mhr: number;
  targetHR: {
    lower: number;
    upper: number;
  };
  rhrStatus: HealthStatus;
  intensityLevel: "moderate" | "vigorous";
  isSaved: boolean;
  isStale: boolean;
  resultHeadingRef: React.RefObject<HTMLHeadingElement>;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const HeartRateResults: React.FC<HeartRateResultsProps> = ({
  hasCalculated,
  restingHR,
  mhr,
  targetHR,
  rhrStatus,
  intensityLevel,
  isSaved,
  isStale,
  resultHeadingRef,
}) => {
  if (!hasCalculated) {
    return (
      <div className="space-y-4 text-left">
        <NeoNatureCard categoryId="cardiovascular">
          <div className="p-5 sm:p-6 space-y-5">
            <h2
              ref={resultHeadingRef}
              tabIndex={-1}
              style={serifFont}
              className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
            >
              Your Results
            </h2>
            <div
              className="rounded-2xl border border-dashed border-[#E4D1C7] bg-[#FAF5E4]/75 p-7 text-center space-y-3.5"
              aria-live="polite"
            >
              <div
                className="mx-auto max-w-xs space-y-2.5 opacity-60"
                aria-hidden="true"
              >
                <div className="mx-auto h-8 w-24 rounded-full bg-[#F7DFD6]" />
                <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                  <div className="absolute inset-y-0 left-[18%] w-[30%] rounded-full bg-[#C8DCA4]" />
                  <div className="absolute top-1/2 -translate-y-1/2 left-[34%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#C96D4B]" />
                </div>
              </div>
              <p className="text-sm font-medium text-[#5E645A]">
                Your result will appear here.
              </p>
            </div>
          </div>
        </NeoNatureCard>

        <NeoNatureNote
          title="Benefits of Exercising in Your Target Zone"
          tone="category"
          categoryId="cardiovascular"
        >
          Improved cardiovascular endurance, efficient aerobic energy expenditure, stronger heart muscle conditioning, and reduced risk of overtraining.
        </NeoNatureNote>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-left animate-in fade-in duration-500 motion-reduce:animate-none">
      <StaleResultBanner visible={isStale} />

      <div
        className={cn(
          "space-y-4 transition-opacity duration-200",
          isStale && "opacity-70"
        )}
      >
        <NeoNatureCard categoryId="cardiovascular">
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <HeartPulse className="h-4 w-4 text-[#B14E2F]" aria-hidden="true" />
                  <h2
                    ref={resultHeadingRef}
                    tabIndex={-1}
                    style={serifFont}
                    className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
                  >
                    Resting Heart Rate (RHR)
                  </h2>
                </div>
                <p className="mt-2 flex items-baseline gap-1.5">
                  <span
                    style={serifFont}
                    className="text-3xl sm:text-4xl font-bold tabular-nums text-[#7A3018]"
                  >
                    {formatNumber(restingHR, 0)}
                  </span>
                  <span className="text-sm font-medium text-[#5E645A]">bpm</span>
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <StatusPill status={rhrStatus} />
                <span className="text-xs font-medium text-[#5E645A]">
                  {getRHRDescription(restingHR)}
                </span>
              </div>
            </div>

            <ScaleRangeBar
              value={restingHR}
              min={45}
              max={110}
              optimalStart={50}
              optimalEnd={70}
              status={rhrStatus}
              unit="bpm"
            />

            <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
              Beats per minute while at complete rest. Lower resting heart rates typically reflect stronger cardiovascular efficiency.
            </p>

            <div className="rounded-xl border border-[#E9D8CE] bg-[#FAF5E4]/75 p-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5E645A] mb-2">
                Reference Ranges
              </h3>
              <ul className="text-xs space-y-1 text-[#4F554D] grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                <li>• Below 60 bpm: Athletic</li>
                <li>• 60–70 bpm: Good</li>
                <li>• 70–80 bpm: Average</li>
                <li>• 80–100 bpm: Above Average</li>
                <li>• Above 100 bpm: High (Tachycardia)</li>
              </ul>
            </div>
          </div>
        </NeoNatureCard>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <NeoNatureCard categoryId="cardiovascular">
            <div className="p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-[#B14E2F]" aria-hidden="true" />
                <h2
                  style={serifFont}
                  className="text-base sm:text-lg font-bold text-[#262A27]"
                >
                  Maximum Heart Rate
                </h2>
              </div>
              <p className="flex items-baseline gap-1.5 pt-1">
                <span
                  style={serifFont}
                  className="text-3xl font-bold tabular-nums text-[#7A3018]"
                >
                  {formatNumber(mhr, 0)}
                </span>
                <span className="text-sm font-medium text-[#5E645A]">bpm</span>
              </p>
              <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
                Estimated cardiovascular upper ceiling using the Tanaka formula (208 − 0.7 × Age).
              </p>
            </div>
          </NeoNatureCard>

          <NeoNatureCard categoryId="cardiovascular">
            <div className="p-5 space-y-2">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#B14E2F]" aria-hidden="true" />
                <h2
                  style={serifFont}
                  className="text-base sm:text-lg font-bold text-[#262A27]"
                >
                  Target Training Zone
                </h2>
              </div>
              <p className="flex items-baseline gap-1.5 pt-1">
                <span
                  style={serifFont}
                  className="text-3xl font-bold tabular-nums text-[#7A3018]"
                >
                  {formatNumber(targetHR.lower, 0)}–{formatNumber(targetHR.upper, 0)}
                </span>
                <span className="text-sm font-medium text-[#5E645A]">bpm</span>
              </p>
              <span className="inline-block text-xs font-semibold px-2.5 py-0.5 bg-[#F7DFD6] text-[#782E16] rounded-full">
                {intensityLevel === "moderate"
                  ? "Moderate (50–70%)"
                  : "Vigorous (70–85%)"}
              </span>
              <p className="text-xs text-[#5E645A] leading-relaxed">
                Calculated as a percentage of your Maximum Heart Rate (MHR).
              </p>
            </div>
          </NeoNatureCard>
        </div>
      </div>

      <SavedToDashboardBadge visible={isSaved} />

      <NeoNatureNote
        title="Benefits of Exercising in Your Target Zone"
        tone="category"
        categoryId="cardiovascular"
      >
        Improved cardiovascular endurance, efficient aerobic energy expenditure, stronger heart muscle conditioning, and reduced risk of overtraining.
      </NeoNatureNote>
    </div>
  );
};

export default HeartRateResults;
