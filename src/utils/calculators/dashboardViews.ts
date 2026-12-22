import { formatNumber, HealthStatus } from "@/lib/utils";
import { UserMetrics, UserProfile } from "@/utils/storage";
import { DashboardMetricId } from "@/data/metricExplainers";
import { MetricCategory, MetricRange } from "@/components/ui-custom/MetricCard";
import { formatWater, formatWeight, UnitSystem } from "./units";
import {
  CLINICAL_STATUS_META,
  CLINICAL_THRESHOLDS,
  EthnicityBackground,
} from "./clinicalConfig";
import {
  doesBodyFatBandStraddle,
  getBMIStatus,
  getBodyFatAgeBand,
  getBodyFatStatus,
  getRFMStatus,
} from "./bodyComposition";
import { getWHRStatus } from "./waistRatios/whr";
import { getWHtRStatus } from "./waistRatios/whtr";
import { getABSIStatus } from "./waistRatios/absi";
import { getBRIStatus } from "./waistRatios/bri";
import { getRHRStatus } from "./fitness";
import { evaluateBloodPressure } from "./clinicalExplorers";
import { getStepsStatus } from "./activity";

export type DashboardViewMode = "cards" | "charts" | "table" | "body-map";
export type DashboardFilterCategory = "all" | MetricCategory;

export interface DashboardMetricItem {
  metricId: DashboardMetricId;
  title: string;
  description: string;
  category: MetricCategory;
  displayValue: string;
  unit: string;
  status: HealthStatus;
  statusLabel: string;
  range?: MetricRange;
  normalizedPct?: number;
  calculatorSlug: string;
  bodyMapMarkers: Array<"height" | "waist" | "hip">;
}

const clampPct = (val: number, min: number, max: number) => {
  if (max <= min) return 50;
  return Math.max(3, Math.min(97, ((val - min) / (max - min)) * 100));
};

