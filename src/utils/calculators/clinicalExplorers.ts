import { HealthStatus } from "@/lib/utils";
import { calculateMHR } from "./fitness";

export interface BloodPressureEvaluation {
  systolic: number;
  diastolic: number;
  category: string;
  status: HealthStatus;
  isCrisis: boolean;
  emergency: boolean;
  guidance: string;
}

export function evaluateBloodPressure(
  systolic: number,
  diastolic: number,
  hasSymptoms: boolean = false
): BloodPressureEvaluation {
  if (systolic <= 0 || diastolic <= 0) {
    throw new Error("Systolic and diastolic readings must be positive");
  }

  if (systolic >= 180 || diastolic >= 120) {
    return {
      systolic,
      diastolic,
      category: hasSymptoms
        ? "Crisis reading with symptoms"
        : "Very high reading (≥ 180 / ≥ 120)",
      status: "risk",
      isCrisis: true,
      emergency: hasSymptoms,
      guidance: hasSymptoms
        ? "A top number of 180 or higher, or a bottom number of 120 or higher, is very high. With chest pain, shortness of breath, back pain, numbness, weakness, vision changes, or trouble speaking, call your local emergency number right away."
        : "A top number of 180 or higher, or a bottom number of 120 or higher, is very high. Rest quietly for 5 minutes and recheck using a properly fitted cuff with your arm supported and relaxed while seated. If still this high without symptoms, call a clinician promptly.",
    };
  }

  if (systolic >= 140 || diastolic >= 90) {
    return {
      systolic,
      diastolic,
      category: "Stage 2 range (≥ 140 or ≥ 90)",
      status: "risk",
      isCrisis: false,
      emergency: false,
      guidance:
        "If this is an average across calm readings taken morning & evening for ~7 days, it's worth a chat with a clinician.",
    };
  }

  if ((systolic >= 130 && systolic <= 139) || (diastolic >= 80 && diastolic <= 89)) {
    return {
      systolic,
      diastolic,
      category: "Stage 1 range (130–139 or 80–89)",
      status: "warning",
      isCrisis: false,
      emergency: false,
      guidance:
        "Repeat readings on different days help confirm this. Worth keeping an eye on with a calm 7-day morning & evening log to share with a clinician.",
    };
  }

  if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return {
      systolic,
      diastolic,
      category: "Elevated (120–129 / < 80)",
      status: "warning",
      isCrisis: false,
      emergency: false,
      guidance:
        "Slightly above the usual range — steady sleep, movement, and lower-sodium meals often nudge this down.",
    };
  }

  if (systolic < 90 || diastolic < 60) {
    return {
      systolic,
      diastolic,
      category: "Lower than usual (< 90 / < 60)",
      status: "neutral",
      isCrisis: false,
      emergency: false,
      guidance:
        "Your reading is lower than usual. Some people sit here naturally, but if you feel faint, dizzy, or lightheaded, talk to a clinician.",
    };
  }

  return {
    systolic,
    diastolic,
    category: "In the usual range (< 120 / < 80)",
    status: "optimal",
    isCrisis: false,
    emergency: false,
    guidance: "Right in the usual AHA/ACC adult range.",
  };
}

export interface VO2MaxResult {
  vo2max: number;
  mhr: number;
  category: string;
  status: HealthStatus;
}

export function calculateVO2MaxEstimate(
  age: number,
  restingHR: number,
  _gender: "male" | "female" = "male"
): VO2MaxResult {
  if (age <= 0 || restingHR <= 0) {
    throw new Error("Age and resting heart rate must be positive");
  }
  const mhr = calculateMHR(age);
  const raw = 15.3 * (mhr / restingHR);
  const vo2max = Math.round(raw * 10) / 10;

  return {
    vo2max,
    mhr,
    category: "Rough aerobic estimate",
    status: "neutral",
  };
}

export type ProteinGoal = "baseline" | "older-adult" | "resistance";

export interface ProteinLeanMassResult {
  leanBodyMassKg: number | null;
  fatMassKg: number | null;
  ffmi: number | null;
  bmi: number;
  usedAdjustedWeight: boolean;
  dosingWeightKg: number;
  proteinMinG: number;
  proteinMaxG: number;
  goalLabel: string;
}

export function calculateProteinAndLeanMass(input: {
  weightKg: number;
  heightCm: number;
  bodyFatPct?: number | null;
  goal: ProteinGoal;
}): ProteinLeanMassResult {
  const { weightKg, heightCm, bodyFatPct, goal } = input;
  if (weightKg <= 0 || heightCm <= 0) {
    throw new Error("Invalid weight or height for protein estimate");
  }
  const hasBodyFat =
    typeof bodyFatPct === "number" && Number.isFinite(bodyFatPct);
  if (hasBodyFat && (bodyFatPct < 2 || bodyFatPct >= 75)) {
    throw new Error("Enter body fat between 2% and 75%.");
  }

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  const leanBodyMassKg = hasBodyFat
    ? Math.round(weightKg * (1 - bodyFatPct / 100) * 10) / 10
    : null;
  const fatMassKg =
    leanBodyMassKg !== null
      ? Math.round((weightKg - leanBodyMassKg) * 10) / 10
      : null;
  const ffmi =
    leanBodyMassKg !== null
      ? Math.round((leanBodyMassKg / (heightM * heightM)) * 10) / 10
      : null;

  let dosingWeightKg = weightKg;
  let usedAdjustedWeight = false;
  if (bmi >= 30) {
    const refWeight = 24.9 * heightM * heightM;
    dosingWeightKg = Math.round((refWeight + 0.25 * (weightKg - refWeight)) * 10) / 10;
    usedAdjustedWeight = true;
  }

  const factor =
    goal === "baseline"
      ? { min: 0.8, max: 0.8, label: "Baseline adult RDA (0.8 g/kg)" }
      : goal === "older-adult"
        ? { min: 1.0, max: 1.2, label: "Older adults / muscle maintenance (1.0–1.2 g/kg)" }
        : { min: 1.4, max: 2.0, label: "Resistance training (1.4–2.0 g/kg)" };

  return {
    leanBodyMassKg,
    fatMassKg,
    ffmi,
    bmi: Math.round(bmi * 10) / 10,
    usedAdjustedWeight,
    dosingWeightKg,
    proteinMinG: Math.round(dosingWeightKg * factor.min),
    proteinMaxG: Math.round(dosingWeightKg * factor.max),
    goalLabel: factor.label,
  };
}
