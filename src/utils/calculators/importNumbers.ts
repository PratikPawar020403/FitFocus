import { UserMetrics, UserProfile } from "@/utils/storage";
import {
  calculateABSI,
  calculateBMI,
  calculateBMR,
  calculateBodyFat,
  calculateBRI,
  calculateMHR,
  calculateRFM,
  calculateSleepEfficiency,
  calculateTargetHeartRate,
  calculateTDEE,
  calculateWaterIntake,
  calculateWHR,
  calculateWHtR,
} from "./index";
import { calculateKarvonenZones } from "./fitness";
import { calculateIPFGL } from "./strength";
import { evaluateBloodPressure, calculateVO2MaxEstimate } from "./clinicalExplorers";
import { EthnicityBackground } from "./clinicalConfig";
import { isUnder18Age } from "./safetyGuards";
import {
  CALCULATED_IGNORED_KEYS,
  IMPORTABLE_INPUT_KEYS,
  ImportableInputKey,
} from "./exportNumbers";
import { INPUT_LIMITS, inRange } from "./inputLimits";
import {
  formatHeightValue,
  formatLength,
  formatWeight,
  inchesToCm,
  lbsToKg,
  UnitSystem,
} from "./units";

export const MAX_IMPORT_BYTES = 4096;

export interface ParsedImportedInputs {
  weightKg?: number;
  heightCm?: number;
  waistWhoCm?: number;
  waistNavyCm?: number;
  hipCm?: number;
  neckCm?: number;
  age?: number;
  gender?: "male" | "female";
  ethnicityBackground?: EthnicityBackground;
  activityLevel?: "sedentary" | "light" | "moderate" | "active" | "very-active";
  restingHR?: number;
  heartRateMethod?: "mhr" | "karvonen";
  systolic?: number;
  diastolic?: number;
  steps?: number;
  timeInBedMinutes?: number;
  totalSleepMinutes?: number;
  sbdTotalKg?: number;
}

export interface AcceptedImportRow {
  key: ImportableInputKey;
  label: string;
  displayValue: string;
}

export interface RejectedImportLine {
  lineNumber: number;
  rawLine: string;
  reason: string;
}

export interface ImportParseResult {
  tooLarge: boolean;
  missingHeader: boolean;
  under18: boolean;
  inputs: ParsedImportedInputs;
  acceptedRows: AcceptedImportRow[];
  ignoredCalculatedKeys: string[];
  rejectedLines: RejectedImportLine[];
  toolsFilled: string[];
  toolsNeedingMore: Array<{ tool: string; missing: string }>;
}

const VALID_KEY_SET = new Set<string>(IMPORTABLE_INPUT_KEYS);
const VALID_SEX = new Set(["male", "female"]);
const VALID_ETHNICITY = new Set<EthnicityBackground>([
  "general",
  "asian-middle-eastern-black",
]);
const VALID_ACTIVITY = new Set([
  "sedentary",
  "light",
  "moderate",
  "active",
  "very-active",
]);
const VALID_HR_METHOD = new Set(["mhr", "karvonen"]);

// Plain strict regexes (no nested quantifiers, safe on untrusted text)
const NUM_UNIT_RE = /^([0-9]+(?:\.[0-9]+)?)\s*([a-zA-Z/²]+)$/;
const FT_IN_RE = /^([0-9]+)\s*ft\s+([0-9]+(?:\.[0-9]+)?)\s*in$/;
const WHOLE_INT_RE = /^[0-9]+$/;

const KEY_LABELS = new Map<ImportableInputKey, string>([
  ["weight", "Weight"],
  ["height", "Height"],
  ["waist_who", "Waist (WHO)"],
  ["waist_navy", "Waist (Navy)"],
  ["hip", "Hip"],
  ["neck", "Neck"],
  ["age", "Age"],
  ["sex", "Sex"],
  ["ethnicity_background", "Background"],
  ["activity_level", "Activity level"],
  ["resting_hr", "Resting HR"],
  ["heart_rate_method", "HR method"],
  ["blood_pressure_systolic", "BP systolic"],
  ["blood_pressure_diastolic", "BP diastolic"],
  ["steps", "Daily steps"],
  ["time_in_bed", "Time in bed"],
  ["total_sleep", "Total sleep"],
  ["sbd_total", "SBD lift total"],
]);

