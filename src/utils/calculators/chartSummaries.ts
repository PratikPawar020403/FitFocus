import { HealthStatus } from "@/lib/utils";
import {
  formatLength,
  formatWater,
  mlToFlOz,
  UnitSystem,
} from "./units";
import {
  CLINICAL_STATUS_META,
  CLINICAL_THRESHOLDS,
  EthnicityBackground,
} from "./clinicalConfig";
import { getBMIStatus, getBodyFatAgeBand } from "./bodyComposition";
import { calculateTDEE, getTDEERange } from "./metabolism";
import {
  calculateKarvonenTHR,
  calculateKarvonenZones,
  calculateMHR,
  calculateTargetHeartRate,
} from "./fitness";
import { getWHtRStatus } from "./waistRatios/whtr";
import { getStepsStatus } from "./activity";
import { getSleepEfficiencyStatus } from "./sleep";
import { isUnder18Age } from "./safetyGuards";

export interface ChartTableRow {
  label: string;
  value: string;
  note?: string;
}

export type WeightWaistRegion =
  | "both-usual"
  | "bmi-usual-waist-above"
  | "bmi-above-waist-usual"
  | "both-above";

export interface WeightWaistChartModel {
  hidden: boolean;
  hasData: boolean;
  bmi?: number;
  whtr?: number;
  bmiUpper: number;
  whtrLine: number;
  tapeWobbleY: number;
  region?: WeightWaistRegion;
  status: HealthStatus;
  statusLabel: string;
  regionText?: string;
  olderAdultNote?: string;
  summaryText: string;
  tableRows: ChartTableRow[];
}

export const WEIGHT_WAIST_REGION_COPY: Record<
  WeightWaistRegion,
  { shortLabel: string; text: string; status: HealthStatus }
> = {
  "both-usual": {
    shortLabel: "Both in usual range",
    text: "Weight and waist both in the usual range.",
    status: "optimal",
  },
  "bmi-usual-waist-above": {
    shortLabel: "BMI usual, waist higher",
    text: "Weight in the usual range, waist higher. Worth a peek. Some people carry more around the middle even at a typical weight.",
    status: "warning",
  },
  "bmi-above-waist-usual": {
    shortLabel: "BMI above, waist usual",
    text: "Weight above the usual range, waist in the usual range. Common with muscle or a larger frame. BMI can't tell fat from muscle.",
    status: "warning",
  },
  "both-above": {
    shortLabel: "Both above usual",
    text: "Both sit above the usual range. Small, steady habits count, and checking in with a clinician can help if you'd like context.",
    status: "warning",
  },
};

