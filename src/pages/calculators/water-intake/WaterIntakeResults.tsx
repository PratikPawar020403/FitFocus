import React from "react";
import { Droplet } from "lucide-react";
import {
  NeoNatureCard,
  SavedToDashboardBadge,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface WaterIntakeResultsProps {
  waterIntake: number | null;
  weight: number;
  isSaved?: boolean;
  resultHeadingRef?: React.RefObject<HTMLHeadingElement>;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WaterIntakeResults: React.FC<WaterIntakeResultsProps> = ({
  waterIntake,
  weight,
  isSaved = false,
  resultHeadingRef,
}) => {
  if (waterIntake === null) {
    return (
      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-5">
          <h2
            ref={resultHeadingRef}
            tabIndex={-1}
            style={serifFont}
            className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
          >
            Your Daily Water Target
          </h2>
          <div
            className="rounded-2xl border border-dashed border-[#CFD9EA] bg-[#FAF5E4]/75 p-7 text-center space-y-3.5"
            aria-live="polite"
          >
            <div className="mx-auto max-w-xs space-y-2.5 opacity-65" aria-hidden="true">
              <div className="mx-auto h-8 w-24 rounded-full bg-[#DDE6F5]" />
              <div className="flex justify-center gap-1.5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Droplet key={i} className="h-4 w-4 text-[#4967AC]/45" />
                ))}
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

  const cups = Math.round(waterIntake * 4.22675);
  const ounces = Math.round(waterIntake * 33.814);

  const totalDrops = 8;
  const filledDrops = Math.min(
    totalDrops,
    Math.round((waterIntake / 3) * totalDrops)
  );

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
            Your Daily Water Target
          </h2>
          <StatusPill status="neutral" />
        </div>

        <div className="rounded-2xl border border-[#D5DEEC] bg-[#FAF5E4]/75 p-5 text-center space-y-1">
          <p
            style={serifFont}
            className="text-4xl sm:text-5xl font-bold leading-none tabular-nums text-[#223564]"
          >
            {waterIntake.toFixed(1)}
          </p>
          <p className="text-sm font-medium text-[#5E645A]">Liters per day</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#D5DEEC] bg-[#F1F5FB] p-3.5 text-center">
            <p
              style={serifFont}
              className="text-2xl font-bold tabular-nums text-[#223564]"
            >
              {cups}
            </p>
            <p className="text-xs text-[#5E645A]">8 oz Cups</p>
          </div>
          <div className="rounded-xl border border-[#D5DEEC] bg-[#F1F5FB] p-3.5 text-center">
            <p
              style={serifFont}
              className="text-2xl font-bold tabular-nums text-[#223564]"
            >
              {ounces}
            </p>
            <p className="text-xs text-[#5E645A]">Fluid Ounces</p>
          </div>
        </div>

        <div className="flex justify-center gap-1.5 pt-1" aria-hidden="true">
          {Array.from({ length: totalDrops }).map((_, i) => (
            <Droplet
              key={i}
              className={`h-5 w-5 ${
                i < filledDrops
                  ? "text-[#4967AC] fill-[#4967AC]"
                  : "text-[#B4C5E4]"
              }`}
            />
          ))}
        </div>

        <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
          Informational estimate for a body weight of{" "}
          <span className="font-semibold text-[#262A27] tabular-nums">
            {weight} kg
          </span>
          . Fluid needs vary with exercise, heat, and diet — and if you have heart, kidney, or liver conditions with fluid restrictions, always follow your clinician's advice.
        </p>

        <SavedToDashboardBadge visible={isSaved} />
      </div>
    </NeoNatureCard>
  );
};

export default WaterIntakeResults;