function checkBroadInputLimit(
  key: ImportableInputKey,
  value: number
): string | null {
  switch (key) {
    case "weight":
      // Union of calculator weight bounds (per-calculator checks happen during compute)
      return inRange(value, { min: INPUT_LIMITS.waterIntake.weight.min, max: INPUT_LIMITS.waistRatios.weight.max })
        ? null
        : `Must be between ${INPUT_LIMITS.waterIntake.weight.min} and ${INPUT_LIMITS.waistRatios.weight.max} kg.`;
    case "height":
      return inRange(value, INPUT_LIMITS.bmi.height)
        ? null
        : `Must be between ${INPUT_LIMITS.bmi.height.min} and ${INPUT_LIMITS.bmi.height.max} cm.`;
    case "waist_who":
      return inRange(value, INPUT_LIMITS.waistRatios.waist)
        ? null
        : `Must be between ${INPUT_LIMITS.waistRatios.waist.min} and ${INPUT_LIMITS.waistRatios.waist.max} cm.`;
    case "waist_navy":
      return inRange(value, INPUT_LIMITS.bodyFat.waist)
        ? null
        : `Must be between ${INPUT_LIMITS.bodyFat.waist.min} and ${INPUT_LIMITS.bodyFat.waist.max} cm.`;
    case "hip":
      return inRange(value, INPUT_LIMITS.waistRatios.hip)
        ? null
        : `Must be between ${INPUT_LIMITS.waistRatios.hip.min} and ${INPUT_LIMITS.waistRatios.hip.max} cm.`;
    case "neck":
      return inRange(value, INPUT_LIMITS.bodyFat.neck)
        ? null
        : `Must be between ${INPUT_LIMITS.bodyFat.neck.min} and ${INPUT_LIMITS.bodyFat.neck.max} cm.`;
    case "age":
      return inRange(value, { min: INPUT_LIMITS.dailySteps.age.min, max: INPUT_LIMITS.waistRatios.age.max })
        ? null
        : `Must be between ${INPUT_LIMITS.dailySteps.age.min} and ${INPUT_LIMITS.waistRatios.age.max} years.`;
    case "resting_hr":
      return inRange(value, INPUT_LIMITS.heartRate.restingHR)
        ? null
        : `Must be between ${INPUT_LIMITS.heartRate.restingHR.min} and ${INPUT_LIMITS.heartRate.restingHR.max} bpm.`;
    case "blood_pressure_systolic":
      return inRange(value, INPUT_LIMITS.bloodPressure.systolic)
        ? null
        : `Must be between ${INPUT_LIMITS.bloodPressure.systolic.min} and ${INPUT_LIMITS.bloodPressure.systolic.max} mmHg.`;
    case "blood_pressure_diastolic":
      return inRange(value, INPUT_LIMITS.bloodPressure.diastolic)
        ? null
        : `Must be between ${INPUT_LIMITS.bloodPressure.diastolic.min} and ${INPUT_LIMITS.bloodPressure.diastolic.max} mmHg.`;
    case "steps":
      return inRange(value, INPUT_LIMITS.dailySteps.steps)
        ? null
        : `Must be between ${INPUT_LIMITS.dailySteps.steps.min} and ${INPUT_LIMITS.dailySteps.steps.max} steps/day.`;
    case "time_in_bed":
      return inRange(value, INPUT_LIMITS.sleepEfficiency.timeInBedMinutes)
        ? null
        : `Must be between ${INPUT_LIMITS.sleepEfficiency.timeInBedMinutes.min} and ${INPUT_LIMITS.sleepEfficiency.timeInBedMinutes.max} min.`;
    case "total_sleep":
      return inRange(value, INPUT_LIMITS.sleepEfficiency.totalSleepMinutes)
        ? null
        : `Must be between ${INPUT_LIMITS.sleepEfficiency.totalSleepMinutes.min} and ${INPUT_LIMITS.sleepEfficiency.totalSleepMinutes.max} min.`;
    case "sbd_total":
      return inRange(value, INPUT_LIMITS.wilks.total)
        ? null
        : `Must be between ${INPUT_LIMITS.wilks.total.min} and ${INPUT_LIMITS.wilks.total.max} kg.`;
    default:
      return null;
  }
}

