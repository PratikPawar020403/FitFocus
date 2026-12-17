
import React from "react";
import { storage, UserMetrics } from "@/utils/storage";
import { formatMetricWithUnit } from "@/utils/metricHelpers";
import { isLowWeightOrLowFat, SAFETY_COPY } from "@/utils/calculators/safetyGuards";
import { CLINICAL_THRESHOLDS } from "@/utils/calculators/clinicalConfig";
import {
  getABSIDescription,
  getBMIDescription,
  getBMIStatus,
  getBodyFatAgeBand,
  getBodyFatStatus,
  getBRIDescription,
  getWHRDescription,
  getWHRStatus,
  getWHtRDescription,
  getWHtRStatus,
} from "@/utils/calculators";
import TipCard from "../tips/TipCard";

interface SummaryContentProps {
  hasMetrics: boolean;
  metrics: UserMetrics;
  profile: { 
    gender?: 'male' | 'female';
    age?: number;
    ethnicity?: string;
  };
}

const SummaryContent: React.FC<SummaryContentProps> = ({ 
  hasMetrics,
  metrics,
  profile
}) => {
  // Reset component state on each render since parent component handles session state
  React.useEffect(() => {
    return () => {
      // Clean up effect
    };
  }, [metrics]);

  if (!hasMetrics) {
    return (
      <div className="prose prose-sm max-w-none">
        <p>
          No metrics are currently available. Please use the calculators to add your health metrics.
        </p>
      </div>
    );
  }

  // Generate a summary based on available metrics
  const generateSummary = () => {
    const summaryPoints = [];
    const fullProfile = { ...storage.getProfile(), ...profile };
    const lowWeightOrFat = isLowWeightOrLowFat(metrics, fullProfile);

    if (lowWeightOrFat) {
      summaryPoints.push({
        type: 'primary',
        title: SAFETY_COPY.lowWeightSupportTitle,
        content: SAFETY_COPY.lowWeightSupportBody,
      });
    }

    // WHtR (hero waist measure, first among waist ratios)
    if (metrics.whtr) {
      const whtrStatus = getWHtRStatus(metrics.whtr);
      const whtrDesc = getWHtRDescription(metrics.whtr);
      summaryPoints.push({
        type: whtrStatus === 'optimal' ? 'optimal' : whtrStatus === 'risk' ? 'risk' : 'warning',
        title: `Waist-to-Height Ratio: ${whtrDesc}`,
        content:
          metrics.whtr < CLINICAL_THRESHOLDS.waistRatios.whtr.low
            ? `Your Waist-to-Height Ratio is ${formatMetricWithUnit(metrics.whtr, '', 3)} — ${whtrDesc.toLowerCase()}.`
            : whtrStatus === 'optimal'
              ? `Your Waist-to-Height Ratio of ${formatMetricWithUnit(metrics.whtr, '', 3)} is below the ${CLINICAL_THRESHOLDS.waistRatios.whtr.optimalEnd} boundary.`
              : `Your Waist-to-Height Ratio of ${formatMetricWithUnit(metrics.whtr, '', 3)} is ${whtrDesc.toLowerCase()}.`,
      });
    }

    // WHR using shared WHO helper
    if (metrics.whr && profile.gender) {
      const whrStatus = getWHRStatus(metrics.whr, profile.gender);
      const whrDesc = getWHRDescription(metrics.whr, profile.gender);
      summaryPoints.push({
        type: whrStatus === 'optimal' ? 'optimal' : 'warning',
        title: `Waist-to-Hip Ratio: ${whrDesc}`,
        content: `Your Waist-to-Hip Ratio is ${formatMetricWithUnit(metrics.whr, '', 3)} (${whrDesc}).`,
      });
    }

    // BMI insights using shared helpers
    if (metrics.bmi) {
      const bg = fullProfile.ethnicityBackground ?? "general";
      const status = getBMIStatus(metrics.bmi, bg);
      const desc = getBMIDescription(metrics.bmi, bg);
      const bmiCutoffs =
        bg === "asian-middle-eastern-black"
          ? CLINICAL_THRESHOLDS.bmi.adjusted
          : CLINICAL_THRESHOLDS.bmi.standard;
      const isSenior70Plus = Boolean(
        profile.age && profile.age >= CLINICAL_THRESHOLDS.bmi.olderAdultMinAge
      );

      if (isSenior70Plus && metrics.bmi < CLINICAL_THRESHOLDS.bmi.olderAdultAttentionBelow) {
        summaryPoints.push({
          type: 'warning',
          title: 'BMI below ~22 (older adult note)',
          content: `For adults over 70, a BMI of ${formatMetricWithUnit(metrics.bmi, 'kg/m²')} (below ~22) may deserve attention rather than a gold star. Check in with your clinician.`,
        });
      } else if (status === 'optimal') {
        summaryPoints.push({
          type: 'optimal',
          title: desc,
          content: `Your BMI of ${formatMetricWithUnit(metrics.bmi, 'kg/m²')} sits right in the usual adult range. Pair it with Waist-to-Height Ratio for fuller context.`,
        });
      } else {
        summaryPoints.push({
          type: status === 'risk' ? 'risk' : 'warning',
          title: desc,
          content:
            metrics.bmi < bmiCutoffs.underweight
              ? `Your BMI of ${formatMetricWithUnit(metrics.bmi, 'kg/m²')} sits below the usual adult range. If this isn't your normal baseline, checking in with a clinician can help.`
              : `Your BMI of ${formatMetricWithUnit(metrics.bmi, 'kg/m²')} is ${desc.toLowerCase()}. Pair it with Waist-to-Height Ratio for fuller context.`,
        });
      }
    }

    // BRI (informational only via shared helper)
    if (metrics.bri) {
      summaryPoints.push({
        type: 'primary',
        title: 'Body Roundness Index (informational)',
        content: `Your BRI estimate is ${formatMetricWithUnit(metrics.bri, '')}. ${getBRIDescription(metrics.bri)}.`,
      });
    }

    // Body Fat using shared age-banded helpers
    if (metrics.bodyFatPercentage && profile.gender) {
      const bfStatus = getBodyFatStatus(
        metrics.bodyFatPercentage,
        profile.gender,
        profile.age
      );
      const band = getBodyFatAgeBand(profile.gender, profile.age);

      if (metrics.bodyFatPercentage < band.low) {
        summaryPoints.push({
          type: bfStatus === 'risk' ? 'risk' : 'warning',
          title: 'Body fat estimate is on the low side',
          content: `Your body fat estimate of ${formatMetricWithUnit(metrics.bodyFatPercentage, '%')} (±4%) sits below the usual range (${band.low}–${band.optimalMax}%) for your age.`,
        });
      } else if (metrics.bodyFatPercentage > band.optimalMax) {
        summaryPoints.push({
          type: 'warning',
          title: 'Body fat estimate is above the usual band',
          content: `Your body fat estimate of ${formatMetricWithUnit(metrics.bodyFatPercentage, '%')} (±4%) sits above the usual ${band.low}–${band.optimalMax}% range for your age.`,
        });
      }
    }

    // ABSI (informational only via shared helper)
    if (metrics.absi) {
      summaryPoints.push({
        type: 'primary',
        title: 'A Body Shape Index (informational)',
        content: `Your ABSI is ${formatMetricWithUnit(metrics.absi, '', 4)}. ${getABSIDescription(metrics.absi)}.`,
      });
    }

    return summaryPoints;
  };
  
  const summaryPoints = generateSummary();

  return (
    <div className="prose prose-sm max-w-none">
      {summaryPoints.length > 0 ? (
        <div className="space-y-3">
          {summaryPoints.map((point, index) => (
            <TipCard 
              key={index}
              title={point.title}
              content={point.content}
              type={point.type as 'warning' | 'primary' | 'risk' | 'optimal'}
              citation={point.citation}
            />
          ))}
        </div>
      ) : (
        <p>
          Your health data summary will appear here as you add more metrics. We recommend calculating your BRI, BMI, and body fat percentage for a comprehensive assessment.
        </p>
      )}
    </div>
  );
};

export default SummaryContent;