export function buildDashboardMetricItems(
  metrics: UserMetrics,
  profile: UserProfile,
  unitSystem: UnitSystem = "metric"
): DashboardMetricItem[] {
  const items: DashboardMetricItem[] = [];
  const bg: EthnicityBackground = profile.ethnicityBackground ?? "general";
  const gender =
    profile.gender === "male" || profile.gender === "female"
      ? profile.gender
      : undefined;

  const bmiCutoffs =
    bg === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted
      : CLINICAL_THRESHOLDS.bmi.standard;
  const bfBand = gender ? getBodyFatAgeBand(gender, profile.age) : null;
  const bfDisplay = gender ? CLINICAL_THRESHOLDS.bodyFat.displayRanges[gender] : null;
  const whrRange = gender ? CLINICAL_THRESHOLDS.waistRatios.whr[gender] : null;
  const whtrRange = CLINICAL_THRESHOLDS.waistRatios.whtr;

  if (typeof metrics.bmi === "number") {
    const status = getBMIStatus(metrics.bmi, bg);
    const range: MetricRange = {
      min: CLINICAL_THRESHOLDS.bmi.displayRange.min,
      max: CLINICAL_THRESHOLDS.bmi.displayRange.max,
      optimalStart: bmiCutoffs.underweight,
      optimalEnd: bmiCutoffs.overweight,
      numericValue: metrics.bmi,
    };
    items.push({
      metricId: "bmi",
      title: "BMI",
      description: "Body Mass Index",
      category: "body-composition",
      displayValue: formatNumber(metrics.bmi, 1),
      unit: "kg/m²",
      status,
      statusLabel: CLINICAL_STATUS_META[status].label,
      range,
      normalizedPct: clampPct(range.numericValue, range.min, range.max),
      calculatorSlug: "bmi",
      bodyMapMarkers: ["height"],
    });
  }

  if (typeof metrics.bodyFatPercentage === "number" && gender && bfBand && bfDisplay) {
    const status = getBodyFatStatus(metrics.bodyFatPercentage, gender, profile.age);
    const straddles = doesBodyFatBandStraddle(metrics.bodyFatPercentage, gender, profile.age);
    const range: MetricRange = {
      min: bfDisplay.min,
      max: bfDisplay.max,
      optimalStart: bfBand.low,
      optimalEnd: bfBand.optimalMax,
      numericValue: metrics.bodyFatPercentage,
    };
    items.push({
      metricId: "body-fat",
      title: "Body Fat",
      description: "U.S. Navy Estimate (±4%)",
      category: "body-composition",
      displayValue: formatNumber(metrics.bodyFatPercentage, 1),
      unit: "%",
      status,
      statusLabel: straddles
        ? "Either side of the usual range"
        : CLINICAL_STATUS_META[status].label,
      range,
      normalizedPct: clampPct(range.numericValue, range.min, range.max),
      calculatorSlug: "body-fat",
      bodyMapMarkers: ["height", "waist", "hip"],
    });
  }

  if (typeof metrics.rfm === "number") {
    const status = gender ? getRFMStatus(metrics.rfm, gender, profile.age) : "neutral";
    const straddles = gender ? doesBodyFatBandStraddle(metrics.rfm, gender, profile.age) : false;
    const range =
      gender && bfBand && bfDisplay
        ? {
            min: bfDisplay.min,
            max: bfDisplay.max,
            optimalStart: bfBand.low,
            optimalEnd: bfBand.optimalMax,
            numericValue: metrics.rfm,
          }
        : undefined;
    items.push({
      metricId: "rfm",
      title: "RFM",
      description: "Relative Fat Mass (±4%)",
      category: "body-composition",
      displayValue: formatNumber(metrics.rfm, 1),
      unit: "%",
      status,
      statusLabel: straddles
        ? "Either side of the usual range"
        : CLINICAL_STATUS_META[status].label,
      range,
      normalizedPct: range ? clampPct(range.numericValue, range.min, range.max) : undefined,
      calculatorSlug: "body-fat",
      bodyMapMarkers: ["height", "waist"],
    });
  }

  if (typeof metrics.whr === "number" && gender && whrRange) {
    const status = getWHRStatus(metrics.whr, gender);
    const range: MetricRange = {
      min: whrRange.min,
      max: whrRange.max,
      optimalStart: whrRange.optimalStart,
      optimalEnd: whrRange.optimalEnd,
      numericValue: metrics.whr,
    };
    items.push({
      metricId: "whr",
      title: "WHR",
      description: "Waist-to-Hip Ratio",
      category: "body-composition",
      displayValue: formatNumber(metrics.whr, 2),
      unit: "",
      status,
      statusLabel: CLINICAL_STATUS_META[status].label,
      range,
      normalizedPct: clampPct(range.numericValue, range.min, range.max),
      calculatorSlug: "waist-ratios",
      bodyMapMarkers: ["waist", "hip"],
    });
  }

  if (typeof metrics.whtr === "number") {
    const status = getWHtRStatus(metrics.whtr);
    const range: MetricRange = {
      min: whtrRange.min,
      max: whtrRange.max,
      optimalStart: whtrRange.optimalStart,
      optimalEnd: whtrRange.optimalEnd,
      numericValue: metrics.whtr,
    };
    items.push({
      metricId: "whtr",
      title: "WHtR",
      description: "Waist-to-Height Ratio",
      category: "body-composition",
      displayValue: formatNumber(metrics.whtr, 2),
      unit: "",
      status,
      statusLabel: CLINICAL_STATUS_META[status].label,
      range,
      normalizedPct: clampPct(range.numericValue, range.min, range.max),
      calculatorSlug: "waist-ratios",
      bodyMapMarkers: ["height", "waist"],
    });
  }

  if (typeof metrics.absi === "number") {
    const status = getABSIStatus(metrics.absi);
    items.push({
      metricId: "absi",
      title: "ABSI",
      description: "ABSI (informational)",
      category: "body-composition",
      displayValue: formatNumber(metrics.absi, 4),
      unit: "",
      status,
      statusLabel: CLINICAL_STATUS_META[status].label,
      calculatorSlug: "waist-ratios",
      bodyMapMarkers: ["height", "waist"],
    });
  }

  if (typeof metrics.bri === "number") {
    const status = getBRIStatus(metrics.bri);
    items.push({
      metricId: "bri",
      title: "BRI",
      description: "BRI (informational)",
      category: "body-composition",
      displayValue: formatNumber(metrics.bri, 2),
      unit: "",
      status,
      statusLabel: CLINICAL_STATUS_META[status].label,
      calculatorSlug: "waist-ratios",
      bodyMapMarkers: ["height", "waist"],
    });
  }

  if (typeof metrics.restingHeartRate === "number") {
    const status = getRHRStatus(metrics.restingHeartRate);
    const range: MetricRange = {
      min: 45,
      max: 110,
      optimalStart: 60,
      optimalEnd: 80,
      numericValue: metrics.restingHeartRate,
    };
    items.push({
      metricId: "rhr",
      title: "RHR",
      description: "Resting Heart Rate",
      category: "cardiovascular",
      displayValue: formatNumber(metrics.restingHeartRate, 0),
      unit: "bpm",
      status,
      statusLabel: CLINICAL_STATUS_META[status].label,
      range,
      normalizedPct: clampPct(range.numericValue, range.min, range.max),
      calculatorSlug: "heart-rate",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.mhr === "number") {
    items.push({
      metricId: "mhr",
      title: "MHR",
      description: "Maximum Heart Rate",
      category: "cardiovascular",
      displayValue: formatNumber(metrics.mhr, 0),
      unit: "bpm",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "heart-rate",
      bodyMapMarkers: [],
    });
  }

  if (metrics.targetHeartRate) {
    items.push({
      metricId: "thr",
      title: "THR Zone",
      description: "Target Heart Rate",
      category: "cardiovascular",
      displayValue: `${metrics.targetHeartRate.lower}-${metrics.targetHeartRate.upper}`,
      unit: "bpm",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "heart-rate",
      bodyMapMarkers: [],
    });
  }

  if (metrics.bloodPressure) {
    const bp = evaluateBloodPressure(
      metrics.bloodPressure.systolic,
      metrics.bloodPressure.diastolic
    );
    items.push({
      metricId: "blood-pressure",
      title: "Blood Pressure",
      description: metrics.bloodPressure.category,
      category: "cardiovascular",
      displayValue: `${metrics.bloodPressure.systolic}/${metrics.bloodPressure.diastolic}`,
      unit: "mmHg",
      status: bp.status,
      statusLabel: CLINICAL_STATUS_META[bp.status].label,
      calculatorSlug: "blood-pressure",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.vo2max === "number") {
    items.push({
      metricId: "vo2max",
      title: "VO₂max (est.)",
      description: "Rough Uth–Sørensen estimate",
      category: "cardiovascular",
      displayValue: formatNumber(metrics.vo2max, 1),
      unit: "mL/kg/min",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "vo2max",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.bmr === "number") {
    items.push({
      metricId: "bmr",
      title: "BMR",
      description: "Basal Metabolic Rate",
      category: "metabolism",
      displayValue: formatNumber(metrics.bmr, 0),
      unit: "kcal",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "bmr",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.tdee === "number") {
    items.push({
      metricId: "tdee",
      title: "TDEE",
      description: "Total Daily Energy",
      category: "metabolism",
      displayValue: formatNumber(metrics.tdee, 0),
      unit: "kcal",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "tdee",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.lbm === "number") {
    const lbmFormatted = formatWeight(metrics.lbm, unitSystem, 1);
    items.push({
      metricId: "lean-mass",
      title: "Lean Mass",
      description: "Estimated Lean Body Mass",
      category: "metabolism",
      displayValue: lbmFormatted.valueText,
      unit: lbmFormatted.unit,
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "protein-lean-mass",
      bodyMapMarkers: [],
    });
  }

  if (metrics.proteinRange) {
    items.push({
      metricId: "protein",
      title: "Protein Target",
      description: metrics.proteinRange.goal,
      category: "metabolism",
      displayValue:
        metrics.proteinRange.min === metrics.proteinRange.max
          ? `${metrics.proteinRange.min}`
          : `${metrics.proteinRange.min}–${metrics.proteinRange.max}`,
      unit: "g/day",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "protein-lean-mass",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.waterIntake === "number") {
    const waterFormatted = formatWater(metrics.waterIntake, unitSystem);
    items.push({
      metricId: "water",
      title: "Water",
      description: "Daily Water Intake",
      category: "lifestyle",
      displayValue: waterFormatted.valueText,
      unit: waterFormatted.unit,
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "water-intake",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.dailySteps === "number" && typeof profile.age === "number") {
    const stepsStatus = getStepsStatus(metrics.dailySteps, profile.age);
    const isOptimal = stepsStatus === "optimal";
    const isSenior = profile.age >= CLINICAL_THRESHOLDS.steps.seniorAge;
    const range: MetricRange = isSenior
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
        };
    items.push({
      metricId: "steps",
      title: "Steps",
      description: "Daily Steps",
      category: "lifestyle",
      displayValue: formatNumber(metrics.dailySteps, 0),
      unit: "",
      status: isOptimal ? "optimal" : "neutral",
      statusLabel: isOptimal ? CLINICAL_STATUS_META.optimal.label : "Building",
      range,
      normalizedPct: clampPct(range.numericValue, range.min, range.max),
      calculatorSlug: "daily-steps",
      bodyMapMarkers: [],
    });
  }

  if (typeof metrics.sleepEfficiency === "number") {
    items.push({
      metricId: "sleep",
      title: "Sleep",
      description: "Sleep Efficiency",
      category: "lifestyle",
      displayValue: formatNumber(metrics.sleepEfficiency, 1),
      unit: "%",
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      calculatorSlug: "sleep-efficiency",
      bodyMapMarkers: [],
    });
  }

  const sportScore = metrics.ipfGlScore ?? metrics.wilksScore;
  if (typeof sportScore === "number") {
    items.push({
      metricId: "ipf-gl",
      title: "IPF GL",
      description: "Sport score, not a health metric",
      category: "lifestyle",
      displayValue: formatNumber(sportScore, 2),
      unit: "",
      status: "neutral",
      statusLabel: "Tracked",
      calculatorSlug: "wilks",
      bodyMapMarkers: [],
    });
  }

  return items;
}

export function filterDashboardMetricItems(
  items: DashboardMetricItem[],
  categoryFilter: DashboardFilterCategory,
  peekOnly: boolean
): DashboardMetricItem[] {
  return items.filter((item) => {
    if (categoryFilter !== "all" && item.category !== categoryFilter) {
      return false;
    }
    if (peekOnly && item.status !== "warning" && item.status !== "risk") {
      return false;
    }
    return true;
  });
}

/**
 * Pins up to 2 metrics for side-by-side comparison.
 * When a 3rd metric is pinned, it replaces the oldest pinned metric (FIFO).
 */
export function toggleComparePin(
  currentPins: DashboardMetricId[],
  metricId: DashboardMetricId
): { nextPins: DashboardMetricId[]; replacedId?: DashboardMetricId } {
  if (currentPins.includes(metricId)) {
    return { nextPins: currentPins.filter((id) => id !== metricId) };
  }
  if (currentPins.length < 2) {
    return { nextPins: [...currentPins, metricId] };
  }
  return {
    nextPins: [currentPins[1], metricId],
    replacedId: currentPins[0],
  };
}
