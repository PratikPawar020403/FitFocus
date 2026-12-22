import { UserMetrics, UserProfile } from "@/utils/storage";
import { calculateBMI, calculateRFM } from "./bodyComposition";
import { calculateBMR, calculateTDEE } from "./metabolism";
import { calculateWaterIntake } from "./hydration";
import { calculateSleepEfficiency } from "./sleep";
import { calculateWHR } from "./waistRatios/whr";
import { calculateWHtR } from "./waistRatios/whtr";
import { calculateABSI } from "./waistRatios/absi";
import { calculateBRI } from "./waistRatios/bri";
import {
  calculateProteinAndLeanMass,
  ProteinGoal,
} from "./clinicalExplorers";
import { isLowWeightOrLowFat, isUnder18Age } from "./safetyGuards";

export interface WhatIfOverrides {
  weightKg?: number;
  waistWhoCm?: number;
  dailySteps?: number;
  sleepHours?: number;
}

export interface SliderAvailability {
  showWeight: boolean;
  showWaist: boolean;
  showSteps: boolean;
  showSleep: boolean;
  hasAnySlider: boolean;
  weightRange: { min: number; max: number; step: number; recorded: number } | null;
  waistRange: { min: number; max: number; step: number; recorded: number } | null;
  stepsRange: { min: number; max: number; step: number; recorded: number } | null;
  sleepRange: { min: number; max: number; step: number; recorded: number } | null;
}

