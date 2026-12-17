
import { HealthStatus } from "@/lib/utils";
import { HeartRateInput, HeartRateZone, CalculationResult, KarvonenInput } from "../types/calculator.types";

// Maximum Heart Rate
export const calculateMHR = (age: number): number => {
  // Validation
  if (age <= 0) {
    throw new Error("Age must be a positive value");
  }
  
  // Age in years - updated to use Tanaka formula (Fix #4)
  return 208 - (0.7 * age); // Tanaka formula is more accurate than the old 220-age
};

// Target Heart Rate Zone
export const calculateTargetHeartRate = (
  age: number,
  intensity: 'moderate' | 'vigorous'
): HeartRateZone => {
  // Validation
  if (age <= 0) {
    throw new Error("Age must be a positive value");
  }
  
  const mhr = calculateMHR(age);
  
  if (intensity === 'moderate') {
    return {
      lower: Math.round(mhr * 0.5),
      upper: Math.round(mhr * 0.7)
    };
  } else {
    return {
      lower: Math.round(mhr * 0.7),
      upper: Math.round(mhr * 0.85)
    };
  }
};

// Karvonen Formula for Target Heart Rate
export const calculateKarvonenTHR = (
  input: KarvonenInput
): HeartRateZone => {
  const { age, restingHR, intensity } = input;
  
  // Validation
  if (age <= 0) {
    throw new Error("Age must be a positive value");
  }
  
  if (restingHR <= 0) {
    throw new Error("Resting heart rate must be a positive value");
  }
  
  // Updated to use Tanaka formula (Fix #4)
  const mhr = 208 - (0.7 * age);
  const hrReserve = mhr - restingHR;
  
  return {
    lower: Math.round(restingHR + (hrReserve * (intensity.lower / 100))),
    upper: Math.round(restingHR + (hrReserve * (intensity.upper / 100)))
  };
};

export const calculateKarvonenZones = (
  age: number,
  restingHR: number,
  intensity: "moderate" | "vigorous"
): HeartRateZone => {
  return calculateKarvonenTHR({
    age,
    restingHR,
    intensity:
      intensity === "moderate"
        ? { lower: 40, upper: 59 }
        : { lower: 60, upper: 89 },
  });
};

// Resting Heart Rate Status (no alarming "Tachycardia" label)
export const getRHRStatus = (rhr: number): HealthStatus => {
  if (isNaN(rhr) || rhr <= 0) {
    return "neutral";
  }

  if (rhr < 60) return "optimal"; // Common in fit people; mention dizziness/meds note in copy
  if (rhr <= 80) return "optimal"; // Typical resting rate
  if (rhr <= 100) return "warning"; // Upper normal resting rate
  return "risk"; // > 100 at true rest — worth rechecking / chatting with a clinician
};

export const getRHRWithStatus = (rhr: number): CalculationResult<number> => {
  return {
    value: rhr,
    status: getRHRStatus(rhr),
    description: getRHRDescription(rhr),
  };
};

export const getRHRDescription = (rhr: number): string => {
  if (rhr < 60)
    return "Under 60 bpm (common in fit people — if you feel dizzy, faint, or short of breath, talk to a clinician)";
  if (rhr <= 80) return "Typical resting rate (60–80 bpm)";
  if (rhr <= 100) return "Toward the higher end of the usual 60–100 range";
  return "Elevated resting rate (> 100 bpm at true rest — recheck after resting; caffeine, fever, stress, thyroid, anaemia, or meds can raise it)";
};
