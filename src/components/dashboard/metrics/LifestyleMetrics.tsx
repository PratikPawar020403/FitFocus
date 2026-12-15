import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { Droplet, Moon, Dumbbell } from "lucide-react";
import { Footprints } from "../../ui-custom/lucideIconImports";
import { UserMetrics } from "@/utils/storage";
import { getStepsStatus, getWilksStatus } from "@/utils/calculators";

interface LifestyleMetricsProps {
  metrics: UserMetrics;
  profile: { age?: number };
  onMetricClick: (calculator: string) => void;
}

const LifestyleMetrics: React.FC<LifestyleMetricsProps> = ({
  metrics,
  profile,
  onMetricClick,
}) => {
  const wilksStatus =
    metrics.wilksScore !== undefined
      ? getWilksStatus(metrics.wilksScore)
      : "neutral";

  return (
    <>
      {Boolean(metrics.waterIntake) && metrics.waterIntake !== undefined && (
        <MetricCard
          title="Water"
          value={metrics.waterIntake}
          icon={Droplet}
          unit="L"
          category="lifestyle"
          description="Daily Water Intake"
          onClick={() => onMetricClick("water-intake")}
          tooltipText="Recommended daily hydration intake"
        />
      )}

      {Boolean(metrics.dailySteps && profile.age) &&
        metrics.dailySteps !== undefined &&
        profile.age !== undefined && (
          <MetricCard
            title="Steps"
            value={metrics.dailySteps}
            icon={Footprints}
            category="lifestyle"
            status={getStepsStatus(metrics.dailySteps, profile.age)}
            range={
              profile.age >= 60
                ? {
                    min: 2000,
                    max: 10000,
                    optimalStart: 6000,
                    optimalEnd: 10000,
                    numericValue: metrics.dailySteps,
                  }
                : {
                    min: 2000,
                    max: 12000,
                    optimalStart: 8000,
                    optimalEnd: 12000,
                    numericValue: metrics.dailySteps,
                  }
            }
            description="Daily Steps"
            onClick={() => onMetricClick("daily-steps")}
            tooltipText="Daily step count — Physical activity indicator"
            decimals={0}
          />
        )}

      {Boolean(metrics.sleepEfficiency) &&
        metrics.sleepEfficiency !== undefined && (
          <MetricCard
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

      {Boolean(metrics.wilksScore) && metrics.wilksScore !== undefined && (
        <MetricCard
          title="Wilks"
          value={metrics.wilksScore}
          icon={Dumbbell}
          category="lifestyle"
          status={wilksStatus}
          statusLabel={wilksStatus === "warning" ? "Building" : undefined}
          range={{
            min: 100,
            max: 550,
            optimalStart: 400,
            optimalEnd: 550,
            numericValue: metrics.wilksScore,
          }}
          description="Wilks Coefficient"
          onClick={() => onMetricClick("wilks")}
          tooltipText="Wilks Coefficient — Relative powerlifting strength"
          decimals={1}
        />
      )}
    </>
  );
};

export default LifestyleMetrics;
