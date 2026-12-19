export interface NumericLimit {
  min: number;
  max: number;
}

/**
 * Single source of truth for per-calculator numeric input limits.
 * Preserves exact differences between calculators (never flattened).
 */
export const INPUT_LIMITS = {
  bmi: {
    weight: { min: 30, max: 250 },
    height: { min: 100, max: 250 },
  },
  bmr: {
    weight: { min: 30, max: 250 },
    height: { min: 100, max: 250 },
    age: { min: 10, max: 100 },
  },
  tdee: {
    weight: { min: 30, max: 250 },
    height: { min: 100, max: 250 },
    age: { min: 10, max: 100 },
  },
  bodyFat: {
    height: { min: 100, max: 250 },
    weight: { min: 30, max: 250 },
    neck: { min: 20, max: 60 },
    waist: { min: 40, max: 200 },
    hip: { min: 50, max: 200 },
  },
  waistRatios: {
    waist: { min: 40, max: 200 },
    hip: { min: 40, max: 200 },
    height: { min: 100, max: 250 },
    weight: { min: 30, max: 300 },
    age: { min: 18, max: 120 },
  },
  waterIntake: {
    weight: { min: 20, max: 200 },
  },
  dailySteps: {
    steps: { min: 0, max: 20000 },
    age: { min: 1, max: 100 },
  },
  heartRate: {
    age: { min: 10, max: 100 },
    restingHR: { min: 30, max: 130 },
  },
  vo2max: {
    age: { min: 18, max: 100 },
    restingHR: { min: 35, max: 130 },
  },
  bloodPressure: {
    systolic: { min: 70, max: 250 },
    diastolic: { min: 40, max: 150 },
  },
  proteinLeanMass: {
    weight: { min: 30, max: 250 },
    height: { min: 100, max: 250 },
    bodyFat: { min: 3, max: 65 },
  },
  sleepEfficiency: {
    timeInBedMinutes: { min: 60, max: 1440 },
    totalSleepMinutes: { min: 0, max: 1440 },
  },
  wilks: {
    weight: { min: 40, max: 200 },
    lift: { min: 0, max: 500 },
    total: { min: 0, max: 1000 },
  },
} as const;

export function inRange(value: number, limit: NumericLimit): boolean {
  return Number.isFinite(value) && value >= limit.min && value <= limit.max;
}
