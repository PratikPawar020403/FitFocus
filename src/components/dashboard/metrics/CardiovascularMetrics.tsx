import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { HeartPulse, Heart, Clock, Wind } from "lucide-react";
import { UserMetrics } from "@/utils/storage";
import { getRHRStatus } from "@/utils/calculators";
import { evaluateBloodPressure } from "@/utils/calculators/clinicalExplorers";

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
            metricId="rhr"
            title="RHR"
            value={metrics.restingHeartRate}
            icon={HeartPulse}
            unit="bpm"
            category="cardiovascular"
            status={getRHRStatus(metrics.restingHeartRate)}
            range={{
              min: 45,
              max: 110,
              optimalStart: 60,
              optimalEnd: 80,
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
          metricId="mhr"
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
          metricId="thr"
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

      {Boolean(metrics.bloodPressure) && metrics.bloodPressure && (
        <MetricCard
          metricId="blood-pressure"
          title="Blood Pressure"
          value={`${metrics.bloodPressure.systolic}/${metrics.bloodPressure.diastolic}`}
          icon={HeartPulse}
          unit="mmHg"
          category="cardiovascular"
          status={
            evaluateBloodPressure(
              metrics.bloodPressure.systolic,
              metrics.bloodPressure.diastolic
            ).status
          }
          description={metrics.bloodPressure.category}
          onClick={() => onMetricClick("blood-pressure")}
          tooltipText="AHA/ACC blood pressure category"
        />
      )}

      {Boolean(metrics.vo2max) && metrics.vo2max !== undefined && (
        <MetricCard
          metricId="vo2max"
          title="VO₂max (est.)"
          value={metrics.vo2max}
          icon={Wind}
          unit="mL/kg/min"
          category="cardiovascular"
          status="neutral"
          description="Rough Uth–Sørensen estimate"
          onClick={() => onMetricClick("vo2max")}
          tooltipText="Rough estimate using estimated max HR"
          decimals={1}
        />
      )}
    </>
  );
};

export default CardiovascularMetrics;