export function getWeightAndWaistChartModel(input: {
  bmi?: number;
  whtr?: number;
  heightCm?: number;
  age?: number;
  isUnder18?: boolean;
  adultConfirmed?: boolean;
  ethnicityBackground?: EthnicityBackground;
}): WeightWaistChartModel {
  const {
    bmi,
    whtr,
    heightCm = 170,
    age,
    isUnder18,
    adultConfirmed,
    ethnicityBackground = "general",
  } = input;

  const bmiUpper =
    ethnicityBackground === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted.overweight
      : CLINICAL_THRESHOLDS.bmi.standard.overweight;

  const whtrLine = 0.5;
  const ageBlocked =
    Boolean(isUnder18) ||
    isUnder18Age(age) ||
    (bmi !== undefined && adultConfirmed === false);
  const lowBmiHidden = typeof bmi === "number" && bmi > 0 && bmi < CLINICAL_THRESHOLDS.bmi.standard.underweight;
  const hidden = ageBlocked || lowBmiHidden;

  const tapeWobbleY = heightCm > 0 ? Math.round((2 / heightCm) * 1000) / 1000 : 0;

  if (hidden) {
    return {
      hidden: true,
      hasData: false,
      bmiUpper,
      whtrLine,
      tapeWobbleY,
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      summaryText: "",
      tableRows: [],
    };
  }

  if (typeof bmi !== "number" || bmi <= 0 || typeof whtr !== "number" || whtr <= 0) {
    return {
      hidden: false,
      hasData: false,
      bmi,
      whtr,
      bmiUpper,
      whtrLine,
      tapeWobbleY,
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      summaryText: "Add your BMI and Waist-to-Height Ratio (WHO waist) to see where they sit together.",
      tableRows: [],
    };
  }

  const bmiIsUsual = getBMIStatus(bmi, ethnicityBackground) === "optimal";
  const waistAtOrBelowLine = whtr <= whtrLine;

  let region: WeightWaistRegion;
  if (bmiIsUsual && waistAtOrBelowLine) {
    region = "both-usual";
  } else if (bmiIsUsual && !waistAtOrBelowLine) {
    region = "bmi-usual-waist-above";
  } else if (!bmiIsUsual && waistAtOrBelowLine) {
    region = "bmi-above-waist-usual";
  } else {
    region = "both-above";
  }

  const meta = WEIGHT_WAIST_REGION_COPY[region];
  const whtrStatus = getWHtRStatus(whtr);
  const bmiStatus = getBMIStatus(bmi, ethnicityBackground);
  const chipStatus: HealthStatus =
    bmiStatus === "risk" || whtrStatus === "risk"
      ? "risk"
      : bmiStatus === "warning" || whtrStatus === "warning"
        ? "warning"
        : "optimal";

  const olderAdultNote =
    typeof age === "number" &&
    age >= 70 &&
    bmi < CLINICAL_THRESHOLDS.bmi.olderAdultAttentionBelow
      ? "For adults over ~70, a BMI below ~22 may deserve attention rather than a gold star."
      : undefined;

  const summaryText = `Your BMI is ${bmi.toFixed(1)} kg/m² and your waist-to-height ratio is ${whtr.toFixed(3)} (±${tapeWobbleY.toFixed(3)} for tape wobble). ${meta.text}`;

  const tableRows: ChartTableRow[] = [
    {
      label: "BMI",
      value: `${bmi.toFixed(1)} kg/m²`,
      note: `Usual upper limit: ${bmiUpper} kg/m²`,
    },
    {
      label: "Waist-to-Height Ratio (WHO)",
      value: `${whtr.toFixed(3)} (±${tapeWobbleY.toFixed(3)})`,
      note: `Boundary: ${whtrLine}`,
    },
    {
      label: "Region",
      value: CLINICAL_STATUS_META[chipStatus].label,
      note: meta.text,
    },
  ];

  return {
    hidden: false,
    hasData: true,
    bmi,
    whtr,
    bmiUpper,
    whtrLine,
    tapeWobbleY,
    region,
    status: chipStatus,
    statusLabel: CLINICAL_STATUS_META[chipStatus].label,
    regionText: meta.text,
    olderAdultNote,
    summaryText,
    tableRows,
  };
}

export interface EnergyFuelChartModel {
  hasData: boolean;
  restingKcal: number;
  movementKcal: number;
  totalKcal: number;
  tdeeRange: { min: number; max: number };
  proteinStrip: {
    kcalMin: number;
    kcalMax: number;
    pctMin: number;
    pctMax: number;
    gramsLabel: string;
    goal: string;
  } | null;
  summaryText: string;
  tableRows: ChartTableRow[];
}

