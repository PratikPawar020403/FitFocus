
import { useMemo } from "react";
import { storage, UserMetrics, UserProfile } from "@/utils/storage";
import { CLINICAL_THRESHOLDS } from "@/utils/calculators/clinicalConfig";
import { isLowWeightOrLowFat } from "@/utils/calculators/safetyGuards";

export interface HealthTip {
  id: string;
  title: string;
  content: string;
  type: "warning" | "primary" | "risk" | "optimal";
}

export const getTipsForMetrics = (
  metrics: UserMetrics,
  profile: UserProfile = storage.getProfile()
): HealthTip[] => {
  const lowWeightOrFat = isLowWeightOrLowFat(metrics, profile);
  const bmiOverweight =
    profile.ethnicityBackground === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted.overweight
      : CLINICAL_THRESHOLDS.bmi.standard.overweight;

  const availableTips: (HealthTip & { condition: (m: UserMetrics) => boolean })[] = [
    {
      id: "weight-management",
      title: "Gentle movement & nourishment",
      content:
        "Small, sustainable habits — like adding a daily walk and balanced meals — support steady energy without harsh restriction.",
      type: "warning",
      condition: (m) =>
        !lowWeightOrFat && typeof m.bmi === "number" && m.bmi >= bmiOverweight,
    },
    {
      id: "hydration",
      title: "Daily hydration",
      content: `Your weight-based guide is about ${metrics.waterIntake?.toFixed(1) || "2.0"} L a day — not a strict target. Plain thirst helps guide you, and if you've been told to limit fluids, follow your clinician's advice.`,
      type: "primary",
      condition: (m) => Boolean(m.waterIntake),
    },
    {
      id: "general-wellness",
      title: "Steady movement",
      content:
        "Regular physical activity of 150+ minutes per week supports overall health and well-being. Start gently if you're new to exercise, and check with a clinician first if you have a heart condition or symptoms.",
      type: "optimal",
      condition: () => !lowWeightOrFat,
    },
  ];

  return availableTips
    .filter((tip) => tip.condition(metrics))
    .map(({ condition: _condition, ...tip }) => tip);
};

export const useTips = (metrics: UserMetrics, profile?: UserProfile) => {
  return useMemo(
    () => getTipsForMetrics(metrics, profile ?? storage.getProfile()),
    [metrics, profile]
  );
};
