
import { HealthStatus } from "@/lib/utils";
import {
  CLINICAL_THRESHOLDS,
  EthnicityBackground,
} from "./clinicalConfig";
import { 
  BMIInput, 
  BMIResult,
  BodyFatInput, 
  RFMInput, 
  CalculationResult 
} from "../types/calculator.types";

// BMI Calculator
export const calculateBMI = ({ weight, height }: BMIInput): number => {
  if (weight <= 0 || height <= 0) {
    throw new Error("Weight and height must be positive values");
  }
  
  // Weight in kg, height in cm
  const heightInMeters = height / 100;
  return weight / (heightInMeters * heightInMeters);
};

// BMI Calculator (Imperial)
export const calculateBMIImperial = (weightLb: number, heightIn: number): number => {
  if (weightLb <= 0 || heightIn <= 0) {
    throw new Error("Weight and height must be positive values");
  }
  
  // Weight in pounds, height in inches
  return (weightLb * 703) / (heightIn * heightIn);
};

export const getBMIStatus = (
  bmi: number,
  background: EthnicityBackground = "general"
): HealthStatus => {
  if (isNaN(bmi) || bmi <= 0) {
    return "neutral";
  }

  const cutoffs =
    background === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted
      : CLINICAL_THRESHOLDS.bmi.standard;

  // Reserve "Worth a chat with a clinician" for truly actionable extremes
  if (bmi < cutoffs.severeUnderweight || bmi >= cutoffs.severeObese) {
    return "risk";
  }
  if (bmi >= cutoffs.underweight && bmi < cutoffs.overweight) {
    return "optimal";
  }
  return "warning";
};

export const getBMIDescription = (
  bmi: number,
  background: EthnicityBackground = "general"
): string => {
  if (isNaN(bmi) || bmi <= 0) {
    return "Invalid BMI";
  }

  const cutoffs =
    background === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted
      : CLINICAL_THRESHOLDS.bmi.standard;

  if (bmi < cutoffs.severeUnderweight) return "Very low BMI (< 16)";
  if (bmi < cutoffs.underweight) return "Below usual range";
  if (bmi < cutoffs.overweight) return "In the usual range";
  if (bmi < cutoffs.obese) {
    return background === "asian-middle-eastern-black"
      ? "Above usual action point (23+)"
      : "Above usual range (25–29.9)";
  }
  if (bmi < cutoffs.severeObese) {
    return background === "asian-middle-eastern-black"
      ? "Higher range (action point 27.5+)"
      : "Higher range (30–39.9)";
  }
  return "Very high range (≥ 40)";
};

export const calculateBMIWithDetail = (
  input: BMIInput,
  background: EthnicityBackground = "general"
): BMIResult => {
  const bmiValue = calculateBMI(input);
  return {
    value: bmiValue,
    status: getBMIStatus(bmiValue, background),
    category: getBMIDescription(bmiValue, background),
  };
};

// Body Fat Percentage Calculator (Navy Method)
export const calculateBodyFat = (input: BodyFatInput): number => {
  const { waist, neck, height, gender, hip } = input;
  
  // Validation
  if (waist <= 0 || neck <= 0 || height <= 0) {
    throw new Error("Measurements must be positive values");
  }
  
  if (gender === 'female' && (!hip || hip <= 0)) {
    throw new Error("Hip measurement is required for female body fat calculation");
  }
  
  // All measurements in cm (metric Hodgdon-Beckett U.S. Navy formula)
  if (gender === 'male') {
    if (waist <= neck) {
      throw new Error("Waist measurement must be greater than neck measurement");
    }
    return 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
  } else {
    if (waist + hip! <= neck) {
      throw new Error("Waist plus hip measurement must be greater than neck measurement");
    }
    // Female calculation
    return 495 / (1.29579 - 0.35004 * Math.log10(waist + hip! - neck) + 0.22100 * Math.log10(height)) - 450;
  }
};

export const getBodyFatAgeBand = (
  gender: "male" | "female",
  age: number = 30
) => {
  const safeAge = Number.isFinite(age) && age > 0 ? age : 30;
  const bands = CLINICAL_THRESHOLDS.bodyFat.ageBands[gender];
  return bands.find((b) => safeAge <= b.maxAge) ?? bands[bands.length - 1];
};

export const getBodyFatRange = (bodyFat: number) => {
  const margin = CLINICAL_THRESHOLDS.bodyFat.uncertaintyMarginPct;
  return {
    low: Math.max(2, Math.round((bodyFat - margin) * 10) / 10),
    high: Math.min(70, Math.round((bodyFat + margin) * 10) / 10),
  };
};

export const doesBodyFatBandStraddle = (
  bodyFat: number,
  gender: "male" | "female",
  age: number = 30
): boolean => {
  if (isNaN(bodyFat) || bodyFat < 0) return false;
  const band = getBodyFatAgeBand(gender, age);
  const { low, high } = getBodyFatRange(bodyFat);
  return (
    (low < band.low && high >= band.low) ||
    (low <= band.optimalMax && high > band.optimalMax)
  );
};

export const getBodyFatStatus = (
  bodyFat: number,
  gender: "male" | "female",
  age: number = 30
): HealthStatus => {
  if (isNaN(bodyFat) || bodyFat < 0) {
    return "neutral";
  }

  const band = getBodyFatAgeBand(gender, age);
  const veryLow = gender === "male" ? 5 : 12;

  if (bodyFat < veryLow) return "risk";
  if (bodyFat < band.low) return "warning";
  if (bodyFat <= band.optimalMax) return "optimal";
  if (bodyFat <= band.upperPeekMax) return "warning";
  return "warning";
};

export const calculateBodyFatWithStatus = (input: BodyFatInput): CalculationResult<number> => {
  const bodyFatValue = calculateBodyFat(input);
  return {
    value: bodyFatValue,
    status: getBodyFatStatus(bodyFatValue, input.gender)
  };
};

// Relative Fat Mass (RFM) Calculator
export const calculateRFM = ({ height, waist, gender }: RFMInput): number => {
  // Validation
  if (waist <= 0 || height <= 0) {
    throw new Error("Waist and height must be positive values");
  }
  
  // Height and waist in cm
  if (gender === 'male') {
    return 64 - (20 * height / waist);
  } else {
    return 76 - (20 * height / waist);
  }
};

export const getRFMStatus = (
  rfm: number,
  gender: "male" | "female",
  age: number = 30
): HealthStatus => {
  return getBodyFatStatus(rfm, gender, age);
};

export const calculateRFMWithStatus = (
  input: RFMInput,
  age: number = 30
): CalculationResult<number> => {
  const rfmValue = calculateRFM(input);
  return {
    value: rfmValue,
    status: getRFMStatus(rfmValue, input.gender, age),
    description: getRFMDescription(rfmValue, input.gender, age),
  };
};

// Function to get RFM description
export const getRFMDescription = (
  rfm: number,
  gender: "male" | "female",
  age: number = 30
): string => {
  const band = getBodyFatAgeBand(gender, age);
  if (rfm < band.low) return "Below usual range (very low)";
  if (rfm <= band.optimalMax) return "In the usual range";
  if (rfm <= band.upperPeekMax) return "Slightly above usual range";
  return "Higher range";
};