export function evaluateToolReadiness(inputs: ParsedImportedInputs): {
  toolsFilled: string[];
  toolsNeedingMore: Array<{ tool: string; missing: string }>;
} {
  const filled: string[] = [];
  const need: Array<{ tool: string; missing: string }> = [];

  const canBMI =
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.bmi.weight) &&
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.bmi.height);
  if (canBMI) filled.push("BMI");
  else if (inputs.weightKg || inputs.heightCm)
    need.push({ tool: "BMI", missing: inputs.weightKg ? "height" : "weight" });

  const canWaist =
    typeof inputs.waistWhoCm === "number" &&
    inRange(inputs.waistWhoCm, INPUT_LIMITS.waistRatios.waist) &&
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.waistRatios.height);
  if (canWaist) filled.push("Waist Ratios");
  else if (inputs.waistWhoCm || inputs.hipCm)
    need.push({
      tool: "Waist Ratios",
      missing: !inputs.waistWhoCm ? "waist (WHO)" : "height",
    });

  const canBodyFat =
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.bodyFat.height) &&
    typeof inputs.waistNavyCm === "number" &&
    inRange(inputs.waistNavyCm, INPUT_LIMITS.bodyFat.waist) &&
    typeof inputs.neckCm === "number" &&
    inRange(inputs.neckCm, INPUT_LIMITS.bodyFat.neck) &&
    inputs.gender !== undefined &&
    (inputs.gender === "male" ||
      (typeof inputs.hipCm === "number" &&
        inRange(inputs.hipCm, INPUT_LIMITS.bodyFat.hip)));
  if (canBodyFat) filled.push("Body Fat");
  else if (inputs.waistNavyCm || inputs.neckCm)
    need.push({
      tool: "Body Fat",
      missing: !inputs.gender
        ? "sex"
        : !inputs.heightCm
          ? "height"
          : !inputs.waistNavyCm
            ? "waist (Navy)"
            : !inputs.neckCm
              ? "neck"
              : "hip",
    });

  const canBMR =
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.bmr.weight) &&
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.bmr.height) &&
    typeof inputs.age === "number" &&
    inRange(inputs.age, INPUT_LIMITS.bmr.age) &&
    inputs.gender !== undefined;
  if (canBMR) filled.push("BMR");
  else if (inputs.weightKg && inputs.heightCm && !canBMR)
    need.push({ tool: "BMR", missing: !inputs.age ? "age" : "sex" });

  if (canBMR && inputs.activityLevel) filled.push("TDEE");
  else if (canBMR && !inputs.activityLevel)
    need.push({ tool: "TDEE", missing: "activity level" });

  if (
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.waterIntake.weight)
  ) {
    filled.push("Water Intake");
  }

  const canHR =
    typeof inputs.age === "number" &&
    inRange(inputs.age, INPUT_LIMITS.heartRate.age) &&
    typeof inputs.restingHR === "number" &&
    inRange(inputs.restingHR, INPUT_LIMITS.heartRate.restingHR);
  if (canHR) filled.push("Heart Rate");
  else if (inputs.restingHR && !inputs.age)
    need.push({ tool: "Heart Rate", missing: "age" });

  if (
    typeof inputs.systolic === "number" &&
    inRange(inputs.systolic, INPUT_LIMITS.bloodPressure.systolic) &&
    typeof inputs.diastolic === "number" &&
    inRange(inputs.diastolic, INPUT_LIMITS.bloodPressure.diastolic)
  ) {
    filled.push("Blood Pressure");
  } else if (inputs.systolic || inputs.diastolic) {
    need.push({
      tool: "Blood Pressure",
      missing: inputs.systolic ? "diastolic BP" : "systolic BP",
    });
  }

  if (
    typeof inputs.age === "number" &&
    inRange(inputs.age, INPUT_LIMITS.vo2max.age) &&
    typeof inputs.restingHR === "number" &&
    inRange(inputs.restingHR, INPUT_LIMITS.vo2max.restingHR)
  ) {
    filled.push("VO₂max (est.)");
  }

  if (
    typeof inputs.steps === "number" &&
    inRange(inputs.steps, INPUT_LIMITS.dailySteps.steps)
  ) {
    filled.push("Daily Steps");
  }

  if (
    typeof inputs.timeInBedMinutes === "number" &&
    typeof inputs.totalSleepMinutes === "number" &&
    inputs.totalSleepMinutes <= inputs.timeInBedMinutes
  ) {
    filled.push("Sleep Efficiency");
  } else if (inputs.timeInBedMinutes || inputs.totalSleepMinutes) {
    need.push({
      tool: "Sleep Efficiency",
      missing: inputs.timeInBedMinutes ? "total sleep" : "time in bed",
    });
  }

  if (
    typeof inputs.sbdTotalKg === "number" &&
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.wilks.weight) &&
    inputs.gender !== undefined
  ) {
    filled.push("IPF GL");
  } else if (inputs.sbdTotalKg) {
    need.push({
      tool: "IPF GL",
      missing: !inputs.weightKg ? "weight" : "sex",
    });
  }

  return { toolsFilled: filled, toolsNeedingMore: need };
}

