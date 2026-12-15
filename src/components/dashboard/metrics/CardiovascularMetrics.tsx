import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { HeartPulse, Heart, Clock } from "lucide-react";
import { UserMetrics } from "@/utils/storage";
import { getRHRStatus } from "@/utils/calculators";

interface CardiovascularMetricsProps {
  metrics: UserMetrics;
  onMetricClick: (calculator: string) => void;
}

const CardiovascularMetrics: React.FC<CardiovascularMetricsProps> = ({
  metrics,
  onMetricClick,
}) => {
  return (
    <>
      {Boolean(metrics.restingHeartRate) &&
        metrics.restingHeartRate !== undefined && (
          <MetricCard
            title="RHR"
            value={metrics.restingHeartRate}
            icon={HeartPulse}
            unit="bpm"
            category="cardiovascular"
            status={getRHRStatus(metrics.restingHeartRate)}
            range={{
              min: 45,
              max: 110,
              optimalStart: 50,
              optimalEnd: 70,
              numericValue: metrics.restingHeartRate,
            }}
            description="Resting Heart Rate"
            onClick={() => onMetricClick("heart-rate")}
            tooltipText="Resting Heart Rate — Beats per minute at rest"
            decimals={0}
          />
        )}

      {Boolean(metrics.mhr) && metrics.mhr !== undefined && (
        <MetricCard
          title="MHR"
          value={metrics.mhr}
          icon={Heart}
          unit="bpm"
          category="cardiovascular"
          description="Maximum Heart Rate"
          onClick={() => onMetricClick("heart-rate")}
          tooltipText="Maximum Heart Rate — Estimated upper threshold"
          decimals={0}
        />
      )}

      {Boolean(metrics.targetHeartRate) && metrics.targetHeartRate && (
        <MetricCard
          title="THR Zone"
          value={`${metrics.targetHeartRate.lower}-${metrics.targetHeartRate.upper}`}
          icon={Clock}
          unit="bpm"
          category="cardiovascular"
          description="Target Heart Rate"
          onClick={() => onMetricClick("heart-rate")}
          tooltipText="Target Heart Rate Zone — Optimal training intensity"
        />
      )}
    </>
  );
};

export default CardiovascularMetrics;