export function getEnergyFuelChartModel(input: {
  bmr?: number;
  tdee?: number;
  proteinRange?: { min: number; max: number; goal: string };
}): EnergyFuelChartModel {
  const { bmr, tdee, proteinRange } = input;

  if (typeof bmr !== "number" || bmr <= 0 || typeof tdee !== "number" || tdee <= 0) {
    return {
      hasData: false,
      restingKcal: 0,
      movementKcal: 0,
      totalKcal: 0,
      tdeeRange: { min: 0, max: 0 },
      proteinStrip: null,
      summaryText: "Calculate both BMR and TDEE to see your daily energy breakdown.",
      tableRows: [],
    };
  }

  const restingKcal = Math.round(bmr);
  const totalKcal = Math.round(tdee);
  const movementKcal = Math.max(0, totalKcal - restingKcal);
  const tdeeRange = getTDEERange(totalKcal);

  const proteinStrip =
    proteinRange && proteinRange.min > 0
      ? {
          kcalMin: Math.round(proteinRange.min * 4),
          kcalMax: Math.round(proteinRange.max * 4),
          pctMin: Math.round(((proteinRange.min * 4) / totalKcal) * 100),
          pctMax: Math.round(((proteinRange.max * 4) / totalKcal) * 100),
          gramsLabel:
            proteinRange.min === proteinRange.max
              ? `${proteinRange.min} g`
              : `${proteinRange.min}–${proteinRange.max} g`,
          goal: proteinRange.goal,
        }
      : null;

  const summaryText = `Your body uses about ${restingKcal.toLocaleString()} kcal at rest plus ${movementKcal.toLocaleString()} kcal for movement and daily life, totalling ${totalKcal.toLocaleString()} kcal per day (±10% range: ${tdeeRange.min.toLocaleString()}–${tdeeRange.max.toLocaleString()} kcal).`;

  const tableRows: ChartTableRow[] = [
    {
      label: "What your body uses at rest (BMR)",
      value: `${restingKcal.toLocaleString()} kcal`,
    },
    {
      label: "Movement and daily life",
      value: `${movementKcal.toLocaleString()} kcal`,
    },
    {
      label: "Total per day (TDEE)",
      value: `${totalKcal.toLocaleString()} kcal`,
      note: `±10% range: ${tdeeRange.min.toLocaleString()}–${tdeeRange.max.toLocaleString()} kcal`,
    },
  ];

  if (proteinStrip) {
    tableRows.push({
      label: "Protein share of daily energy",
      value:
        proteinStrip.kcalMin === proteinStrip.kcalMax
          ? `${proteinStrip.kcalMin} kcal (${proteinStrip.pctMin}%)`
          : `${proteinStrip.kcalMin}–${proteinStrip.kcalMax} kcal (${proteinStrip.pctMin}–${proteinStrip.pctMax}%)`,
      note: `${proteinStrip.gramsLabel} · ${proteinStrip.goal}`,
    });
  }

  return {
    hasData: true,
    restingKcal,
    movementKcal,
    totalKcal,
    tdeeRange,
    proteinStrip,
    summaryText,
    tableRows,
  };
}

export type HeartZoneBand = {
  id: string;
  label: string;
  pctLabel: string;
  lower: number;
  upper: number;
};

export interface HeartZonesChartModel {
  visible: boolean;
  mhr: number;
  restingHR?: number;
  karvonenAvailable: boolean;
  method: "tanaka" | "karvonen";
  intensity: "moderate" | "vigorous";
  zones: HeartZoneBand[];
  targetRange?: { lower: number; upper: number };
  summaryText: string;
  tableRows: ChartTableRow[];
}

const HEART_ZONE_BANDS: Array<{
  id: string;
  label: string;
  tanakaLower: number;
  tanakaUpper: number;
  karvonenLower: number;
  karvonenUpper: number;
}> = [
  { id: "z1", label: "Easy stroll", tanakaLower: 50, tanakaUpper: 60, karvonenLower: 40, karvonenUpper: 50 },
  { id: "z2", label: "Chat-pace walk", tanakaLower: 60, tanakaUpper: 70, karvonenLower: 50, karvonenUpper: 60 },
  { id: "z3", label: "Steady effort", tanakaLower: 70, tanakaUpper: 80, karvonenLower: 60, karvonenUpper: 70 },
  { id: "z4", label: "Hard effort", tanakaLower: 80, tanakaUpper: 90, karvonenLower: 70, karvonenUpper: 85 },
  { id: "z5", label: "All out", tanakaLower: 90, tanakaUpper: 100, karvonenLower: 85, karvonenUpper: 100 },
];