export function parseImportedNumbers(
  rawText: string,
  unitSystem: UnitSystem = "metric"
): ImportParseResult {
  const empty: ImportParseResult = {
    tooLarge: false,
    missingHeader: false,
    under18: false,
    inputs: {},
    acceptedRows: [],
    ignoredCalculatedKeys: [],
    rejectedLines: [],
    toolsFilled: [],
    toolsNeedingMore: [],
  };

  if (rawText.length > MAX_IMPORT_BYTES) {
    return {
      ...empty,
      tooLarge: true,
      rejectedLines: [
        {
          lineNumber: 0,
          rawLine: "(entire paste)",
          reason: `Pasted text is larger than the ${MAX_IMPORT_BYTES} byte limit.`,
        },
      ],
    };
  }

  const lines = rawText.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
  let headerSeen = false;
  const seenKeys = new Map<string, number>();
  const inputs: ParsedImportedInputs = {};
  const acceptedRows: AcceptedImportRow[] = [];
  const ignoredCalculatedKeys: string[] = [];
  const rejectedLines: RejectedImportLine[] = [];

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i].trim();
    const lineNumber = i + 1;
    if (!rawLine) continue;

    const lowerLine = rawLine.toLowerCase();
    if (!headerSeen) {
      if (lowerLine === "fitfocus numbers v1") {
        headerSeen = true;
        continue;
      }
      return {
        ...empty,
        missingHeader: true,
        rejectedLines: [
          {
            lineNumber,
            rawLine: rawLine.slice(0, 80),
            reason: 'First non-empty line must be "FitFocus numbers v1".',
          },
        ],
      };
    }

    if (lowerLine === "estimates only. keep this somewhere private.") {
      continue;
    }

    const colonIdx = rawLine.indexOf(":");
    if (colonIdx <= 0) {
      rejectedLines.push({
        lineNumber,
        rawLine: rawLine.slice(0, 80),
        reason: 'Expected "key: value unit" format.',
      });
      continue;
    }

    const rawKey = rawLine.slice(0, colonIdx).trim().toLowerCase();
    const rawValue = rawLine.slice(colonIdx + 1).trim();

    if (CALCULATED_IGNORED_KEYS.has(rawKey)) {
      ignoredCalculatedKeys.push(rawKey);
      continue;
    }

    if (!VALID_KEY_SET.has(rawKey)) {
      rejectedLines.push({
        lineNumber,
        rawLine: rawLine.slice(0, 80),
        reason: "Unknown or disallowed key.",
      });
      continue;
    }

    const key = rawKey as ImportableInputKey;
    if (seenKeys.has(key)) {
      rejectedLines.push({
        lineNumber,
        rawLine: rawLine.slice(0, 80),
        reason: `Duplicate key (already seen on line ${seenKeys.get(key)}).`,
      });
      continue;
    }
    seenKeys.set(key, lineNumber);

    // Reject comma decimals clearly
    if (/[0-9],[0-9]/.test(rawValue)) {
      rejectedLines.push({
        lineNumber,
        rawLine: rawLine.slice(0, 80),
        reason: "Use a dot (.) for decimals, not a comma.",
      });
      continue;
    }

    const valLower = rawValue.toLowerCase();
    const label = KEY_LABELS.get(key) ?? key;

    // Enum keys
    if (key === "sex") {
      if (!VALID_SEX.has(valLower)) {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected "male" or "female".' });
        continue;
      }
      inputs.gender = valLower as "male" | "female";
      acceptedRows.push({ key, label, displayValue: valLower });
      continue;
    }
    if (key === "ethnicity_background") {
      if (!VALID_ETHNICITY.has(valLower as EthnicityBackground)) {
        rejectedLines.push({ lineNumber, rawLine, reason: "Unknown background option." });
        continue;
      }
      inputs.ethnicityBackground = valLower as EthnicityBackground;
      acceptedRows.push({ key, label, displayValue: valLower });
      continue;
    }
    if (key === "activity_level") {
      if (!VALID_ACTIVITY.has(valLower)) {
        rejectedLines.push({ lineNumber, rawLine, reason: "Unknown activity level." });
        continue;
      }
      inputs.activityLevel = valLower as ParsedImportedInputs["activityLevel"];
      acceptedRows.push({ key, label, displayValue: valLower });
      continue;
    }
    if (key === "heart_rate_method") {
      if (!VALID_HR_METHOD.has(valLower)) {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected "mhr" or "karvonen".' });
        continue;
      }
      inputs.heartRateMethod = valLower as "mhr" | "karvonen";
      acceptedRows.push({ key, label, displayValue: valLower });
      continue;
    }

    // Height supports "X ft Y in" OR "N cm" OR "N in"
    if (key === "height") {
      const ftInMatch = FT_IN_RE.exec(valLower);
      if (ftInMatch) {
        const feet = Number(ftInMatch[1]);
        const inches = Number(ftInMatch[2]);
        if (inches >= 12) {
          rejectedLines.push({ lineNumber, rawLine, reason: "Inches must be less than 12." });
          continue;
        }
        const cm = inchesToCm(feet * 12 + inches);
        const err = checkBroadInputLimit(key, cm);
        if (err) {
          rejectedLines.push({ lineNumber, rawLine, reason: err });
          continue;
        }
        inputs.heightCm = cm;
        acceptedRows.push({
          key,
          label,
          displayValue: formatHeightValue(cm, unitSystem, 1),
        });
        continue;
      }
    }

    const match = NUM_UNIT_RE.exec(valLower);
    if (!match) {
      rejectedLines.push({
        lineNumber,
        rawLine: rawLine.slice(0, 80),
        reason: "Expected a plain number with an explicit unit.",
      });
      continue;
    }

    const numStr = match[1];
    const num = Number(numStr);
    const unit = match[2];
    if (!Number.isFinite(num)) {
      rejectedLines.push({ lineNumber, rawLine, reason: "Invalid number." });
      continue;
    }

    // Weight / lift total
    if (key === "weight" || key === "sbd_total") {
      if (unit !== "kg" && unit !== "lb") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "kg" or "lb".' });
        continue;
      }
      const kg = unit === "lb" ? lbsToKg(num) : num;
      const err = checkBroadInputLimit(key, kg);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      if (key === "weight") inputs.weightKg = kg;
      else inputs.sbdTotalKg = kg;
      acceptedRows.push({
        key,
        label,
        displayValue: formatWeight(kg, unitSystem, 1).full,
      });
      continue;
    }

    // Lengths
    if (
      key === "height" ||
      key === "waist_who" ||
      key === "waist_navy" ||
      key === "hip" ||
      key === "neck"
    ) {
      if (unit !== "cm" && unit !== "in") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "cm" or "in".' });
        continue;
      }
      const cm = unit === "in" ? inchesToCm(num) : num;
      const err = checkBroadInputLimit(key, cm);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      if (key === "height") inputs.heightCm = cm;
      else if (key === "waist_who") inputs.waistWhoCm = cm;
      else if (key === "waist_navy") inputs.waistNavyCm = cm;
      else if (key === "hip") inputs.hipCm = cm;
      else inputs.neckCm = cm;
      acceptedRows.push({
        key,
        label,
        displayValue:
          key === "height"
            ? formatHeightValue(cm, unitSystem, 1)
            : formatLength(cm, unitSystem, 1).full,
      });
      continue;
    }

    // Integer unit keys
    if (!WHOLE_INT_RE.test(numStr)) {
      rejectedLines.push({ lineNumber, rawLine, reason: "Expected a whole number." });
      continue;
    }

    if (key === "age") {
      if (unit !== "years" && unit !== "year") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "years".' });
        continue;
      }
      const err = checkBroadInputLimit(key, num);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      inputs.age = num;
      acceptedRows.push({ key, label, displayValue: `${num} years` });
      continue;
    }

    if (key === "resting_hr") {
      if (unit !== "bpm") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "bpm".' });
        continue;
      }
      const err = checkBroadInputLimit(key, num);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      inputs.restingHR = num;
      acceptedRows.push({ key, label, displayValue: `${num} bpm` });
      continue;
    }

    if (key === "blood_pressure_systolic" || key === "blood_pressure_diastolic") {
      if (unit !== "mmhg") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "mmHg".' });
        continue;
      }
      const err = checkBroadInputLimit(key, num);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      if (key === "blood_pressure_systolic") inputs.systolic = num;
      else inputs.diastolic = num;
      acceptedRows.push({ key, label, displayValue: `${num} mmHg` });
      continue;
    }

    if (key === "steps") {
      if (unit !== "steps/day" && unit !== "steps") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "steps/day".' });
        continue;
      }
      const err = checkBroadInputLimit(key, num);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      inputs.steps = num;
      acceptedRows.push({ key, label, displayValue: `${num.toLocaleString()} steps/day` });
      continue;
    }

    if (key === "time_in_bed" || key === "total_sleep") {
      if (unit !== "min") {
        rejectedLines.push({ lineNumber, rawLine, reason: 'Expected unit "min".' });
        continue;
      }
      const err = checkBroadInputLimit(key, num);
      if (err) {
        rejectedLines.push({ lineNumber, rawLine, reason: err });
        continue;
      }
      if (key === "time_in_bed") inputs.timeInBedMinutes = num;
      else inputs.totalSleepMinutes = num;
      acceptedRows.push({ key, label, displayValue: `${num} min` });
    }
  }

  if (!headerSeen) {
    return {
      ...empty,
      missingHeader: true,
      rejectedLines: [
        {
          lineNumber: 0,
          rawLine: "(empty)",
          reason: 'Paste a block starting with "FitFocus numbers v1".',
        },
      ],
    };
  }

  if (
    typeof inputs.timeInBedMinutes === "number" &&
    typeof inputs.totalSleepMinutes === "number" &&
    inputs.totalSleepMinutes > inputs.timeInBedMinutes
  ) {
    rejectedLines.push({
      lineNumber: 0,
      rawLine: "total_sleep",
      reason: "Total sleep cannot exceed time in bed.",
    });
    delete inputs.totalSleepMinutes;
  }

  const under18 = isUnder18Age(inputs.age);
  const { toolsFilled, toolsNeedingMore } = under18
    ? { toolsFilled: [], toolsNeedingMore: [] }
    : evaluateToolReadiness(inputs);

  return {
    tooLarge: false,
    missingHeader: false,
    under18,
    inputs,
    acceptedRows: under18 ? [] : acceptedRows,
    ignoredCalculatedKeys,
    rejectedLines,
    toolsFilled,
    toolsNeedingMore,
  };
}

