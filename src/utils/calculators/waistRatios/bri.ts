
import { HealthStatus } from "@/lib/utils";
import { BRIInput, CalculationResult } from "../../types/calculator.types";

// Body Roundness Index (BRI) - Corrected formula (Fix #1)
export const calculateBRI = (input: BRIInput): number => {
  const { waist, height } = input;
  
  // Validation
  if (waist <= 0 || height <= 0) {
    throw new Error("Waist and height must be positive values");
  }
  
  // Enhanced validation (Fix #6: Input Validation)
  if (waist > 250) { // 250 cm is about 8.2 feet
    throw new Error("Waist measurement exceeds realistic bounds");
  }
  
  if (height > 250) {
    throw new Error("Height measurement exceeds realistic bounds");
  }
  
  // Thomas et al. (2013): 364.2 − 365.5 × √(1 − [waist/(2π)]² / [height/2]²)
  const waistRadius = waist / (2 * Math.PI);
  const heightHalf = height / 2;
  const ratio = waistRadius / heightHalf;

  if (ratio >= 1) {
    throw new Error("Waist is too large relative to height for this geometry estimate");
  }

  const inner = Math.max(0, 1 - ratio * ratio);
  return 364.2 - 365.5 * Math.sqrt(inner);
};

// Informational-only: BRI cutoffs vary across studies
export const getBRIStatus = (_bri: number): HealthStatus => {
  return "neutral";
};

export const getBRIDescription = (_bri: number): string => {
  return "Informational body roundness estimate (cutoffs vary across populations)";
};

export const calculateBRIWithStatus = (input: BRIInput): CalculationResult<number> => {
  const briValue = calculateBRI(input);
  return {
    value: briValue,
    status: getBRIStatus(briValue),
    description: getBRIDescription(briValue)
  };
};
