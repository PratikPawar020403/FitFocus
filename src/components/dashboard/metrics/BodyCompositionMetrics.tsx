import React from "react";
import MetricCard from "../../ui-custom/MetricCard";
import { Scale, Ruler, Activity } from "lucide-react";
import { UserMetrics } from "@/utils/storage";
import {
  doesBodyFatBandStraddle,
  getBMIStatus,
  getBodyFatAgeBand,
  getBodyFatStatus,
  getRFMStatus,
  getWHRStatus,
  getWHtRStatus,
  getABSIStatus,
  getBRIStatus,
} from "@/utils/calculators";
import type { EthnicityBackground } from "@/utils/calculators/clinicalConfig";

interface BodyCompositionMetricsProps {
  metrics: UserMetrics;
  profile: {
    gender?: "male" | "female";
    age?: number;
    ethnicityBackground?: EthnicityBackground;
  };
  onMetricClick: (calculator: string) => void;
}

const BodyCompositionMetrics: React.FC<BodyCompositionMetricsProps> = ({
  metrics,
  profile,
  onMetricClick,
}) => {
  const bmiOptimalEnd =
    profile.ethnicityBackground === "asian-middle-eastern-black" ? 23 : 25;
  const bfBand =
    profile.gender ? getBodyFatAgeBand(profile.gender, profile.age) : null;

  return (
    <>
      {Boolean(metrics.bmi) && metrics.bmi !== undefined && (
        <MetricCard
          title="BMI"
          value={metrics.bmi}
          icon={Scale}
          unit="kg/m²"
          category="body-composition"
          status={getBMIStatus(metrics.bmi, profile.ethnicityBackground)}
          range={{
            min: 14,
            max: 36,
            optimalStart: 18.5,
            optimalEnd: bmiOptimalEnd,
            numericValue: metrics.bmi,
          }}
          description="Body Mass Index"
          onClick={() => onMetricClick("bmi")}
          tooltipText="Body Mass Index — Weight relative to height"
        />
      )}

      {Boolean(metrics.bodyFatPercentage && profile.gender) &&
        metrics.bodyFatPercentage !== undefined &&
        profile.gender &&
        bfBand && (
          <MetricCard
            title="Body Fat"
            value={metrics.bodyFatPercentage}
            icon={Activity}
            unit="%"
            category="body-composition"
            status={getBodyFatStatus(
              metrics.bodyFatPercentage,
              profile.gender,
              profile.age
            )}
            statusLabel={
              doesBodyFatBandStraddle(
                metrics.bodyFatPercentage,
                profile.gender,
                profile.age
              )
                ? "Either side of the usual range"
                : undefined
            }
            range={{
              min: profile.gender === "male" ? 4 : 12,
              max: profile.gender === "male" ? 35 : 46,
              optimalStart: bfBand.low,
              optimalEnd: bfBand.optimalMax,
              numericValue: metrics.bodyFatPercentage,
            }}
            description="U.S. Navy Estimate (±4%)"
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
          description="Relative Fat Mass (±4%)"
          status={
            profile.gender
              ? getRFMStatus(metrics.rfm, profile.gender, profile.age)
              : "neutral"
          }
          statusLabel={
            profile.gender &&
            doesBodyFatBandStraddle(metrics.rfm, profile.gender, profile.age)
              ? "Either side of the usual range"
              : undefined
          }
          range={
            profile.gender && bfBand
              ? {
                  min: profile.gender === "male" ? 4 : 12,
                  max: profile.gender === "male" ? 35 : 46,
                  optimalStart: bfBand.low,
                  optimalEnd: bfBand.optimalMax,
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
                    optimalEnd: 0.85,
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
          status={getABSIStatus(metrics.absi)}
          description="A Body Shape Index (informational)"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="A Body Shape Index — Informational body-shape estimate"
          decimals={4}
        />
      )}

      {Boolean(metrics.bri) && metrics.bri !== undefined && (
        <MetricCard
          title="BRI"
          value={metrics.bri}
          icon={Ruler}
          category="body-composition"
          status={getBRIStatus(metrics.bri)}
          description="Body Roundness Index (informational)"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="Body Roundness Index — Informational body shape estimate"
          decimals={2}
        />
      )}
    </>
  );
};

export default BodyCompositionMetrics;