export function getHeartZonesChartModel(input: {
  age?: number;
  restingHR?: number;
  targetHeartRate?: { lower: number; upper: number };
  method?: "tanaka" | "karvonen";
}): HeartZonesChartModel {
  const { age, restingHR, targetHeartRate, method = "tanaka" } = input;

  if (typeof age !== "number" || age <= 0) {
    return {
      visible: false,
      mhr: 0,
      karvonenAvailable: false,
      method: "tanaka",
      intensity: "moderate",
      zones: [],
      summaryText: "",
      tableRows: [],
    };
  }

  const mhr = Math.round(calculateMHR(age));
  const karvonenAvailable =
    typeof restingHR === "number" && restingHR > 0 && restingHR < mhr;
  const activeMethod: "tanaka" | "karvonen" =
    method === "karvonen" && karvonenAvailable ? "karvonen" : "tanaka";

  // Infer whether the saved THR card used vigorous or moderate intensity
  let intensity: "moderate" | "vigorous" = "moderate";
  if (targetHeartRate) {
    const modTanaka = calculateTargetHeartRate(age, "moderate");
    const vigTanaka = calculateTargetHeartRate(age, "vigorous");
    const modDist =
      Math.abs(targetHeartRate.lower - modTanaka.lower) +
      Math.abs(targetHeartRate.upper - modTanaka.upper);
    const vigDist =
      Math.abs(targetHeartRate.lower - vigTanaka.lower) +
      Math.abs(targetHeartRate.upper - vigTanaka.upper);
    if (karvonenAvailable && typeof restingHR === "number") {
      const modKarv = calculateKarvonenZones(age, restingHR, "moderate");
      const vigKarv = calculateKarvonenZones(age, restingHR, "vigorous");
      const karvModDist =
        Math.abs(targetHeartRate.lower - modKarv.lower) +
        Math.abs(targetHeartRate.upper - modKarv.upper);
      const karvVigDist =
        Math.abs(targetHeartRate.lower - vigKarv.lower) +
        Math.abs(targetHeartRate.upper - vigKarv.upper);
      if (Math.min(vigDist, karvVigDist) < Math.min(modDist, karvModDist)) {
        intensity = "vigorous";
      }
    } else if (vigDist < modDist) {
      intensity = "vigorous";
    }
  }

  const syncedTargetRange =
    targetHeartRate !== undefined
      ? activeMethod === "karvonen" && typeof restingHR === "number"
        ? calculateKarvonenZones(age, restingHR, intensity)
        : calculateTargetHeartRate(age, intensity)
      : undefined;

  const zones: HeartZoneBand[] = HEART_ZONE_BANDS.map((band) => {
    if (activeMethod === "karvonen" && typeof restingHR === "number") {
      const z = calculateKarvonenTHR({
        age,
        restingHR,
        intensity: { lower: band.karvonenLower, upper: band.karvonenUpper },
      });
      return {
        id: band.id,
        label: band.label,
        pctLabel: `${band.karvonenLower}–${band.karvonenUpper}% HRR`,
        lower: z.lower,
        upper: z.upper,
      };
    }

    return {
      id: band.id,
      label: band.label,
      pctLabel: `${band.tanakaLower}–${band.tanakaUpper}% MHR`,
      lower: Math.round((mhr * band.tanakaLower) / 100),
      upper: Math.round((mhr * band.tanakaUpper) / 100),
    };
  });

  const methodLabel =
    activeMethod === "karvonen"
      ? "Karvonen (Heart Rate Reserve)"
      : "Tanaka (% of Max HR)";
  const methodShort = activeMethod === "karvonen" ? "Karvonen" : "Tanaka";
  const targetNote = syncedTargetRange
    ? ` Your target range (${intensity}, ${methodShort}) is ${syncedTargetRange.lower}–${syncedTargetRange.upper} bpm.`
    : "";
  const restingNote =
    typeof restingHR === "number" && restingHR > 0
      ? ` Resting HR: ${Math.round(restingHR)} bpm.`
      : "";

  const summaryText = `Estimated max heart rate is ${mhr} bpm using Tanaka (208 − 0.7 × age), shown with ${methodLabel}.${restingNote}${targetNote}`;

  const tableRows: ChartTableRow[] = zones.map((z) => ({
    label: z.label,
    value: `${z.lower}–${z.upper} bpm`,
    note: z.pctLabel,
  }));

  if (syncedTargetRange) {
    tableRows.push({
      label: `Your target range (${intensity}, ${methodShort})`,
      value: `${syncedTargetRange.lower}–${syncedTargetRange.upper} bpm`,
      note: "Synced with your Dashboard target zone",
    });
  }

  return {
    visible: true,
    mhr,
    restingHR: typeof restingHR === "number" && restingHR > 0 ? Math.round(restingHR) : undefined,
    karvonenAvailable,
    method: activeMethod,
    intensity,
    zones,
    targetRange: syncedTargetRange,
    summaryText,
    tableRows,
  };
}

