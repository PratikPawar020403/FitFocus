import {
  cmToInches,
  inchesToCm,
  kgToLbs,
  lbsToKg,
} from "@/lib/utils";

export type UnitSystem = "metric" | "imperial";

export const LITER_TO_FL_OZ = 33.8140227;

export { kgToLbs, lbsToKg, cmToInches, inchesToCm };

export function litersToFlOz(liters: number): number {
  return liters * LITER_TO_FL_OZ;
}

export function flOzToLiters(flOz: number): number {
  return flOz / LITER_TO_FL_OZ;
}

export function mlToFlOz(ml: number): number {
  return (ml / 1000) * LITER_TO_FL_OZ;
}

export function cmToFeetInches(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cmToInches(cm));
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return { feet, inches };
}

export function formatHeightValue(
  cm: number,
  unitSystem: UnitSystem,
  decimals = 1
): string {
  if (unitSystem === "imperial") {
    const { feet, inches } = cmToFeetInches(cm);
    return `${feet} ft ${inches} in`;
  }
  return `${cm.toFixed(decimals)} cm`;
}

export function convertWeightForDisplay(
  kg: number,
  unitSystem: UnitSystem
): number {
  return unitSystem === "imperial" ? kgToLbs(kg) : kg;
}

export function convertWeightToMetric(
  value: number,
  unitSystem: UnitSystem
): number {
  return unitSystem === "imperial" ? lbsToKg(value) : value;
}

export function formatWeight(
  kg: number,
  unitSystem: UnitSystem,
  decimals = 1
): { numeric: number; valueText: string; unit: string; full: string } {
  const numeric = convertWeightForDisplay(kg, unitSystem);
  const unit = unitSystem === "imperial" ? "lb" : "kg";
  const valueText = numeric.toFixed(decimals);
  return { numeric, valueText, unit, full: `${valueText} ${unit}` };
}

export function convertLengthForDisplay(
  cm: number,
  unitSystem: UnitSystem
): number {
  return unitSystem === "imperial" ? cmToInches(cm) : cm;
}

export function convertLengthToMetric(
  value: number,
  unitSystem: UnitSystem
): number {
  return unitSystem === "imperial" ? inchesToCm(value) : value;
}

export function formatLength(
  cm: number,
  unitSystem: UnitSystem,
  decimals = 1
): { numeric: number; valueText: string; unit: string; full: string } {
  const numeric = convertLengthForDisplay(cm, unitSystem);
  const unit = unitSystem === "imperial" ? "in" : "cm";
  const valueText = numeric.toFixed(decimals);
  return { numeric, valueText, unit, full: `${valueText} ${unit}` };
}

export function convertWaterForDisplay(
  liters: number,
  unitSystem: UnitSystem
): number {
  return unitSystem === "imperial" ? litersToFlOz(liters) : liters;
}

export function formatWater(
  liters: number,
  unitSystem: UnitSystem
): { numeric: number; valueText: string; unit: string; full: string } {
  const numeric = convertWaterForDisplay(liters, unitSystem);
  const unit = unitSystem === "imperial" ? "fl oz" : "L";
  const valueText =
    unitSystem === "imperial"
      ? `${Math.round(numeric)}`
      : numeric.toFixed(1);
  return { numeric, valueText, unit, full: `${valueText} ${unit}` };
}
