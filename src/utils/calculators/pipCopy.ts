import { HealthStatus } from "@/lib/utils";
import { UserMetrics, UserProfile } from "@/utils/storage";
import {
  CLINICAL_STATUS_META,
  CLINICAL_THRESHOLDS,
} from "./clinicalConfig";
import {
  getBMIStatus,
  getBodyFatStatus,
  getRFMStatus,
} from "./bodyComposition";
import { getWHRStatus } from "./waistRatios/whr";
import { getWHtRStatus } from "./waistRatios/whtr";
import { getRHRStatus } from "./fitness";
import { evaluateBloodPressure } from "./clinicalExplorers";
import { getStepsStatus } from "./activity";
import { getSleepEfficiencyStatus } from "./sleep";
import { isLowWeightOrLowFat, isUnder18Age } from "./safetyGuards";

export type PipLineResult = {
  lead?: string;
  body: string;
} | null;

export const PIP_HERO_LINES = {
  exploring:
    "Just exploring: here's how your numbers move together when you try different inputs.",
  under18OrUnconfirmed:
    "These adult ranges aren't tuned for under-18s yet — take them lightly and check with a clinician if needed.",
  lowWeight:
    "There's no need to push these numbers lower. Talking to a clinician or someone you trust can help.",
  mixedWithClinicianChat:
    "Some numbers sit in the usual range, while one or two are worth a chat with a clinician. Estimates are just a starting point.",
  allClinicianChat:
    "A few recorded numbers sit outside the usual range and may be worth a clinician chat. Context always comes first.",
  bmiUsualWaistPeek:
    "Your weight sits in the usual range for your height, while your waist is worth a peek. Checking both gives a fuller picture.",
  bmiPeekWaistUsual:
    "Your waist sits in the usual range even though BMI is a little higher. Muscle or frame size can nudge BMI up.",
  bmiLowWaistUsual:
    "Your BMI is below the usual range, which isn't something to chase lower. Talking to a clinician or someone you trust can help.",
  steadyAndPeek:
    "Most of your numbers look steady, with one or two worth getting curious about. Everyday habits matter most.",
  allUsual:
    "Your recorded numbers sit right in their usual ranges. Keep doing what feels sustainable — these are guides, not grades.",
  trackedOnly:
    "These estimates give you a calm snapshot to explore at your own pace. Add more tools whenever you're curious.",
} as const;

export const PIP_CARDIO_LINES = {
  clinicianChat:
    "One of your heart or blood pressure readings sits in the range worth a chat with a clinician. A single reading can shift with stress, caffeine, or activity, so rechecking at rest helps.",
  worthAPeek:
    "Your resting rate or blood pressure is slightly outside the typical band — worth keeping an eye on across a few calm mornings. If you can chat comfortably while walking, you're likely in an easy zone.",
  inUsualRange:
    "Your heart and blood pressure numbers sit in their usual resting range. My heart-zone tip: if you can talk easily while moving, you're right in a steady aerobic pace.",
  trackedOnly:
    "Your heart rate zones are estimates based on your age — real days wobble, and that's completely normal. Use perceived effort alongside the numbers.",
} as const;

export const PIP_METABOLIC_LINES = {
  lowWeight:
    "Energy estimates are just rough guideposts, and there's no reason to aim for a deficit here. Nourishing meals and steady rest come first.",
  hasTdee:
    "Most of your day's energy goes simply to keeping your body running at rest. These are estimates within roughly ±10%, so real days naturally wobble.",
  bmrOrOtherOnly:
    "Your resting energy and protein estimates are a starting point, not a rigid rule. Appetite, sleep, and daily movement all shift what your body needs.",
} as const;

export const PIP_LIFESTYLE_LINES = {
  stepsAndSleepUsual:
    "Your daily movement and sleep efficiency both sit in their usual ranges. Consistent routines like these quietly support everything else on this page.",
  stepsWorthAPeek:
    "A few extra minutes of walking — even one short stroll — can nudge your daily steps toward your age-based target. Every bit of movement counts.",
  sleepWorthAPeek:
    "Your sleep efficiency is a little below the 85% mark, which can happen when time in bed includes restless patches. A steady wind-down routine can help.",
  usualGeneral:
    "Your recorded daily habits look steady and supportive. Small, repeatable routines matter far more than chasing a perfect score.",
  trackedOnly:
    "Hydration and strength scores are tracked here as personal reference points rather than health verdicts. Keep what helps you feel good.",
} as const;