export interface StringTestChartModel {
  hasData: boolean;
  waistCm: number;
  heightCm: number;
  halfHeightCm: number;
  diffCm: number;
  halfHeightDisplay: string;
  waistDisplay: string;
  comparisonLabel: string;
  summaryText: string;
  tableRows: ChartTableRow[];
}

export function getStringTestChartModel(input: {
  waistWho?: number;
  heightCm?: number;
  unitSystem?: UnitSystem;
}): StringTestChartModel {
  const { waistWho, heightCm, unitSystem = "metric" } = input;

  if (
    typeof waistWho !== "number" ||
    waistWho <= 0 ||
    typeof heightCm !== "number" ||
    heightCm <= 0
  ) {
    return {
      hasData: false,
      waistCm: 0,
      heightCm: 0,
      halfHeightCm: 0,
      diffCm: 0,
      halfHeightDisplay: "",
      waistDisplay: "",
      comparisonLabel: "",
      summaryText:
        "Add your waist and height in Waist Ratios to see the string test.",
      tableRows: [],
    };
  }

  const halfHeightCm = Math.round((heightCm / 2) * 10) / 10;
  const diffCm = Math.round((waistWho - halfHeightCm) * 10) / 10;
  const halfHeightDisplay = formatLength(halfHeightCm, unitSystem, 1).full;
  const waistDisplay = formatLength(waistWho, unitSystem, 1).full;
  const diffDisplay = formatLength(Math.abs(waistWho - halfHeightCm), unitSystem, 1).full;

  const comparisonLabel =
    diffCm === 0
      ? "Matches half your height"
      : diffCm > 0
        ? `${diffDisplay} over half height`
        : `${diffDisplay} under half height`;

  const summaryText = `Your WHO waist (${waistDisplay}) vs half your height (${halfHeightDisplay}): ${comparisonLabel.toLowerCase()}. Cut a string to your height and fold it in half — a common guide is for it to fit around your waist.`;

  const tableRows: ChartTableRow[] = [
    { label: "Half of your height", value: halfHeightDisplay },
    { label: "Your waist (WHO)", value: waistDisplay },
    { label: "Difference", value: comparisonLabel, note: "Informational guide only" },
  ];

  return {
    hasData: true,
    waistCm: Math.round(waistWho * 10) / 10,
    heightCm: Math.round(heightCm * 10) / 10,
    halfHeightCm,
    diffCm,
    halfHeightDisplay,
    waistDisplay,
    comparisonLabel,
    summaryText,
    tableRows,
  };
}

export type ActivityLevelKey = keyof typeof CLINICAL_THRESHOLDS.tdee.activityMultipliers;

export const ACTIVITY_LEVEL_OPTIONS: Array<{
  key: ActivityLevelKey;
  label: string;
  multiplier: number;
}> = [
  { key: "sedentary", label: "Mostly sitting", multiplier: CLINICAL_THRESHOLDS.tdee.activityMultipliers.sedentary },
  { key: "light", label: "Lightly active", multiplier: CLINICAL_THRESHOLDS.tdee.activityMultipliers.light },
  { key: "moderate", label: "Moderately active", multiplier: CLINICAL_THRESHOLDS.tdee.activityMultipliers.moderate },
  { key: "active", label: "Very active", multiplier: CLINICAL_THRESHOLDS.tdee.activityMultipliers.active },
  { key: "very-active", label: "Extra active", multiplier: CLINICAL_THRESHOLDS.tdee.activityMultipliers["very-active"] },
];