/**
 * Recompute all metrics from validated adult inputs using the existing pure calculators.
 * Never duplicates formulas and respects per-calculator limits.
 */
export function computeMetricsFromImportedInputs(
  inputs: ParsedImportedInputs
): { metrics: UserMetrics; profile: UserProfile } {
  if (isUnder18Age(inputs.age)) {
    return { metrics: {}, profile: {} };
  }

  const profile: UserProfile = {
    adultConfirmed: true,
    isUnder18: false,
  };
  const metrics: UserMetrics = {};

  if (typeof inputs.weightKg === "number") profile.weight = inputs.weightKg;
  if (typeof inputs.heightCm === "number") profile.height = inputs.heightCm;
  if (typeof inputs.waistWhoCm === "number") profile.waistWho = inputs.waistWhoCm;
  if (typeof inputs.waistNavyCm === "number") profile.waistNavy = inputs.waistNavyCm;
  if (typeof inputs.hipCm === "number") profile.hip = inputs.hipCm;
  if (typeof inputs.neckCm === "number") profile.neck = inputs.neckCm;
  if (typeof inputs.age === "number") profile.age = inputs.age;
  if (inputs.gender) profile.gender = inputs.gender;
  if (inputs.ethnicityBackground)
    profile.ethnicityBackground = inputs.ethnicityBackground;
  if (inputs.activityLevel) profile.activityLevel = inputs.activityLevel;
  if (typeof inputs.restingHR === "number") profile.restingHR = inputs.restingHR;
  if (inputs.heartRateMethod) profile.heartRateMethod = inputs.heartRateMethod;
  if (typeof inputs.timeInBedMinutes === "number")
    profile.timeInBedMinutes = inputs.timeInBedMinutes;
  if (typeof inputs.totalSleepMinutes === "number")
    profile.totalSleepMinutes = inputs.totalSleepMinutes;

  // BMI
  if (
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.bmi.weight) &&
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.bmi.height)
  ) {
    metrics.bmi = calculateBMI({ weight: inputs.weightKg, height: inputs.heightCm });
  }

  // Waist Ratios
  if (
    typeof inputs.waistWhoCm === "number" &&
    inRange(inputs.waistWhoCm, INPUT_LIMITS.waistRatios.waist) &&
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.waistRatios.height)
  ) {
    metrics.whtr = calculateWHtR({
      waist: inputs.waistWhoCm,
      height: inputs.heightCm,
    });
    if (
      typeof inputs.hipCm === "number" &&
      inRange(inputs.hipCm, INPUT_LIMITS.waistRatios.hip) &&
      inputs.gender
    ) {
      metrics.whr = calculateWHR({
        waist: inputs.waistWhoCm,
        hip: inputs.hipCm,
        gender: inputs.gender,
      });
    }
    if (
      typeof inputs.weightKg === "number" &&
      inRange(inputs.weightKg, INPUT_LIMITS.waistRatios.weight)
    ) {
      metrics.absi = calculateABSI({
        waist: inputs.waistWhoCm,
        height: inputs.heightCm,
        weight: inputs.weightKg,
      });
    }
    metrics.bri = calculateBRI({
      waist: inputs.waistWhoCm,
      height: inputs.heightCm,
    });
  }

  // Body Fat (Navy + RFM)
  if (
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.bodyFat.height) &&
    typeof inputs.waistNavyCm === "number" &&
    inRange(inputs.waistNavyCm, INPUT_LIMITS.bodyFat.waist) &&
    typeof inputs.neckCm === "number" &&
    inRange(inputs.neckCm, INPUT_LIMITS.bodyFat.neck) &&
    inputs.gender &&
    (inputs.gender === "male" ||
      (typeof inputs.hipCm === "number" &&
        inRange(inputs.hipCm, INPUT_LIMITS.bodyFat.hip)))
  ) {
    metrics.bodyFatPercentage = calculateBodyFat({
      gender: inputs.gender,
      height: inputs.heightCm,
      neck: inputs.neckCm,
      waist: inputs.waistNavyCm,
      hip: inputs.hipCm ?? 0,
    });
    metrics.rfm = calculateRFM({
      gender: inputs.gender,
      height: inputs.heightCm,
      waist: inputs.waistNavyCm,
    });
  }

  // BMR + TDEE
  if (
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.bmr.weight) &&
    typeof inputs.heightCm === "number" &&
    inRange(inputs.heightCm, INPUT_LIMITS.bmr.height) &&
    typeof inputs.age === "number" &&
    inRange(inputs.age, INPUT_LIMITS.bmr.age) &&
    inputs.gender
  ) {
    const bmr = calculateBMR({
      weight: inputs.weightKg,
      height: inputs.heightCm,
      age: inputs.age,
      gender: inputs.gender,
    });
    metrics.bmr = bmr;
    if (inputs.activityLevel) {
      metrics.tdee = calculateTDEE({ bmr, activityLevel: inputs.activityLevel });
    }
  }

  // Water Intake (re-exported from hydration.ts: takes weight in kg)
  if (
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.waterIntake.weight)
  ) {
    metrics.waterIntake = calculateWaterIntake(inputs.weightKg);
  }

  // Heart Rate
  if (
    typeof inputs.age === "number" &&
    inRange(inputs.age, INPUT_LIMITS.heartRate.age) &&
    typeof inputs.restingHR === "number" &&
    inRange(inputs.restingHR, INPUT_LIMITS.heartRate.restingHR)
  ) {
    const mhr = calculateMHR(inputs.age);
    metrics.mhr = mhr;
    metrics.restingHeartRate = inputs.restingHR;
    metrics.targetHeartRate =
      inputs.heartRateMethod === "karvonen" && inputs.restingHR < mhr
        ? calculateKarvonenZones(inputs.age, inputs.restingHR, "moderate")
        : calculateTargetHeartRate(inputs.age, "moderate");
  }

  // Blood Pressure
  if (
    typeof inputs.systolic === "number" &&
    inRange(inputs.systolic, INPUT_LIMITS.bloodPressure.systolic) &&
    typeof inputs.diastolic === "number" &&
    inRange(inputs.diastolic, INPUT_LIMITS.bloodPressure.diastolic)
  ) {
    const bp = evaluateBloodPressure(inputs.systolic, inputs.diastolic);
    metrics.bloodPressure = {
      systolic: inputs.systolic,
      diastolic: inputs.diastolic,
      category: bp.category,
    };
  }

  // VO2max
  if (
    typeof inputs.age === "number" &&
    inRange(inputs.age, INPUT_LIMITS.vo2max.age) &&
    typeof inputs.restingHR === "number" &&
    inRange(inputs.restingHR, INPUT_LIMITS.vo2max.restingHR)
  ) {
    metrics.vo2max = calculateVO2MaxEstimate(
      inputs.age,
      inputs.restingHR,
      inputs.gender ?? "male"
    ).vo2max;
  }

  // Daily Steps
  if (
    typeof inputs.steps === "number" &&
    inRange(inputs.steps, INPUT_LIMITS.dailySteps.steps)
  ) {
    metrics.dailySteps = inputs.steps;
  }

  // Sleep Efficiency
  if (
    typeof inputs.timeInBedMinutes === "number" &&
    typeof inputs.totalSleepMinutes === "number" &&
    inputs.totalSleepMinutes <= inputs.timeInBedMinutes
  ) {
    metrics.sleepEfficiency = calculateSleepEfficiency({
      totalTimeInBedMinutes: inputs.timeInBedMinutes,
      totalSleepTimeMinutes: inputs.totalSleepMinutes,
    });
  }

  // IPF GL (strength sport score)
  if (
    typeof inputs.sbdTotalKg === "number" &&
    typeof inputs.weightKg === "number" &&
    inRange(inputs.weightKg, INPUT_LIMITS.wilks.weight) &&
    inputs.gender
  ) {
    metrics.sbdTotal = inputs.sbdTotalKg;
    metrics.ipfGlScore = calculateIPFGL(
      inputs.weightKg,
      inputs.sbdTotalKg,
      inputs.gender
    );
  }

  return { metrics, profile };
}