export function getHeroPipLine(
  metrics: UserMetrics,
  profile: UserProfile = {},
  isExploring: boolean = false
): PipLineResult {
  const hasAny =
    Object.keys(metrics).some((k) => k !== "lastUpdated" && (metrics as Record<string, unknown>)[k] !== undefined);
  if (!hasAny) return null;

  if (isExploring) {
    return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.exploring };
  }

  if (profile.isUnder18 || isUnder18Age(profile.age)) {
    return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.under18OrUnconfirmed };
  }

  if (isLowWeightOrLowFat(metrics, profile)) {
    return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.lowWeight };
  }

  const statuses: HealthStatus[] = [];
  const bg = profile.ethnicityBackground ?? "general";

  if (typeof metrics.bmi === "number") statuses.push(getBMIStatus(metrics.bmi, bg));
  if (typeof metrics.bodyFatPercentage === "number" && profile.gender) {
    statuses.push(getBodyFatStatus(metrics.bodyFatPercentage, profile.gender, profile.age));
  }
  if (typeof metrics.rfm === "number" && profile.gender) {
    statuses.push(getRFMStatus(metrics.rfm, profile.gender, profile.age));
  }
  if (typeof metrics.whr === "number" && profile.gender) {
    statuses.push(getWHRStatus(metrics.whr, profile.gender));
  }
  if (typeof metrics.whtr === "number") statuses.push(getWHtRStatus(metrics.whtr));
  if (typeof metrics.restingHeartRate === "number") {
    statuses.push(getRHRStatus(metrics.restingHeartRate));
  }
  if (metrics.bloodPressure) {
    statuses.push(
      evaluateBloodPressure(
        metrics.bloodPressure.systolic,
        metrics.bloodPressure.diastolic
      ).status
    );
  }
  if (typeof metrics.dailySteps === "number" && typeof profile.age === "number") {
    statuses.push(getStepsStatus(metrics.dailySteps, profile.age));
  }
  if (typeof metrics.sleepEfficiency === "number") {
    statuses.push(getSleepEfficiencyStatus(metrics.sleepEfficiency));
  }

  const hasRisk = statuses.includes("risk");
  const hasOptimal = statuses.includes("optimal");
  const hasWarning = statuses.includes("warning");

  if (hasRisk) {
    return {
      lead: "Hi, I'm Pip.",
      body: hasOptimal
        ? PIP_HERO_LINES.mixedWithClinicianChat
        : PIP_HERO_LINES.allClinicianChat,
    };
  }

  if (typeof metrics.bmi === "number" && typeof metrics.whtr === "number") {
    const bmiStatus = getBMIStatus(metrics.bmi, bg);
    const whtrStatus = getWHtRStatus(metrics.whtr);
    if (bmiStatus === "optimal" && whtrStatus !== "optimal") {
      return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.bmiUsualWaistPeek };
    }
    if (bmiStatus !== "optimal" && whtrStatus === "optimal") {
      return {
        lead: "Hi, I'm Pip.",
        body:
          metrics.bmi < 18.5
            ? PIP_HERO_LINES.bmiLowWaistUsual
            : PIP_HERO_LINES.bmiPeekWaistUsual,
      };
    }
  }

  if (hasWarning) {
    return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.steadyAndPeek };
  }

  if (hasOptimal) {
    return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.allUsual };
  }

  return { lead: "Hi, I'm Pip.", body: PIP_HERO_LINES.trackedOnly };
}

export function getCardioPipLine(metrics: UserMetrics): PipLineResult {
  const hasCardio = Boolean(
    metrics.restingHeartRate ||
      metrics.mhr ||
      metrics.targetHeartRate ||
      metrics.bloodPressure ||
      metrics.vo2max
  );
  if (!hasCardio) return null;

  const statuses: HealthStatus[] = [];
  if (typeof metrics.restingHeartRate === "number") {
    statuses.push(getRHRStatus(metrics.restingHeartRate));
  }
  if (metrics.bloodPressure) {
    statuses.push(
      evaluateBloodPressure(
        metrics.bloodPressure.systolic,
        metrics.bloodPressure.diastolic
      ).status
    );
  }

  if (statuses.includes("risk")) {
    return { body: PIP_CARDIO_LINES.clinicianChat };
  }
  if (statuses.includes("warning")) {
    return { body: PIP_CARDIO_LINES.worthAPeek };
  }
  if (statuses.includes("optimal")) {
    return { body: PIP_CARDIO_LINES.inUsualRange };
  }
  return { body: PIP_CARDIO_LINES.trackedOnly };
}

export function getMetabolicPipLine(
  metrics: UserMetrics,
  profile: UserProfile = {}
): PipLineResult {
  const hasMetabolic = Boolean(
    metrics.bmr || metrics.tdee || metrics.lbm || metrics.proteinRange
  );
  if (!hasMetabolic) return null;

  if (isLowWeightOrLowFat(metrics, profile)) {
    return { body: PIP_METABOLIC_LINES.lowWeight };
  }

  if (typeof metrics.tdee === "number") {
    return { body: PIP_METABOLIC_LINES.hasTdee };
  }

  return { body: PIP_METABOLIC_LINES.bmrOrOtherOnly };
}

export function getLifestylePipLine(
  metrics: UserMetrics,
  profile: UserProfile = {}
): PipLineResult {
  const hasSteps =
    typeof metrics.dailySteps === "number" && typeof profile.age === "number";
  const hasSleep = typeof metrics.sleepEfficiency === "number";
  const hasSport = Boolean(metrics.ipfGlScore ?? metrics.wilksScore);
  const hasLifestyle = Boolean(
    metrics.waterIntake || hasSteps || hasSleep || hasSport
  );
  if (!hasLifestyle) return null;

  const stepsStatus: HealthStatus | null = hasSteps
    ? getStepsStatus(metrics.dailySteps!, profile.age!)
    : null;
  const sleepStatus: HealthStatus | null = hasSleep
    ? getSleepEfficiencyStatus(metrics.sleepEfficiency!)
    : null;

  if (stepsStatus === "optimal" && sleepStatus === "optimal") {
    return { body: PIP_LIFESTYLE_LINES.stepsAndSleepUsual };
  }
  if (stepsStatus && stepsStatus !== "optimal") {
    return { body: PIP_LIFESTYLE_LINES.stepsWorthAPeek };
  }
  if (sleepStatus && sleepStatus !== "optimal") {
    return { body: PIP_LIFESTYLE_LINES.sleepWorthAPeek };
  }
  if (stepsStatus === "optimal" || sleepStatus === "optimal") {
    return { body: PIP_LIFESTYLE_LINES.usualGeneral };
  }
  return { body: PIP_LIFESTYLE_LINES.trackedOnly };
}

export { CLINICAL_STATUS_META, CLINICAL_THRESHOLDS };
