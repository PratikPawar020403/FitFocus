import type { UserMetrics, UserProfile } from "@/utils/storage";

export const SAFETY_COPY = {
  symptomBannerUrgent:
    "Chest pain, severe breathlessness, or fainting? Call your local emergency number.",
  symptomBannerNonUrgent:
    "New breathlessness, palpitations, or unexplained weight loss? Skip the calculator and talk to a clinician.",
  ageGateTitle: "Made for adults 18+",
  ageGateBody:
    "These adult formulas don't apply under age 18 — growing bodies follow different growth curves and ranges. If you're checking for someone under 18, a paediatrician or family clinician is the best guide.",
  specialSituationsTitle: "When standard formulas need extra context",
  specialSituationsItems: [
    {
      label: "Pregnancy or breastfeeding",
      detail: "Body composition, BMI, waist, calorie, heart rate target, and fluid formulas are not calibrated for pregnancy or postpartum changes.",
    },
    {
      label: "Beta-blockers or rate-limiting calcium channel blockers",
      detail: "Heart rate zones and resting HR numbers can be blunted — perceived exertion (how hard it feels) is a better guide.",
    },
    {
      label: "Older adults (70+)",
      detail: "A BMI below ~22 may deserve a closer look, and muscle-preserving protein/strength matter more.",
    },
    {
      label: "Athletes & heavy strength training",
      detail: "Higher muscle mass can push BMI up while resting heart rate and body fat sit low — look at waist ratios alongside BMI.",
    },
    {
      label: "Heart failure, kidney disease, or oedema",
      detail: "Fluid retention shifts weight and circumference; always follow your clinician's fluid and weight targets.",
    },
    {
      label: "Limited mobility or amputation",
      detail: "Standard height/weight equations and step targets do not reflect limb differences or wheelchair-based movement.",
    },
  ],
  lowWeightSupportTitle: "A gentle note on low numbers",
  lowWeightSupportBody:
    "There's no need to push these numbers lower. Every body has a different baseline, and if food, weight, or exercise feels heavy right now, talking to a clinician or someone you trust can help.",
  humanDisclaimer:
    "FitFocus shares general wellness estimates for curiosity — not medical advice or a diagnosis. Check in with a clinician for personal health decisions.",
} as const;

export function isUnder18Age(age?: number): boolean {
  return typeof age === "number" && Number.isFinite(age) && age > 0 && age < 18;
}

export function isLowWeightOrLowFat(
  metrics: UserMetrics,
  profile: UserProfile
): boolean {
  if (typeof metrics.bmi === "number" && metrics.bmi > 0 && metrics.bmi < 18.5) {
    return true;
  }
  const gender = profile.gender === "female" ? "female" : "male";
  const lowFatCutoff = gender === "female" ? 14 : 6;
  if (
    typeof metrics.bodyFatPercentage === "number" &&
    metrics.bodyFatPercentage > 0 &&
    metrics.bodyFatPercentage < lowFatCutoff
  ) {
    return true;
  }
  if (
    typeof metrics.rfm === "number" &&
    metrics.rfm > 0 &&
    metrics.rfm < lowFatCutoff
  ) {
    return true;
  }
  return false;
}