export function getEnergyWhatIfModel(input: {
  bmr?: number;
  activityLevel?: ActivityLevelKey;
  previewLevel?: ActivityLevelKey;
}) {
  const savedLevel: ActivityLevelKey = input.activityLevel ?? "moderate";
  const activeLevel: ActivityLevelKey = input.previewLevel ?? savedLevel;
  const option =
    ACTIVITY_LEVEL_OPTIONS.find((o) => o.key === activeLevel) ??
    ACTIVITY_LEVEL_OPTIONS[2];

  if (typeof input.bmr !== "number" || input.bmr <= 0) {
    return {
      hasData: false,
      savedLevel,
      activeLevel,
      label: option.label,
      totalKcal: 0,
      restingKcal: 0,
      movementKcal: 0,
      tdeeRange: { min: 0, max: 0 },
      isModified: activeLevel !== savedLevel,
    };
  }

  const restingKcal = Math.round(input.bmr);
  const totalKcal = Math.round(
    calculateTDEE({ bmr: input.bmr, activityLevel: activeLevel })
  );
  const movementKcal = Math.max(0, totalKcal - restingKcal);
  const tdeeRange = getTDEERange(totalKcal);

  return {
    hasData: true,
    savedLevel,
    activeLevel,
    label: option.label,
    totalKcal,
    restingKcal,
    movementKcal,
    tdeeRange,
    isModified: activeLevel !== savedLevel,
  };
}

export interface BodyFatTwoMethodsModel {
  hasData: boolean;
  navy?: number;
  rfm?: number;
  marginPct: number;
  diffPoints?: number;
  showsDifferenceNote: boolean;
  singleMethodLabel?: "Navy" | "RFM";
  scaleMin: number;
  scaleMax: number;
  usualBand?: { low: number; optimalMax: number };
  summaryText: string;
  tableRows: ChartTableRow[];
}

export function getBodyFatTwoMethodsModel(input: {
  navy?: number;
  rfm?: number;
  gender?: "male" | "female";
  age?: number;
}): BodyFatTwoMethodsModel {
  const { navy, rfm, gender, age } = input;
  const hasNavy = typeof navy === "number" && navy > 0;
  const hasRfm = typeof rfm === "number" && rfm > 0;
  const marginPct = CLINICAL_THRESHOLDS.bodyFat.uncertaintyMarginPct;
  const disagreeThreshold = CLINICAL_THRESHOLDS.bodyFat.methodDisagreementPct;

  if (!hasNavy && !hasRfm) {
    return {
      hasData: false,
      marginPct,
      showsDifferenceNote: false,
      scaleMin: 0,
      scaleMax: 45,
      summaryText: "",
      tableRows: [],
    };
  }

  const navyVal = hasNavy ? Math.round(navy! * 10) / 10 : undefined;
  const rfmVal = hasRfm ? Math.round(rfm! * 10) / 10 : undefined;
  const diffPoints =
    navyVal !== undefined && rfmVal !== undefined
      ? Math.round(Math.abs(navyVal - rfmVal) * 10) / 10
      : undefined;
  const showsDifferenceNote =
    diffPoints !== undefined && diffPoints > disagreeThreshold;

  const maxReading = Math.max(navyVal ?? 0, rfmVal ?? 0);
  const scaleMin = 0;
  const scaleMax = maxReading + marginPct > 45 ? 55 : 45;
  const usualBand = gender ? getBodyFatAgeBand(gender, age) : undefined;

  let summaryText = "";
  let singleMethodLabel: "Navy" | "RFM" | undefined;

  if (navyVal !== undefined && rfmVal !== undefined) {
    summaryText = `U.S. Navy estimates ${navyVal.toFixed(1)}% and RFM estimates ${rfmVal.toFixed(1)}% (±${marginPct}% band), ${diffPoints!.toFixed(1)} points apart.${
      showsDifferenceNote
        ? " Tape placement or body proportions can make two formulas land in different spots."
        : " Both methods broadly agree."
    }`;
  } else if (navyVal !== undefined) {
    singleMethodLabel = "Navy";
    summaryText = `Only the U.S. Navy estimate (${navyVal.toFixed(1)}%, ±${marginPct}% band) is recorded so far.`;
  } else {
    singleMethodLabel = "RFM";
    summaryText = `Only the RFM estimate (${rfmVal!.toFixed(1)}%, ±${marginPct}% band) is recorded so far.`;
  }

  const tableRows: ChartTableRow[] = [];
  if (rfmVal !== undefined) {
    tableRows.push({
      label: "RFM (Relative Fat Mass)",
      value: `${rfmVal.toFixed(1)}%`,
      note: `±${marginPct}% band: ${Math.max(0, rfmVal - marginPct).toFixed(1)}–${(rfmVal + marginPct).toFixed(1)}%`,
    });
  }
  if (navyVal !== undefined) {
    tableRows.push({
      label: "U.S. Navy estimate",
      value: `${navyVal.toFixed(1)}%`,
      note: `±${marginPct}% band: ${Math.max(0, navyVal - marginPct).toFixed(1)}–${(navyVal + marginPct).toFixed(1)}%`,
    });
  }
  if (diffPoints !== undefined) {
    tableRows.push({
      label: "Difference",
      value: `${diffPoints.toFixed(1)} points`,
      note: showsDifferenceNote ? "Methods differ by more than 5 points" : "Within 5 points",
    });
  }

  return {
    hasData: true,
    navy: navyVal,
    rfm: rfmVal,
    marginPct,
    diffPoints,
    showsDifferenceNote,
    singleMethodLabel,
    scaleMin,
    scaleMax,
    usualBand: usualBand ? { low: usualBand.low, optimalMax: usualBand.optimalMax } : undefined,
    summaryText,
    tableRows,
  };
}

