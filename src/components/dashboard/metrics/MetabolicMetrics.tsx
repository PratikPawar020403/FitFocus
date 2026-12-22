import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { Flame, Utensils } from "lucide-react";
import { UserMetrics } from "@/utils/storage";
import { formatWeight, UnitSystem } from "@/utils/calculators/units";

interface MetabolicMetricsProps {
  metrics: UserMetrics;
  changedKeys?: Set<keyof UserMetrics>;
  unitSystem?: UnitSystem;
  onMetricClick: (calculator: string) => void;
}

const MetabolicMetrics: React.FC<MetabolicMetricsProps> = ({
  metrics,
  changedKeys,
  unitSystem = "metric",
  onMetricClick,
}) => {
  return (
    <>
      {Boolean(metrics.bmr) && metrics.bmr !== undefined && (
        <MetricCard
          metricId="bmr"
          isPlaying={changedKeys?.has("bmr")}
          title="BMR"
          value={metrics.bmr}
          icon={Flame}
          unit="kcal"
          category="metabolism"
          description="Basal Metabolic Rate"
          onClick={() => onMetricClick("bmr")}
          tooltipText="Basal Metabolic Rate — Calories burned at rest"
          decimals={0}
        />
      )}

      {Boolean(metrics.tdee) && metrics.tdee !== undefined && (
        <MetricCard
          metricId="tdee"
          isPlaying={changedKeys?.has("tdee")}
          title="TDEE"
          value={metrics.tdee}
          icon={Flame}
          unit="kcal"
          category="metabolism"
          description="Total Daily Energy"
          onClick={() => onMetricClick("tdee")}
          tooltipText="Total Daily Energy Expenditure — Daily calorie burn"
          decimals={0}
        />
      )}

      {Boolean(metrics.lbm) && metrics.lbm !== undefined && (() => {
        const lbmDisplay = formatWeight(metrics.lbm, unitSystem, 1);
        return (
          <MetricCard
            metricId="lean-mass"
            explainerContext={{ unitSystem }}
            isPlaying={changedKeys?.has("lbm")}
            title="Lean Mass"
            value={lbmDisplay.numeric}
            icon={Utensils}
            unit={lbmDisplay.unit}
            category="metabolism"
            description="Estimated Lean Body Mass"
            onClick={() => onMetricClick("protein-lean-mass")}
            tooltipText="Weight minus estimated fat mass"
            decimals={1}
          />
        );
      })()}

      {Boolean(metrics.proteinRange) && metrics.proteinRange && (
        <MetricCard
          metricId="protein"
          isPlaying={changedKeys?.has("proteinRange")}
          title="Protein Target"
          value={
            metrics.proteinRange.min === metrics.proteinRange.max
              ? `${metrics.proteinRange.min}`
              : `${metrics.proteinRange.min}–${metrics.proteinRange.max}`
          }
          icon={Utensils}
          unit="g/day"
          category="metabolism"
          description={metrics.proteinRange.goal}
          onClick={() => onMetricClick("protein-lean-mass")}
          tooltipText="Estimated daily protein range"
        />
      )}
    </>
  );
};

export default MetabolicMetrics;
