
import { HealthStatus } from "@/lib/utils";
import { WHtRInput, CalculationResult } from "../../types/calculator.types";

// Waist-to-Height Ratio
export const calculateWHtR = (input: WHtRInput): number => {
  const { waist, height } = input;
  
  // Validation
  if (waist <= 0 || height <= 0) {
    throw new Error("Waist and height must be positive values");
  }
  
  return waist / height;
};

export const getWHtRStatus = (whtr: number): HealthStatus => {
  if (isNaN(whtr) || whtr <= 0) {
    return "neutral";
  }

  if (whtr < 0.4) return "warning";
  if (whtr >= 0.4 && whtr < 0.5) return "optimal";
  if (whtr >= 0.5 && whtr < 0.6) return "warning";
  return "risk";
};

export const getWHtRDescription = (whtr: number): string => {
  if (whtr < 0.4) return "Low (worth checking if that's expected for you)";
  if (whtr >= 0.4 && whtr < 0.5) return "In the usual range (below 0.5)";
  if (whtr >= 0.5 && whtr < 0.6) return "Above the 0.5 boundary (0.5–0.59)";
  return "Well above 0.5 (≥ 0.6)";
};

export const calculateWHtRWithStatus = (input: WHtRInput): CalculationResult<number> => {
  const whtrValue = calculateWHtR(input);
  return {
    value: whtrValue,
    status: getWHtRStatus(whtrValue),
    description: getWHtRDescription(whtrValue)
  };
};
