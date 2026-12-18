import { UserMetrics, UserProfile } from "@/utils/storage";
import {
  formatHeightValue,
  formatLength,
  formatWater,
  formatWeight,
  UnitSystem,
} from "./units";

export function formatRecordedNumbersText(
  recordedMetrics: UserMetrics,
  recordedProfile: UserProfile,
  unitSystem: UnitSystem
): string {
  const lines: string[] = ["FitFocus numbers v1"];

  // Recorded inputs
  if (typeof recordedProfile.weight === "number") {
    lines.push(`weight: ${formatWeight(recordedProfile.weight, unitSystem).full}`);
  }
  if (typeof recordedProfile.height === "number") {
    lines.push(`height: ${formatHeightValue(recordedProfile.height, unitSystem)}`);
  }
  if (typeof recordedProfile.waistWho === "number") {
    lines.push(`waist_who: ${formatLength(recordedProfile.waistWho, unitSystem).full}`);
  }
  if (typeof recordedProfile.waistNavy === "number") {
    lines.push(`waist_navy: ${formatLength(recordedProfile.waistNavy, unitSystem).full}`);
  }
  if (typeof recordedProfile.hip === "number") {
    lines.push(`hip: ${formatLength(recordedProfile.hip, unitSystem).full}`);
  }
  if (typeof recordedProfile.neck === "number") {
    lines.push(`neck: ${formatLength(recordedProfile.neck, unitSystem).full}`);
  }
  if (typeof recordedProfile.age === "number") {
    lines.push(`age: ${Math.round(recordedProfile.age)} years`);
  }
  if (recordedProfile.gender) {
    lines.push(`sex: ${recordedProfile.gender}`);
  }
  if (recordedProfile.activityLevel) {
    lines.push(`activity_level: ${recordedProfile.activityLevel}`);
  }
  if (typeof recordedProfile.timeInBedMinutes === "number") {
    lines.push(`time_in_bed: ${Math.round(recordedProfile.timeInBedMinutes)} min`);
  }
  if (typeof recordedProfile.totalSleepMinutes === "number") {
    lines.push(`total_sleep: ${Math.round(recordedProfile.totalSleepMinutes)} min`);
  }

  // Recorded calculated outputs
  if (typeof recordedMetrics.bmi === "number") {
    lines.push(`bmi: ${recordedMetrics.bmi.toFixed(1)} kg/m²`);
  }
  if (typeof recordedMetrics.bodyFatPercentage === "number") {
    lines.push(`body_fat_navy: ${recordedMetrics.bodyFatPercentage.toFixed(1)} %`);
  }
  if (typeof recordedMetrics.rfm === "number") {
    lines.push(`rfm: ${recordedMetrics.rfm.toFixed(1)} %`);
  }
  if (typeof recordedMetrics.whr === "number") {
    lines.push(`whr: ${recordedMetrics.whr.toFixed(2)} ratio`);
  }
  if (typeof recordedMetrics.whtr === "number") {
    lines.push(`whtr: ${recordedMetrics.whtr.toFixed(2)} ratio`);
  }
  if (typeof recordedMetrics.absi === "number") {
    lines.push(`absi: ${recordedMetrics.absi.toFixed(4)} index`);
  }
  if (typeof recordedMetrics.bri === "number") {
    lines.push(`bri: ${recordedMetrics.bri.toFixed(2)} index`);
  }
  if (typeof recordedMetrics.restingHeartRate === "number") {
    lines.push(`resting_hr: ${Math.round(recordedMetrics.restingHeartRate)} bpm`);
  }
  if (typeof recordedMetrics.mhr === "number") {
    lines.push(`max_hr: ${Math.round(recordedMetrics.mhr)} bpm`);
  }
  if (recordedMetrics.targetHeartRate) {
    lines.push(
      `target_hr: ${Math.round(recordedMetrics.targetHeartRate.lower)}-${Math.round(
        recordedMetrics.targetHeartRate.upper
      )} bpm`
    );
  }
  if (recordedMetrics.bloodPressure) {
    lines.push(
      `blood_pressure: ${Math.round(recordedMetrics.bloodPressure.systolic)}/${Math.round(
        recordedMetrics.bloodPressure.diastolic
      )} mmHg`
    );
  }
  if (typeof recordedMetrics.vo2max === "number") {
    lines.push(`vo2max: ${recordedMetrics.vo2max.toFixed(1)} mL/kg/min`);
  }
  if (typeof recordedMetrics.bmr === "number") {
    lines.push(`bmr: ${Math.round(recordedMetrics.bmr)} kcal`);
  }
  if (typeof recordedMetrics.tdee === "number") {
    lines.push(`tdee: ${Math.round(recordedMetrics.tdee)} kcal`);
  }
  if (typeof recordedMetrics.lbm === "number") {
    lines.push(`lean_mass: ${formatWeight(recordedMetrics.lbm, unitSystem).full}`);
  }
  if (recordedMetrics.proteinRange) {
    lines.push(
      `protein: ${recordedMetrics.proteinRange.min}-${recordedMetrics.proteinRange.max} g/day`
    );
  }
  if (typeof recordedMetrics.waterIntake === "number") {
    lines.push(`water: ${formatWater(recordedMetrics.waterIntake, unitSystem).full}`);
  }
  if (typeof recordedMetrics.dailySteps === "number") {
    lines.push(`steps: ${Math.round(recordedMetrics.dailySteps)} steps/day`);
  }
  if (typeof recordedMetrics.sleepEfficiency === "number") {
    lines.push(`sleep_efficiency: ${recordedMetrics.sleepEfficiency.toFixed(1)} %`);
  }
  const sportScore = recordedMetrics.ipfGlScore ?? recordedMetrics.wilksScore;
  if (typeof sportScore === "number") {
    lines.push(`ipf_gl: ${sportScore.toFixed(2)} points`);
  }

  lines.push("Estimates only. Keep this somewhere private.");
  return lines.join("\n");
}
