
import { HealthStatus } from "@/lib/utils";
import { CalculationResult } from "../types/calculator.types";

/**
 * Get status for daily steps based on count and age
 */
export const getStepsStatus = (steps: number, age: number): HealthStatus => {
  if (isNaN(steps) || steps < 0 || age <= 0) {
    return "neutral";
  }

  if (age >= 60) {
    if (steps >= 6000) return "optimal";
    return "warning";
  } else {
    if (steps >= 8000) return "optimal";
    return "warning";
  }
};

/**
 * Get steps with status assessment
 */
export const getStepsWithStatus = (steps: number, age: number): CalculationResult<number> => {
  const status = getStepsStatus(steps, age);
  return {
    value: steps,
    status: status,
    description: getStepsDescription(steps, age),
  };
};

/**
 * Get description for daily steps count based on age
 */
export const getStepsDescription = (steps: number, age: number): string => {
  if (age >= 60) {
    if (steps >= 6000) return "Right in the active range";
    if (steps >= 3000) return "Building momentum";
    return "Low-activity day, plenty of room to level up";
  } else {
    if (steps >= 10000) return "Very active day";
    if (steps >= 8000) return "Right in the active range";
    if (steps >= 5000) return "Building momentum";
    return "Low-activity day, plenty of room to level up";
  }
};