export interface StepsPathModel {
  hasData: boolean;
  steps: number;
  targetSteps: number;
  scaleMax: number;
  progressPct: number;
  stepsToTarget: number;
  targetReached: boolean;
  status: HealthStatus;
  statusLabel: string;
  headlineText: string;
  summaryText: string;
  tableRows: ChartTableRow[];
}

export function getStepsPathModel(input: {
  dailySteps?: number;
  age?: number;
}): StepsPathModel {
  const { dailySteps, age } = input;
  if (typeof dailySteps !== "number" || dailySteps < 0 || typeof age !== "number" || age <= 0) {
    return {
      hasData: false,
      steps: 0,
      targetSteps: CLINICAL_THRESHOLDS.steps.adultTarget,
      scaleMax: CLINICAL_THRESHOLDS.steps.displayRanges.adult.max,
      progressPct: 0,
      stepsToTarget: 0,
      targetReached: false,
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      headlineText: "",
      summaryText: "",
      tableRows: [],
    };
  }

  const isSenior = age >= CLINICAL_THRESHOLDS.steps.seniorAge;
  const targetSteps = isSenior
    ? CLINICAL_THRESHOLDS.steps.seniorTarget
    : CLINICAL_THRESHOLDS.steps.adultTarget;
  const scaleMax = isSenior
    ? CLINICAL_THRESHOLDS.steps.displayRanges.senior.max
    : CLINICAL_THRESHOLDS.steps.displayRanges.adult.max;

  const steps = Math.round(dailySteps);
  const stepsToTarget = Math.max(0, targetSteps - steps);
  const targetReached = steps >= targetSteps;
  const progressPct = Math.max(0, Math.min(100, (steps / scaleMax) * 100));
  const status = getStepsStatus(steps, age);
  const statusLabel = CLINICAL_STATUS_META[status].label;

  const headlineText = targetReached
    ? `You reached your ${targetSteps.toLocaleString()}-step target — steady going!`
    : `${stepsToTarget.toLocaleString()} steps to your target of ${targetSteps.toLocaleString()}`;

  const summaryText = targetReached
    ? `${steps.toLocaleString()} steps logged today, reaching your age-based target of ${targetSteps.toLocaleString()} steps.`
    : `${steps.toLocaleString()} steps logged today — ${stepsToTarget.toLocaleString()} steps to your age-based target of ${targetSteps.toLocaleString()} steps.`;

  const tableRows: ChartTableRow[] = [
    { label: "Recorded daily steps", value: steps.toLocaleString() },
    {
      label: "Age-based target",
      value: `${targetSteps.toLocaleString()} steps`,
      note: isSenior ? `Age ${CLINICAL_THRESHOLDS.steps.seniorAge}+` : `Under ${CLINICAL_THRESHOLDS.steps.seniorAge}`,
    },
    {
      label: "Progress",
      value: targetReached ? "Target reached" : `${stepsToTarget.toLocaleString()} steps to target`,
      note: statusLabel,
    },
  ];

  return {
    hasData: true,
    steps,
    targetSteps,
    scaleMax,
    progressPct,
    stepsToTarget,
    targetReached,
    status,
    statusLabel,
    headlineText,
    summaryText,
    tableRows,
  };
}

