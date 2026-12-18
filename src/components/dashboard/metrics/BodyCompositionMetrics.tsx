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
import {
  CLINICAL_THRESHOLDS,
  type EthnicityBackground,
} from "@/utils/calculators/clinicalConfig";

interface BodyCompositionMetricsProps {
  metrics: UserMetrics;
  profile: {
    gender?: "male" | "female";
    age?: number;
    ethnicityBackground?: EthnicityBackground;
  };
  changedKeys?: Set<keyof UserMetrics>;
  onMetricClick: (calculator: string) => void;
}

const BodyCompositionMetrics: React.FC<BodyCompositionMetricsProps> = ({
  metrics,
  profile,
  changedKeys,
  onMetricClick,
}) => {
  const bmiCutoffs =
    profile.ethnicityBackground === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted
      : CLINICAL_THRESHOLDS.bmi.standard;
  const bmiOptimalEnd = bmiCutoffs.overweight;
  const bfBand =
    profile.gender ? getBodyFatAgeBand(profile.gender, profile.age) : null;
  const bfDisplayRange =
    profile.gender ? CLINICAL_THRESHOLDS.bodyFat.displayRanges[profile.gender] : null;
  const whrRange =
    profile.gender ? CLINICAL_THRESHOLDS.waistRatios.whr[profile.gender] : null;
  const whtrRange = CLINICAL_THRESHOLDS.waistRatios.whtr;

  return (
    <>
      {Boolean(metrics.bmi) && metrics.bmi !== undefined && (
        <MetricCard
          metricId="bmi"
          explainerContext={profile}
          isPlaying={changedKeys?.has("bmi")}
          title="BMI"
          value={metrics.bmi}
          icon={Scale}
          unit="kg/m²"
          category="body-composition"
          status={getBMIStatus(metrics.bmi, profile.ethnicityBackground)}
          range={{
            min: CLINICAL_THRESHOLDS.bmi.displayRange.min,
            max: CLINICAL_THRESHOLDS.bmi.displayRange.max,
            optimalStart: bmiCutoffs.underweight,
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
            metricId="body-fat"
            explainerContext={profile}
            isPlaying={changedKeys?.has("bodyFatPercentage")}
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
            range={
              bfDisplayRange
                ? {
                    min: bfDisplayRange.min,
                    max: bfDisplayRange.max,
                    optimalStart: bfBand.low,
                    optimalEnd: bfBand.optimalMax,
                    numericValue: metrics.bodyFatPercentage,
                  }
                : undefined
            }
            description="U.S. Navy Estimate (±4%)"
            onClick={() => onMetricClick("body-fat")}
            tooltipText="Body Fat Percentage — U.S. Navy Method"
          />
        )}

      {Boolean(metrics.rfm) && metrics.rfm !== undefined && (
        <MetricCard
          metricId="rfm"
          explainerContext={profile}
          isPlaying={changedKeys?.has("rfm")}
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
            profile.gender && bfBand && bfDisplayRange
              ? {
                  min: bfDisplayRange.min,
                  max: bfDisplayRange.max,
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
            metricId="whr"
            explainerContext={profile}
            isPlaying={changedKeys?.has("whr")}
            title="WHR"
            value={metrics.whr}
            icon={Ruler}
            category="body-composition"
            status={getWHRStatus(metrics.whr, profile.gender)}
            range={
              whrRange
                ? {
                    min: whrRange.min,
                    max: whrRange.max,
                    optimalStart: whrRange.optimalStart,
                    optimalEnd: whrRange.optimalEnd,
                    numericValue: metrics.whr,
                  }
                : undefined
            }
            description="Waist-to-Hip Ratio"
            onClick={() => onMetricClick("waist-ratios")}
            tooltipText="Waist-to-Hip Ratio — Fat distribution indicator"
            decimals={2}
          />
        )}

      {Boolean(metrics.whtr) && metrics.whtr !== undefined && (
        <MetricCard
          metricId="whtr"
          explainerContext={profile}
          isPlaying={changedKeys?.has("whtr")}
          title="WHtR"
          value={metrics.whtr}
          icon={Ruler}
          category="body-composition"
          status={getWHtRStatus(metrics.whtr)}
          range={{
            min: whtrRange.min,
            max: whtrRange.max,
            optimalStart: whtrRange.optimalStart,
            optimalEnd: whtrRange.optimalEnd,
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
          metricId="absi"
          explainerContext={profile}
          isPlaying={changedKeys?.has("absi")}
          title="ABSI"
          value={metrics.absi}
          icon={Ruler}
          category="body-composition"
          status={getABSIStatus(metrics.absi)}
          description="ABSI (informational)"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="A Body Shape Index — Informational body-shape estimate"
          decimals={4}
        />
      )}

      {Boolean(metrics.bri) && metrics.bri !== undefined && (
        <MetricCard
          metricId="bri"
          explainerContext={profile}
          isPlaying={changedKeys?.has("bri")}
          title="BRI"
          value={metrics.bri}
          icon={Ruler}
          category="body-composition"
          status={getBRIStatus(metrics.bri)}
          description="BRI (informational)"
          onClick={() => onMetricClick("waist-ratios")}
          tooltipText="Body Roundness Index — Informational body shape estimate"
          decimals={2}
        />
      )}
    </>
  );
};

export default BodyCompositionMetrics;
