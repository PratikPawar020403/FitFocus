import { HealthStatus } from "@/lib/utils";
import {
  CLINICAL_STATUS_META,
  CLINICAL_THRESHOLDS,
  EthnicityBackground,
} from "./clinicalConfig";
import { getBMIStatus } from "./bodyComposition";
import { getTDEERange } from "./metabolism";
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
    text: "Both above the usual range. Worth a chat with a clinician about next steps. Small steady changes count.",
    status: "risk",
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
      value: CLINICAL_STATUS_META[meta.status].label,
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
    status: meta.status,
    statusLabel: CLINICAL_STATUS_META[meta.status].label,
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
