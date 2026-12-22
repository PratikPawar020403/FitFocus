import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { Droplet, Moon, Dumbbell } from "lucide-react";
import { Footprints } from "../../ui-custom/lucideIconImports";
import { UserMetrics } from "@/utils/storage";
import { getStepsStatus } from "@/utils/calculators";
import { CLINICAL_THRESHOLDS } from "@/utils/calculators/clinicalConfig";
import { formatWater, UnitSystem } from "@/utils/calculators/units";

interface LifestyleMetricsProps {
  metrics: UserMetrics;
  profile: { age?: number };
  changedKeys?: Set<keyof UserMetrics>;
  unitSystem?: UnitSystem;
  onMetricClick: (calculator: string) => void;
}

const LifestyleMetrics: React.FC<LifestyleMetricsProps> = ({
  metrics,
  profile,
  changedKeys,
  unitSystem = "metric",
  onMetricClick,
}) => {
  const sportScore = metrics.ipfGlScore ?? metrics.wilksScore;

  return (
    <>
      {Boolean(metrics.waterIntake) && metrics.waterIntake !== undefined && (() => {
        const waterDisplay = formatWater(metrics.waterIntake, unitSystem);
        return (
          <MetricCard
            metricId="water"
            explainerContext={{ unitSystem }}
            isPlaying={changedKeys?.has("waterIntake")}
            title="Water"
            value={waterDisplay.valueText}
            icon={Droplet}
            unit={waterDisplay.unit}
            category="lifestyle"
            description="Daily Water Intake"
            onClick={() => onMetricClick("water-intake")}
            tooltipText="Recommended daily hydration intake"
          />
        );
      })()}

      {Boolean(metrics.dailySteps && profile.age) &&
        metrics.dailySteps !== undefined &&
        profile.age !== undefined && (() => {
          const stepsStatus = getStepsStatus(metrics.dailySteps, profile.age);
          const isOptimal = stepsStatus === "optimal";
          return (
            <MetricCard
              metricId="steps"
              explainerContext={{ age: profile.age }}
              isPlaying={changedKeys?.has("dailySteps")}
              title="Steps"
              value={metrics.dailySteps}
              icon={Footprints}
              category="lifestyle"
              status={isOptimal ? "optimal" : "neutral"}
              statusLabel={isOptimal ? undefined : "Building"}
              range={
                profile.age >= CLINICAL_THRESHOLDS.steps.seniorAge
                  ? {
                      min: CLINICAL_THRESHOLDS.steps.displayRanges.senior.min,
                      max: CLINICAL_THRESHOLDS.steps.displayRanges.senior.max,
                      optimalStart: CLINICAL_THRESHOLDS.steps.seniorTarget,
                      optimalEnd: CLINICAL_THRESHOLDS.steps.displayRanges.senior.max,
                      numericValue: metrics.dailySteps,
                    }
                  : {
                      min: CLINICAL_THRESHOLDS.steps.displayRanges.adult.min,
                      max: CLINICAL_THRESHOLDS.steps.displayRanges.adult.max,
                      optimalStart: CLINICAL_THRESHOLDS.steps.adultTarget,
                      optimalEnd: CLINICAL_THRESHOLDS.steps.displayRanges.adult.max,
                      numericValue: metrics.dailySteps,
                    }
              }
              description="Daily Steps"
              onClick={() => onMetricClick("daily-steps")}
              tooltipText="Daily step count — Physical activity indicator"
              decimals={0}
            />
          );
        })()}

      {Boolean(metrics.sleepEfficiency) &&
        metrics.sleepEfficiency !== undefined && (
          <MetricCard
            metricId="sleep"
            isPlaying={changedKeys?.has("sleepEfficiency")}
            title="Sleep"
            value={metrics.sleepEfficiency}
            icon={Moon}
            unit="%"
            category="lifestyle"
            description="Sleep Efficiency"
            onClick={() => onMetricClick("sleep-efficiency")}
            tooltipText="Sleep Efficiency — Percentage of time in bed asleep"
          />
        )}

      {Boolean(sportScore) && sportScore !== undefined && (
        <MetricCard
          metricId="ipf-gl"
          title="IPF GL"
          value={sportScore}
          icon={Dumbbell}
          category="lifestyle"
          status="neutral"
          statusLabel="Tracked"
          description="Sport score, not a health metric"
          onClick={() => onMetricClick("wilks")}
          tooltipText="Powerlifting sport score — not a health metric"
          decimals={2}
        />
      )}
    </>
  );
};

export default LifestyleMetrics;
