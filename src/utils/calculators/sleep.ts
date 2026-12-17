
import { SleepEfficiencyInput, CalculationResult } from "../types/calculator.types";
import { HealthStatus, formatTime } from "@/lib/utils";

/**
 * Calculate sleep efficiency percentage
 * Formula: (Total Sleep Time ÷ Total Time in Bed) × 100
 */
export const calculateSleepEfficiency = (
  { totalSleepTimeMinutes, totalTimeInBedMinutes }: SleepEfficiencyInput
): number => {
  if (totalTimeInBedMinutes === 0) {
    throw new Error("Total time in bed cannot be zero");
  }
  
  const efficiency = (totalSleepTimeMinutes / totalTimeInBedMinutes) * 100;
  return Math.round(efficiency * 10) / 10; // Round to 1 decimal place
};

/**
 * Get status for sleep efficiency percentage
 */
export const getSleepEfficiencyStatus = (efficiency: number): HealthStatus => {
  if (efficiency >= 85) return "optimal";
  return "warning";
};

/**
 * Calculate sleep efficiency with status
 */
export const calculateSleepEfficiencyWithStatus = (
  data: SleepEfficiencyInput
): CalculationResult<number> => {
  const efficiency = calculateSleepEfficiency(data);
  const status = getSleepEfficiencyStatus(efficiency);

  return {
    value: efficiency,
    status: status,
    description: getSleepEfficiencyDescription(efficiency),
  };
};

/**
 * Get description for sleep efficiency
 */
export const getSleepEfficiencyDescription = (efficiency: number): string => {
  if (efficiency >= 85) return "In the usual range (≥ 85%)";
  if (efficiency >= 75) return "Fair (75–84%)";
  return "Lower efficiency (< 75%) — check total sleep time too";
};

export const getTotalSleepAssessment = (
  totalSleepMinutes: number,
  age: number = 30
): { hours: number; targetText: string; inRange: boolean } => {
  const hours = Math.round((totalSleepMinutes / 60) * 10) / 10;
  const isOlderAdult = age >= 65;
  const minH = 7;
  const maxH = isOlderAdult ? 8 : 9;
  return {
    hours,
    targetText: isOlderAdult
      ? "7–8 h typical for adults 65+"
      : "7–9 h typical for adults 18–64",
    inRange: hours >= minH && hours <= maxH,
  };
};
