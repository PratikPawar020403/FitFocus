import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { Scale, Ruler, Activity } from "lucide-react";
import { UserMetrics } from "@/utils/storage";
import {
  getBMIStatus,
  getBodyFatStatus,
  getWHRStatus,
  getWHtRStatus,
  getABSIStatus,
  getBRIStatus,
} from "@/utils/calculators";

interface BodyCompositionMetricsProps {
  metrics: UserMetrics;
  profile: { gender?: "male" | "female" };
  onMetricClick: (calculator: string) => void;
}

const BodyCompositionMetrics: React.FC<BodyCompositionMetricsProps> = ({
  metrics,
  profile,
  onMetricClick,
}) => {
  return (
    <>
      {Boolean(metrics.bmi) && metrics.bmi !== undefined && (
        <MetricCard
          title="BMI"
          value={metrics.bmi}
          icon={Scale}
          unit="kg/m²"
          category="body-composition"
          status={getBMIStatus(metrics.bmi)}
          range={{
            min: 14,
            max: 36,
            optimalStart: 18.5,
            optimalEnd: 25,
            numericValue: metrics.bmi,
          }}
          description="Body Mass Index"
          onClick={() => onMetricClick("bmi")}
          tooltipText="Body Mass Index — Weight relative to height"
        />
      )}

      {Boolean(metrics.bodyFatPercentage && profile.gender) &&
        metrics.bodyFatPercentage !== undefined &&
        profile.gender && (
          <MetricCard
            title="Body Fat"
            value={metrics.bodyFatPercentage}
            icon={Activity}
            unit="%"
            category="body-composition"
            status={getBodyFatStatus(metrics.bodyFatPercentage, profile.gender)}
            range={
              profile.gender === "male"
                ? {
                    min: 4,
                    max: 35,
                    optimalStart: 6,
                    optimalEnd: 18,
                    numericValue: metrics.bodyFatPercentage,
                  }
                : {
                    min: 12,
                    max: 45,
                    optimalStart: 16,
                    optimalEnd: 30,
                    numericValue: metrics.bodyFatPercentage,
                  }
            }
            description="U.S. Navy Estimate"
            onClick={() => onMetricClick("body-fat")}
            tooltipText="Body Fat Percentage — U.S. Navy Method"
          />
        )}

      {Boolean(metrics.rfm) && metrics.rfm !== undefined && (
        <MetricCard
          title="RFM"
          value={metrics.rfm}
          icon={Activity}
          unit="%"
          category="body-composition"
          description="Relative Fat Mass"
          status={
            profile.gender
              ? getBodyFatStatus(metrics.rfm, profile.gender)
              : "neutral"
          }
          range={
            profile.gender
              ? profile.gender === "male"
                ? {
                    min: 4,
                    max: 35,
                    optimalStart: 6,
                    optimalEnd: 18,
                    numericValue: metrics.rfm,
                  }
                : {
                    min: 12,
                    max: 45,
                    optimalStart: 16,
                    optimalEnd: 30,
                    numericValue: metrics.rfm,
                  }
              : undefined
          }
          onClick={() => onMetricClick("body-fat")}
          tooltipText="Relative Fat Mass — Height and waist ratio"
        />
      )}

      {Boolean(metrics.whr && profile.gender) &&
        metrics.whr !== undefined &&
        profile.gender && (
          <MetricCard
            title="WHR"
            value={metrics.whr}
            icon={Ruler}
            category="body-composition"
            status={getWHRStatus(metrics.whr, profile.gender)}
            range={
              profile.gender === "male"
                ? {
                    min: 0.7,
                    max: 1.1,
                    optimalStart: 0.75,
                    optimalEnd: 0.9,
                    numericValue: metrics.whr,
                  }
                : {
                    min: 0.65,
                    max: 1.0,
                    optimalStart: 0.7,
                    optimalEnd: 0.8,
                    numericValue: metrics.whr,
                  }
            }
            description="Waist-to-Hip Ratio"
            onClick={() => onMetricClick("waist-ratios")}
            tooltipText="Waist-to-Hip Ratio — Fat distribution indicator"
            decimals={2}
          />
        )}

      {Boolean(metrics.whtr) && metrics.whtr !== undefined && (
        <MetricCard
          title="WHtR"
          value={metrics.whtr}
          icon={Ruler}
          category="body-composition"
          status={getWHtRStatus(metrics.whtr)}
          range={{
            min: 0.35,
            max: 0.7,
            optimalStart: 0.4,
            optimalEnd: 0.5,
            numericValue: metrics.whtr,
          }}
          description="Waist-to-Height Ratio"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="Waist-to-Height Ratio — Central adiposity indicator"
          decimals={2}
        />
      )}

      {Boolean(metrics.absi) && metrics.absi !== undefined && (
        <MetricCard
          title="ABSI"
          value={metrics.absi}
          icon={Ruler}
          category="body-composition"
          status={
            profile.gender
              ? getABSIStatus(metrics.absi, profile.gender)
              : "neutral"
          }
          range={
            profile.gender
              ? profile.gender === "male"
                ? {
                    min: 0.068,
                    max: 0.092,
                    optimalStart: 0.07,
                    optimalEnd: 0.079,
                    numericValue: metrics.absi,
                  }
                : {
                    min: 0.066,
                    max: 0.09,
                    optimalStart: 0.068,
                    optimalEnd: 0.077,
                    numericValue: metrics.absi,
                  }
              : undefined
          }
          description="A Body Shape Index"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="A Body Shape Index — Abdominal fat risk indicator"
          decimals={3}
        />
      )}

      {Boolean(metrics.bri) && metrics.bri !== undefined && (
        <MetricCard
          title="BRI"
          value={metrics.bri}
          icon={Ruler}
          category="body-composition"
          status={getBRIStatus(metrics.bri)}
          range={{
            min: 1,
            max: 9,
            optimalStart: 1,
            optimalEnd: 3.5,
            numericValue: metrics.bri,
          }}
          description="Body Roundness Index"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="Body Roundness Index — Body shape estimate"
          decimals={1}
        />
      )}
    </>
  );
};

export default BodyCompositionMetrics;
