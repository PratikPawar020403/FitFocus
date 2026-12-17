import React, { useState } from "react";
import { UserMetrics } from "@/utils/storage";
import { EthnicityBackground } from "@/utils/calculators/clinicalConfig";
import { isLowWeightOrLowFat } from "@/utils/calculators/safetyGuards";
import { cn } from "@/lib/utils";
import WeightWaistScatterChart from "./WeightWaistScatterChart";
import EnergyFuelChart from "./EnergyFuelChart";

interface PicturesSectionProps {
  metrics: UserMetrics;
  profile: {
    gender?: "male" | "female";
    age?: number;
    isUnder18?: boolean;
    adultConfirmed?: boolean;
    ethnicityBackground?: EthnicityBackground;
    height?: number;
  };
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const PicturesSection: React.FC<PicturesSectionProps> = ({ metrics, profile }) => {
  const [activeTab, setActiveTab] = useState<"body" | "energy">("body");
  const lowWeightOrFat = isLowWeightOrLowFat(metrics, profile);

  const tabs: Array<{ id: "body" | "energy"; label: string }> = [
    { id: "body", label: "Body" },
    { id: "energy", label: "Energy and fuel" },
  ];

  return (
    <section
      aria-labelledby="pictures-heading"
      className="relative overflow-hidden rounded-2xl border border-[#E4DEC9] bg-[#FCF9F0] shadow-[0_6px_22px_rgba(45,42,30,0.05)] p-5 sm:p-6 space-y-5 text-left"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(#2d2a1e 0.65px, transparent 0.65px)",
          backgroundSize: "10px 10px",
        }}
      />

      <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2
          id="pictures-heading"
          style={serifFont}
          className="text-xl sm:text-2xl font-bold tracking-[-0.015em] text-[#262A27]"
        >
          Your numbers in pictures
        </h2>

        <div
          role="tablist"
          aria-label="Chart categories"
          className="flex items-center gap-1.5 overflow-x-auto rounded-full bg-[#EFEAD8] p-1 max-w-full"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                  selected
                    ? "bg-[#4E6B24] text-white shadow-sm"
                    : "text-[#4F554D] hover:text-[#262A27]"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative">
        {activeTab === "body" ? (
          <WeightWaistScatterChart
            bmi={metrics.bmi}
            whtr={metrics.whtr}
            heightCm={profile.height}
            age={profile.age}
            isUnder18={profile.isUnder18}
            adultConfirmed={profile.adultConfirmed}
            ethnicityBackground={profile.ethnicityBackground}
          />
        ) : (
          <EnergyFuelChart
            bmr={metrics.bmr}
            tdee={metrics.tdee}
            proteinRange={metrics.proteinRange}
            lowWeightOrFat={lowWeightOrFat}
          />
        )}
      </div>
    </section>
  );
};

export default PicturesSection;
