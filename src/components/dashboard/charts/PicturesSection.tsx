import React, { useState } from "react";
import { UserMetrics } from "@/utils/storage";
import { EthnicityBackground } from "@/utils/calculators/clinicalConfig";
import { isLowWeightOrLowFat } from "@/utils/calculators/safetyGuards";
import {
  ActivityLevelKey,
  getHeartZonesChartModel,
} from "@/utils/calculators/chartSummaries";
import { cn } from "@/lib/utils";
import type { UnitSystem } from "@/utils/calculators/units";
import type { CopyDepth } from "@/utils/calculators/copyDepth";
import WeightWaistScatterChart from "./WeightWaistScatterChart";
import BodyFatTwoMethodsChart from "./BodyFatTwoMethodsChart";
import StringTestChart from "./StringTestChart";
import EnergyFuelChart from "./EnergyFuelChart";
import HeartZonesChart from "./HeartZonesChart";
import LifestyleChartsPanel from "./LifestyleChartsPanel";

interface PicturesSectionProps {
  metrics: UserMetrics;
  profile: {
    gender?: "male" | "female";
    age?: number;
    isUnder18?: boolean;
    adultConfirmed?: boolean;
    ethnicityBackground?: EthnicityBackground;
    height?: number;
    waistWho?: number;
    activityLevel?: ActivityLevelKey;
  };
  unitSystem?: UnitSystem;
  copyDepth?: CopyDepth;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const PicturesSection: React.FC<PicturesSectionProps> = ({
  metrics,
  profile,
  unitSystem = "metric",
  copyDepth = "simple",
}) => {
  const [activeTab, setActiveTab] = useState<"body" | "heart" | "energy" | "lifestyle">("body");
  const lowWeightOrFat = isLowWeightOrLowFat(metrics, profile);

  const hasHeartInputs = Boolean(
    metrics.mhr || metrics.restingHeartRate || metrics.targetHeartRate
  );
  const heartModel = getHeartZonesChartModel({
    age: profile.age,
    restingHR: metrics.restingHeartRate,
    targetHeartRate: metrics.targetHeartRate,
  });
  const showHeartTab = hasHeartInputs && heartModel.visible;

  const showLifestyleTab = Boolean(
    (typeof metrics.dailySteps === "number" && typeof profile.age === "number" && profile.age > 0) ||
      typeof metrics.sleepEfficiency === "number" ||
      typeof metrics.waterIntake === "number"
  );

  const tabs: Array<{ id: "body" | "heart" | "energy" | "lifestyle"; label: string }> = [
    { id: "body", label: "Body" },
    ...(showHeartTab ? [{ id: "heart" as const, label: "Heart" }] : []),
    { id: "energy", label: "Energy and fuel" },
    ...(showLifestyleTab ? [{ id: "lifestyle" as const, label: "Lifestyle" }] : []),
  ];

  const resolvedTab =
    activeTab === "heart" && !showHeartTab
      ? "body"
      : activeTab === "lifestyle" && !showLifestyleTab
        ? "body"
        : activeTab;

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
          className="flex items-center gap-1 overflow-x-auto whitespace-nowrap rounded-full bg-[#EFEAD8] p-1 max-w-full"
        >
          {tabs.map((tab) => {
            const selected = resolvedTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "shrink-0 rounded-full px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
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
        {resolvedTab === "body" ? (
          <div className="space-y-6">
            <WeightWaistScatterChart
              bmi={metrics.bmi}
              whtr={metrics.whtr}
              heightCm={profile.height}
              age={profile.age}
              isUnder18={profile.isUnder18}
              adultConfirmed={profile.adultConfirmed}
              ethnicityBackground={profile.ethnicityBackground}
            />
            <BodyFatTwoMethodsChart
              navy={metrics.bodyFatPercentage}
              rfm={metrics.rfm}
              gender={profile.gender}
              age={profile.age}
            />
            <StringTestChart
              waistWho={profile.waistWho}
              heightCm={profile.height}
              unitSystem={unitSystem}
              copyDepth={copyDepth}
            />
          </div>
        ) : resolvedTab === "heart" ? (
          <HeartZonesChart
            age={profile.age}
            restingHR={metrics.restingHeartRate}
            targetHeartRate={metrics.targetHeartRate}
          />
        ) : resolvedTab === "lifestyle" ? (
          <LifestyleChartsPanel
            dailySteps={metrics.dailySteps}
            age={profile.age}
            sleepEfficiency={metrics.sleepEfficiency}
            waterIntakeL={metrics.waterIntake}
            unitSystem={unitSystem}
          />
        ) : (
          <EnergyFuelChart
            bmr={metrics.bmr}
            tdee={metrics.tdee}
            activityLevel={profile.activityLevel}
            proteinRange={metrics.proteinRange}
            lowWeightOrFat={lowWeightOrFat}
          />
        )}
      </div>
    </section>
  );
};

export default PicturesSection;
