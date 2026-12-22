import type { EthnicityBackground } from "@/utils/calculators/clinicalConfig";

// Type definitions for metrics and health data
export interface UserMetrics {
  bmi?: number;
  bmr?: number;
  bodyFatPercentage?: number;
  rfm?: number; // Relative Fat Mass
  idealWeight?: number;
  lbm?: number; // Lean Body Mass
  ffmi?: number; // Fat-Free Mass Index
  proteinRange?: {
    min: number;
    max: number;
    goal: string;
  };
  whr?: number; // Waist-to-Hip Ratio
  whtr?: number; // Waist-to-Height Ratio
  absi?: number; // A Body Shape Index
  bri?: number; // Body Roundness Index
  rawWaist?: number; // Waist circumference in cm
  frameSize?: string;
  bodySurface?: number;
  mhr?: number; // Maximum Heart Rate
  targetHeartRate?: { lower: number; upper: number }; // Target Heart Rate Zone
  restingHeartRate?: number; // Resting Heart Rate
  vo2max?: number; // Uth-Sorensen VO2max estimate
  bloodPressure?: {
    systolic: number;
    diastolic: number;
    category: string;
  };
  tdee?: number; // Total Daily Energy Expenditure
  calorieNeeds?: number;
  macroRatio?: {
    protein: number;
    carbs: number;
    fat: number;
  };
  waterIntake?: number;
  dailySteps?: number; // Daily Steps Count
  sleepEfficiency?: number; // Sleep Efficiency Percentage
  totalSleepHours?: number; // Total Sleep Time in hours
  wilksScore?: number; // Legacy sport score
  ipfGlScore?: number; // IPF GL Points sport score
  sbdTotal?: number; // Squat + Bench + Deadlift total in kg
  stressLevel?: number;
  sleepQuality?: number;
  lastUpdated?: number; // timestamp
  // New BMI-specific fields
  bmiImperial?: number; // BMI calculated using imperial units
  bmiStatus?: string; // Category label
  // Composite risk score field
  compositeRisk?: number; // Composite metabolic risk score
}

export interface UserProfile {
  age?: number;
  isUnder18?: boolean;
  adultConfirmed?: boolean;
  ethnicityBackground?: EthnicityBackground;
  gender?: 'male' | 'female' | 'other';
  weight?: number; // in kg
  weightImperial?: number; // in lb
  height?: number; // in cm
  heightImperial?: number; // in inches
  waist?: number; // legacy/general waist in cm
  waistNavy?: number; // U.S. Navy waist (navel for men, narrowest for women) in cm
  waistWho?: number; // WHO waist (midway between lowest rib and iliac crest) in cm
  hip?: number; // in cm
  neck?: number; // in cm
  wrist?: number; // in cm for frame size
  restingHR?: number; // Resting Heart Rate
  heartRateMethod?: 'mhr' | 'karvonen';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  timeInBedMinutes?: number;
  totalSleepMinutes?: number;
}

// Legacy storage keys to remove once on startup so stale disk data is never read
const LEGACY_KEYS = [
  'health-metrics-user-metrics',
  'health-metrics-user-profile',
  'current-health-session',
  'has-visited-dashboard',
];

function purgeLegacyStorageOnce(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const key of LEGACY_KEYS) {
      window.localStorage?.removeItem(key);
      window.sessionStorage?.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

purgeLegacyStorageOnce();

// In-memory-only store: survives client-side route navigation, resets on refresh / new tab / close
let memoryMetrics: UserMetrics = {};
let memoryProfile: UserProfile = {};
let lastFilledByPaste = false;

export const storage = {
  getMetrics(): UserMetrics {
    return { ...memoryMetrics };
  },

  saveMetrics(metrics: UserMetrics): void {
    memoryMetrics = {
      ...memoryMetrics,
      ...metrics,
      lastUpdated: Date.now(),
    };
    lastFilledByPaste = false;
  },

  saveMetric<K extends keyof UserMetrics>(key: K, value: UserMetrics[K]): void {
    memoryMetrics = {
      ...memoryMetrics,
      [key]: value,
      lastUpdated: Date.now(),
    };
    lastFilledByPaste = false;
  },

  setMetricsFromPaste(metrics: UserMetrics, profile: UserProfile): void {
    memoryMetrics = {
      ...metrics,
      lastUpdated: Date.now(),
    };
    memoryProfile = { ...profile };
    lastFilledByPaste = true;
  },

  wasLastFilledByPaste(): boolean {
    return lastFilledByPaste;
  },

  getProfile(): UserProfile {
    return { ...memoryProfile };
  },

  saveProfile(profile: UserProfile): void {
    memoryProfile = {
      ...memoryProfile,
      ...profile,
    };
  },

  clearAll(): void {
    memoryMetrics = {};
    memoryProfile = {};
    lastFilledByPaste = false;
  },
};
