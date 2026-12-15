import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { Flame } from "lucide-react";
import { UserMetrics } from "@/utils/storage";

interface MetabolicMetricsProps {
  metrics: UserMetrics;
  onMetricClick: (calculator: string) => void;
}

const MetabolicMetrics: React.FC<MetabolicMetricsProps> = ({
  metrics,
  onMetricClick,
}) => {
  return (
    <>
      {Boolean(metrics.bmr) && metrics.bmr !== undefined && (
        <MetricCard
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
    </>
  );
};

export default MetabolicMetrics;