export interface EffectiveDashboardState {
  effectiveMetrics: UserMetrics;
  effectiveProfile: UserProfile;
  changedKeys: Set<keyof UserMetrics>;
  hasAnyChange: boolean;
  exploredLowWeightGuard: boolean;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function getPlaygroundSliderAvailability(
  recordedMetrics: UserMetrics,
  recordedProfile: UserProfile
): SliderAvailability {
  const isUnder18 =
    Boolean(recordedProfile.isUnder18) || isUnder18Age(recordedProfile.age);
  const alreadyLowGuard = isLowWeightOrLowFat(recordedMetrics, recordedProfile);

  const hasWeightMetric = Boolean(
    typeof recordedMetrics.bmi === "number" ||
      typeof recordedMetrics.bmr === "number" ||
      typeof recordedMetrics.tdee === "number" ||
      typeof recordedMetrics.waterIntake === "number" ||
      recordedMetrics.proteinRange !== undefined
  );
  const showWeight =
    !isUnder18 &&
    !alreadyLowGuard &&
    hasWeightMetric &&
    typeof recordedProfile.weight === "number" &&
    recordedProfile.weight > 0;

  const hasWaistMetric = Boolean(
    typeof recordedMetrics.whtr === "number" ||
      typeof recordedMetrics.whr === "number" ||
      typeof recordedMetrics.absi === "number" ||
      typeof recordedMetrics.bri === "number" ||
      typeof recordedMetrics.rfm === "number"
  );
  const showWaist =
    !isUnder18 &&
    !alreadyLowGuard &&
    hasWaistMetric &&
    typeof recordedProfile.waistWho === "number" &&
    recordedProfile.waistWho > 0;

  const showSteps =
    typeof recordedMetrics.dailySteps === "number" &&
    typeof recordedProfile.age === "number" &&
    recordedProfile.age > 0;

  const showSleep =
    typeof recordedMetrics.sleepEfficiency === "number" &&
    typeof recordedProfile.timeInBedMinutes === "number" &&
    recordedProfile.timeInBedMinutes > 0 &&
    typeof recordedProfile.totalSleepMinutes === "number" &&
    recordedProfile.totalSleepMinutes >= 0;

  const weightRange = showWeight
    ? (() => {
        const rec = round1(recordedProfile.weight!);
        const delta = Math.max(2, round1(rec * 0.1));
        return {
          min: Math.max(40, round1(rec - delta)),
          max: Math.min(250, round1(rec + delta)),
          step: 0.5,
          recorded: rec,
        };
      })()
    : null;

  const waistRange = showWaist
    ? (() => {
        const rec = round1(recordedProfile.waistWho!);
        const delta = Math.max(2, round1(rec * 0.1));
        return {
          min: Math.max(45, round1(rec - delta)),
          max: Math.min(200, round1(rec + delta)),
          step: 0.5,
          recorded: rec,
        };
      })()
    : null;

  const stepsRange = showSteps
    ? (() => {
        const rec = Math.round(recordedMetrics.dailySteps!);
        const min = Math.max(500, Math.min(2000, Math.round((rec * 0.5) / 500) * 500));
        const max = Math.min(25000, Math.max(12000, Math.round((rec * 1.5) / 500) * 500));
        return {
          min,
          max,
          step: 500,
          recorded: rec,
        };
      })()
    : null;

  const sleepRange = showSleep
    ? (() => {
        const bedHours = recordedProfile.timeInBedMinutes! / 60;
        const rec = round1(recordedProfile.totalSleepMinutes! / 60);
        const min = Math.max(2, round1(Math.max(bedHours * 0.4, rec - 1.5)));
        const max = round1(bedHours);
        return {
          min: Math.min(min, rec),
          max: Math.max(max, rec),
          step: 0.5,
          recorded: rec,
        };
      })()
    : null;

  return {
    showWeight,
    showWaist,
    showSteps,
    showSleep,
    hasAnySlider: showWeight || showWaist || showSteps || showSleep,
    weightRange,
    waistRange,
    stepsRange,
    sleepRange,
  };
}

/**
 * IMPORTANT: Always keep "Copy my numbers" and export features reading from
 * RECORDED storage metrics/profile only — NEVER export or copy the simulated
 * `effectiveMetrics` / `effectiveProfile` returned by this helper.
 */
export function computeEffectiveDashboardState(
  recordedMetrics: UserMetrics,
  recordedProfile: UserProfile,
  overrides: WhatIfOverrides
): EffectiveDashboardState {
  const effectiveProfile: UserProfile = { ...recordedProfile };
  const effectiveMetrics: UserMetrics = { ...recordedMetrics };
  const changedKeys = new Set<keyof UserMetrics>();

  const weightChanged =
    typeof overrides.weightKg === "number" &&
    typeof recordedProfile.weight === "number" &&
    Math.abs(overrides.weightKg - recordedProfile.weight) > 0.01;

  const waistChanged =
    typeof overrides.waistWhoCm === "number" &&
    typeof recordedProfile.waistWho === "number" &&
    Math.abs(overrides.waistWhoCm - recordedProfile.waistWho) > 0.01;

  const stepsChanged =
    typeof overrides.dailySteps === "number" &&
    typeof recordedMetrics.dailySteps === "number" &&
    Math.round(overrides.dailySteps) !== Math.round(recordedMetrics.dailySteps);

  const sleepChanged =
    typeof overrides.sleepHours === "number" &&
    typeof recordedProfile.totalSleepMinutes === "number" &&
    typeof recordedProfile.timeInBedMinutes === "number" &&
    recordedProfile.timeInBedMinutes > 0 &&
    Math.abs(overrides.sleepHours * 60 - recordedProfile.totalSleepMinutes) >= 1;

  if (weightChanged) {
    effectiveProfile.weight = overrides.weightKg;
  }
  if (waistChanged) {
    effectiveProfile.waistWho = overrides.waistWhoCm;
  }

  const w = effectiveProfile.weight;
  const h = effectiveProfile.height;
  const waistWho = effectiveProfile.waistWho;
  const hip = effectiveProfile.hip;
  const age = effectiveProfile.age;
  const gender =
    effectiveProfile.gender === "male" || effectiveProfile.gender === "female"
      ? effectiveProfile.gender
      : undefined;

  // Weight-dependent recalculations (only for already-recorded metrics)
  if (weightChanged && typeof w === "number" && w > 0) {
    if (typeof recordedMetrics.bmi === "number" && typeof h === "number" && h > 0) {
      effectiveMetrics.bmi = round1(calculateBMI({ weight: w, height: h }));
      changedKeys.add("bmi");
    }

    if (
      (typeof recordedMetrics.bmr === "number" ||
        typeof recordedMetrics.tdee === "number") &&
      typeof h === "number" &&
      h > 0 &&
      typeof age === "number" &&
      age > 0 &&
      gender
    ) {
      const nextBmr = Math.round(calculateBMR({ weight: w, height: h, age, gender }));
      if (typeof recordedMetrics.bmr === "number") {
        effectiveMetrics.bmr = nextBmr;
        changedKeys.add("bmr");
      }
      if (typeof recordedMetrics.tdee === "number") {
        const act = effectiveProfile.activityLevel ?? "moderate";
        effectiveMetrics.tdee = Math.round(
          calculateTDEE({ bmr: nextBmr, activityLevel: act })
        );
        changedKeys.add("tdee");
      }
    }

    if (typeof recordedMetrics.waterIntake === "number") {
      effectiveMetrics.waterIntake = calculateWaterIntake(w);
      changedKeys.add("waterIntake");
    }

    if (
      (recordedMetrics.proteinRange !== undefined ||
        typeof recordedMetrics.lbm === "number") &&
      typeof h === "number" &&
      h > 0
    ) {
      const goalLabel = recordedMetrics.proteinRange?.goal ?? "";
      const goal: ProteinGoal = goalLabel.includes("Resistance")
        ? "resistance"
        : goalLabel.includes("Older")
          ? "older-adult"
          : "baseline";
      const res = calculateProteinAndLeanMass({
        weightKg: w,
        heightCm: h,
        bodyFatPct: recordedMetrics.bodyFatPercentage ?? null,
        goal,
      });
      if (recordedMetrics.proteinRange !== undefined) {
        effectiveMetrics.proteinRange = {
          min: res.proteinMinG,
          max: res.proteinMaxG,
          goal: res.goalLabel,
        };
        changedKeys.add("proteinRange");
      }
      if (typeof recordedMetrics.lbm === "number" && res.leanBodyMassKg !== null) {
        effectiveMetrics.lbm = res.leanBodyMassKg;
        changedKeys.add("lbm");
      }
    }
  }

  // Waist (WHO)-dependent recalculations (Navy bodyFatPercentage stays untouched)
  if (waistChanged && typeof waistWho === "number" && waistWho > 0) {
    if (typeof recordedMetrics.whtr === "number" && typeof h === "number" && h > 0) {
      effectiveMetrics.whtr = calculateWHtR({ waist: waistWho, height: h });
      changedKeys.add("whtr");
    }
    if (typeof recordedMetrics.whr === "number" && typeof hip === "number" && hip > 0) {
      effectiveMetrics.whr = calculateWHR({ waist: waistWho, hip });
      changedKeys.add("whr");
    }
    if (typeof recordedMetrics.bri === "number" && typeof h === "number" && h > 0) {
      effectiveMetrics.bri = calculateBRI({ waist: waistWho, height: h });
      changedKeys.add("bri");
    }
    if (
      typeof recordedMetrics.rfm === "number" &&
      typeof h === "number" &&
      h > 0 &&
      gender
    ) {
      effectiveMetrics.rfm = calculateRFM({ height: h, waist: waistWho, gender });
      changedKeys.add("rfm");
    }
  }

  // ABSI depends on BOTH weight and waistWho
  if (
    (weightChanged || waistChanged) &&
    typeof recordedMetrics.absi === "number" &&
    typeof waistWho === "number" &&
    waistWho > 0 &&
    typeof w === "number" &&
    w > 0 &&
    typeof h === "number" &&
    h > 0
  ) {
    effectiveMetrics.absi = calculateABSI({
      waist: waistWho,
      weight: w,
      height: h,
      gender,
      age,
    });
    changedKeys.add("absi");
  }

  if (stepsChanged && typeof overrides.dailySteps === "number") {
    effectiveMetrics.dailySteps = Math.round(overrides.dailySteps);
    changedKeys.add("dailySteps");
  }

  if (
    sleepChanged &&
    typeof overrides.sleepHours === "number" &&
    typeof recordedProfile.timeInBedMinutes === "number"
  ) {
    const sleepMins = Math.min(
      recordedProfile.timeInBedMinutes,
      Math.max(0, Math.round(overrides.sleepHours * 60))
    );
    effectiveProfile.totalSleepMinutes = sleepMins;
    effectiveMetrics.totalSleepHours = round1(sleepMins / 60);
    effectiveMetrics.sleepEfficiency = calculateSleepEfficiency({
      totalSleepTimeMinutes: sleepMins,
      totalTimeInBedMinutes: recordedProfile.timeInBedMinutes,
    });
    changedKeys.add("sleepEfficiency");
  }

  const hasAnyChange =
    weightChanged || waistChanged || stepsChanged || sleepChanged;

  const exploredLowWeightGuard =
    hasAnyChange && isLowWeightOrLowFat(effectiveMetrics, effectiveProfile);

  return {
    effectiveMetrics,
    effectiveProfile,
    changedKeys,
    hasAnyChange,
    exploredLowWeightGuard,
  };
}

export interface WhatMovedItem {
  key: keyof UserMetrics;
  label: string;
  recordedText: string;
  effectiveText: string;
  deltaText: string;
}

import {
  convertWaterForDisplay,
  convertWeightForDisplay,
  UnitSystem,
} from "./units";

export function getWhatMovedList(
  recordedMetrics: UserMetrics,
  effectiveMetrics: UserMetrics,
  changedKeys: Set<keyof UserMetrics>,
  unitSystem: UnitSystem = "metric"
): WhatMovedItem[] {
  if (changedKeys.size === 0) return [];

  const items: WhatMovedItem[] = [];
  const pushNumeric = (
    key: keyof UserMetrics,
    label: string,
    decimals: number,
    unit: string = "",
    transform: (v: number) => number = (v) => v
  ) => {
    if (!changedKeys.has(key)) return;
    const recRaw = recordedMetrics[key];
    const effRaw = effectiveMetrics[key];
    if (typeof recRaw !== "number" || typeof effRaw !== "number") return;
    const rec = transform(recRaw);
    const eff = transform(effRaw);
    const diff = eff - rec;
    const sign = diff > 0 ? "+" : diff < 0 ? "−" : "";
    const fmt = (v: number) =>
      decimals === 0 ? Math.round(v).toLocaleString() : v.toFixed(decimals);
    const suffix = unit ? ` ${unit}` : "";
    items.push({
      key,
      label,
      recordedText: fmt(rec),
      effectiveText: `${fmt(eff)}${suffix}`,
      deltaText: `${sign}${fmt(Math.abs(diff))}${suffix}`,
    });
  };

  pushNumeric("bmi", "BMI", 1);
  pushNumeric("whtr", "WHtR", 2);
  pushNumeric("whr", "WHR", 2);
  pushNumeric("rfm", "RFM", 1, "%");
  pushNumeric("bri", "BRI", 2);
  pushNumeric("absi", "ABSI", 4);
  pushNumeric("bmr", "BMR", 0, "kcal");
  pushNumeric("tdee", "TDEE", 0, "kcal");
  pushNumeric(
    "lbm",
    "Lean Mass",
    1,
    unitSystem === "imperial" ? "lb" : "kg",
    (v) => convertWeightForDisplay(v, unitSystem)
  );
  pushNumeric(
    "waterIntake",
    "Water",
    unitSystem === "imperial" ? 0 : 1,
    unitSystem === "imperial" ? "fl oz" : "L",
    (v) => convertWaterForDisplay(v, unitSystem)
  );
  pushNumeric("dailySteps", "Steps", 0);
  pushNumeric("sleepEfficiency", "Sleep", 1, "%");

  if (
    changedKeys.has("proteinRange") &&
    recordedMetrics.proteinRange &&
    effectiveMetrics.proteinRange
  ) {
    items.push({
      key: "proteinRange",
      label: "Protein",
      recordedText: `${recordedMetrics.proteinRange.min}–${recordedMetrics.proteinRange.max}`,
      effectiveText: `${effectiveMetrics.proteinRange.min}–${effectiveMetrics.proteinRange.max} g`,
      deltaText: `${effectiveMetrics.proteinRange.min - recordedMetrics.proteinRange.min >= 0 ? "+" : "−"}${Math.abs(effectiveMetrics.proteinRange.min - recordedMetrics.proteinRange.min)} g`,
    });
  }

  return items;
}
