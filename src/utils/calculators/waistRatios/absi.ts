
import { HealthStatus } from "@/lib/utils";
import { ABSIInput, CalculationResult } from "../../types/calculator.types";

// A Body Shape Index (ABSI)
export const calculateABSI = (input: ABSIInput): number => {
  const { waist, weight, height } = input;
  
  // Validation
  if (waist <= 0 || weight <= 0 || height <= 0) {
    throw new Error("Waist, weight, and height must be positive values");
  }
  
  // Enhanced validation - Implement realistic bounds (Fix #6: Input Validation)
  if (waist > 250) { // 250 cm ~ 8.2 ft, very unlikely to be exceeded
    throw new Error("Waist measurement exceeds realistic bounds");
  }
  
  if (height > 250) { // 250 cm ~ 8.2 ft
    throw new Error("Height measurement exceeds realistic bounds");
  }
  
  // Convert waist and height to metres (Krakauer & Krakauer 2012 formula uses SI metres)
  const waistInM = waist / 100;
  const heightInM = height / 100;
  const bmi = weight / (heightInM * heightInM);

  return waistInM / (Math.pow(bmi, 2 / 3) * Math.pow(heightInM, 1 / 2));
};

// Informational-only: absolute ABSI cutoffs are not validated without age/sex z-scores
export const getABSIStatus = (
  _absi: number,
  _gender?: "male" | "female",
  _age?: number
): HealthStatus => {
  return "neutral";
};

export const getABSIDescription = (
  _absi: number,
  _gender?: "male" | "female",
  _age?: number
): string => {
  return "Informational body-shape index (requires population z-score for risk banding)";
};

export const calculateABSIWithStatus = (input: ABSIInput): CalculationResult<number> => {
  const absiValue = calculateABSI(input);
  return {
    value: absiValue,
    status: getABSIStatus(absiValue, input.gender, input.age),
    description: getABSIDescription(absiValue, input.gender, input.age)
  };
};
