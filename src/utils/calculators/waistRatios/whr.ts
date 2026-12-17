
import { HealthStatus } from "@/lib/utils";
import { WHRInput, CalculationResult } from "../../types/calculator.types";
import {
  CLINICAL_THRESHOLDS,
  EthnicityBackground,
} from "../clinicalConfig";

// Waist-to-Hip Ratio (WHO 2008)
export const calculateWHR = (input: WHRInput): number => {
  const { waist, hip } = input;

  if (waist <= 0 || hip <= 0) {
    throw new Error("Waist and hip must be positive values");
  }

  return waist / hip;
};

export const getWHRStatus = (
  whr: number,
  gender: "male" | "female"
): HealthStatus => {
  if (isNaN(whr) || whr <= 0) {
    return "neutral";
  }

  // WHO (2008): <= 0.90 men, <= 0.85 women
  if (gender === "male") {
    return whr <= 0.9 ? "optimal" : "warning";
  } else {
    return whr <= 0.85 ? "optimal" : "warning";
  }
};

export const getWHRDescription = (
  whr: number,
  gender: "male" | "female"
): string => {
  if (gender === "male") {
    if (whr <= 0.9) return "In the usual range (WHO ≤ 0.90)";
    return "Above WHO threshold (> 0.90)";
  } else {
    if (whr <= 0.85) return "In the usual range (WHO ≤ 0.85)";
    return "Above WHO threshold (> 0.85)";
  }
};

export const evaluateRawWaist = (
  waistCm: number,
  gender: "male" | "female",
  background: EthnicityBackground = "general"
): { status: HealthStatus; description: string; thresholdCm: number } => {
  const cutoffs =
    background === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.waistRatios.idfWaistCutoffsCm.southAsian
      : CLINICAL_THRESHOLDS.waistRatios.idfWaistCutoffsCm.europid;
  const thresholdCm = gender === "male" ? cutoffs.male : cutoffs.female;

  if (waistCm < thresholdCm) {
    return {
      status: "optimal",
      description: `Below IDF threshold (< ${thresholdCm} cm)`,
      thresholdCm,
    };
  }
  return {
    status: "warning",
    description: `At or above IDF threshold (≥ ${thresholdCm} cm)`,
    thresholdCm,
  };
};

export const calculateWHRWithStatus = (input: WHRInput): CalculationResult<number> => {
  const whrValue = calculateWHR(input);
  return {
    value: whrValue,
    status: getWHRStatus(whrValue, input.gender),
    description: getWHRDescription(whrValue, input.gender)
  };
};