export interface SleepEverydayModel {
  hasData: boolean;
  efficiencyPct: number;
  minutesAsleepPerHour: number;
  status: HealthStatus;
  statusLabel: string;
  everydayLine: string;
  summaryText: string;
  tableRows: ChartTableRow[];
}

export function getSleepEverydayModel(input: {
  sleepEfficiency?: number;
}): SleepEverydayModel {
  const { sleepEfficiency } = input;
  if (typeof sleepEfficiency !== "number" || sleepEfficiency <= 0) {
    return {
      hasData: false,
      efficiencyPct: 0,
      minutesAsleepPerHour: 0,
      status: "neutral",
      statusLabel: CLINICAL_STATUS_META.neutral.label,
      everydayLine: "",
      summaryText: "",
      tableRows: [],
    };
  }

  const efficiencyPct = Math.round(sleepEfficiency * 10) / 10;
  const minutesAsleepPerHour = Math.round((efficiencyPct / 100) * 60);
  const status = getSleepEfficiencyStatus(efficiencyPct);
  const statusLabel = CLINICAL_STATUS_META[status].label;
  const everydayLine = `About ${minutesAsleepPerHour} minutes asleep for every hour in bed`;
  const summaryText = `${everydayLine} (${efficiencyPct.toFixed(1)}% sleep efficiency).`;

  const tableRows: ChartTableRow[] = [
    { label: "Sleep efficiency", value: `${efficiencyPct.toFixed(1)}%`, note: statusLabel },
    { label: "Per hour in bed", value: `About ${minutesAsleepPerHour} min asleep` },
  ];

  return {
    hasData: true,
    efficiencyPct,
    minutesAsleepPerHour,
    status,
    statusLabel,
    everydayLine,
    summaryText,
    tableRows,
  };
}

export const WATER_GLASS_ML = 250;

export interface WaterEverydayModel {
  hasData: boolean;
  liters: number;
  glasses: number;
  glassMl: number;
  everydayLine: string;
  summaryText: string;
  tableRows: ChartTableRow[];
}

export function getWaterEverydayModel(input: {
  waterIntakeL?: number;
  unitSystem?: UnitSystem;
}): WaterEverydayModel {
  const { waterIntakeL, unitSystem = "metric" } = input;
  if (typeof waterIntakeL !== "number" || waterIntakeL <= 0) {
    return {
      hasData: false,
      liters: 0,
      glasses: 0,
      glassMl: WATER_GLASS_ML,
      everydayLine: "",
      summaryText: "",
      tableRows: [],
    };
  }

  const liters = Math.round(waterIntakeL * 10) / 10;
  const glasses = Math.max(1, Math.round((liters * 1000) / WATER_GLASS_ML));
  const glassWord = glasses === 1 ? "glass" : "glasses";
  const waterFormatted = formatWater(waterIntakeL, unitSystem).full;
  const glassMeasure =
    unitSystem === "imperial"
      ? `${mlToFlOz(WATER_GLASS_ML).toFixed(1)} fl oz`
      : `${WATER_GLASS_ML} mL`;
  const everydayLine = `About ${glasses} ${glassWord} of ${glassMeasure} (${waterFormatted})`;
  const summaryText = `${everydayLine} per day — a practical everyday guide based on your weight, not a strict cutoff. If you've been told to limit fluids, follow your clinician's advice.`;

  const tableRows: ChartTableRow[] = [
    { label: "Daily water guide", value: waterFormatted },
    { label: "Everyday glasses", value: `About ${glasses} ${glassWord} (${glassMeasure} each)` },
  ];

  return {
    hasData: true,
    liters,
    glasses,
    glassMl: WATER_GLASS_ML,
    everydayLine,
    summaryText,
    tableRows,
  };
}
