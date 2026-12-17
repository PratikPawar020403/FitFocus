import {
  Activity,
  Droplet,
  Dumbbell,
  Flame,
  Footprints,
  HeartPulse,
  Moon,
  Ruler,
  Scale,
  Utensils,
  Wind,
  type LucideIcon,
} from "lucide-react";
import type { UserMetrics } from "@/utils/storage";

export type CalculatorCategoryId =
  | "all"
  | "body-composition"
  | "metabolism"
  | "cardiovascular"
  | "lifestyle";

export interface CalculatorCategoryMeta {
  id: CalculatorCategoryId;
  label: string;
  description: string;
}

export interface CalculatorItem {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  categoryId: Exclude<CalculatorCategoryId, "all">;
  categoryLabel: string;
  homeCategoryLabel: string;
  icon: LucideIcon;
  to: string;
  keywords: string[];
  hoverHint: string;
  featured: boolean;
  popularInFooter: boolean;
  relatedIds: string[];
  hasMetric: (m: UserMetrics) => boolean;
}

export const CALCULATOR_CATEGORIES: CalculatorCategoryMeta[] = [
  {
    id: "all",
    label: "All Calculators",
    description: "Ten simple tools. Pick one and see where you stand.",
  },
  {
    id: "body-composition",
    label: "Body Composition",
    description: "Assess body weight relative to height, body fat percentage, and waist distribution ratios.",
  },
  {
    id: "metabolism",
    label: "Metabolism",
    description: "Estimate resting caloric burn and total daily energy expenditure for nutrition planning.",
  },
  {
    id: "cardiovascular",
    label: "Heart",
    description: "Evaluate resting heart rate benchmarks and target training heart rate zones.",
  },
  {
    id: "lifestyle",
    label: "Sleep & Lifestyle",
    description: "Monitor hydration, daily steps, sleep efficiency, and relative lifting strength.",
  },
];

export const CALCULATORS: CalculatorItem[] = [
  {
    id: "bmi",
    title: "BMI Calculator",
    description: "Calculate your Body Mass Index to evaluate weight relative to height.",
    shortDescription: "Evaluate weight relative to height.",
    categoryId: "body-composition",
    categoryLabel: "Body Composition",
    homeCategoryLabel: "Body composition",
    icon: Scale,
    to: "/calculators/bmi",
    keywords: ["bmi", "body mass", "weight", "height"],
    hoverHint: "Takes under a minute.",
    featured: true,
    popularInFooter: true,
    relatedIds: ["body-fat", "waist-ratios"],
    hasMetric: (m) => m.bmi != null,
  },
  {
    id: "body-fat",
    title: "Body Fat Calculator",
    description: "Estimate body fat percentage using the U.S. Navy Method and Relative Fat Mass (RFM).",
    shortDescription: "Estimate body fat via U.S. Navy & RFM.",
    categoryId: "body-composition",
    categoryLabel: "Body Composition",
    homeCategoryLabel: "Body composition",
    icon: Activity,
    to: "/calculators/body-fat",
    keywords: ["body fat", "navy", "rfm", "fat percentage"],
    hoverHint: "Needs a tape measure and your height.",
    featured: true,
    popularInFooter: true,
    relatedIds: ["waist-ratios", "bmi"],
    hasMetric: (m) => m.bodyFatPercentage != null || m.rfm != null,
  },
  {
    id: "waist-ratios",
    title: "Waist Ratios Calculator",
    description: "Compute WHR, Waist-to-Height Ratio, ABSI, and Body Roundness Index (BRI).",
    shortDescription: "Compute WHR, WHtR, ABSI, and BRI.",
    categoryId: "body-composition",
    categoryLabel: "Body Composition",
    homeCategoryLabel: "Body composition",
    icon: Ruler,
    to: "/calculators/waist-ratios",
    keywords: ["waist", "hip", "whr", "whtr", "absi", "bri"],
    hoverHint: "Quick check with a tape measure.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["body-fat", "bmi"],
    hasMetric: (m) =>
      m.whr != null || m.whtr != null || m.absi != null || m.bri != null,
  },
  {
    id: "bmr",
    title: "BMR Calculator",
    description: "Calculate your Basal Metabolic Rate across Mifflin-St Jeor and Harris-Benedict formulas.",
    shortDescription: "Calculate resting daily calorie burn.",
    categoryId: "metabolism",
    categoryLabel: "Metabolism",
    homeCategoryLabel: "Metabolism",
    icon: Flame,
    to: "/calculators/bmr",
    keywords: ["bmr", "basal metabolic", "calories", "resting"],
    hoverHint: "Your baseline energy at rest.",
    featured: true,
    popularInFooter: true,
    relatedIds: ["tdee", "body-fat"],
    hasMetric: (m) => m.bmr != null,
  },
  {
    id: "tdee",
    title: "TDEE Calculator",
    description: "Estimate Total Daily Energy Expenditure based on your activity level and calorie goals.",
    shortDescription: "Estimate total daily energy expenditure.",
    categoryId: "metabolism",
    categoryLabel: "Metabolism",
    homeCategoryLabel: "Metabolism",
    icon: Flame,
    to: "/calculators/tdee",
    keywords: ["tdee", "energy", "calories", "maintenance", "deficit"],
    hoverHint: "Tailored to how much you move.",
    featured: true,
    popularInFooter: true,
    relatedIds: ["bmr", "water-intake"],
    hasMetric: (m) => m.tdee != null,
  },
  {
    id: "heart-rate",
    title: "Heart Rate Calculator",
    description: "Determine resting heart rate status, maximum heart rate, and target exercise zones.",
    shortDescription: "Check resting BPM and training zones.",
    categoryId: "cardiovascular",
    categoryLabel: "Heart",
    homeCategoryLabel: "Heart",
    icon: HeartPulse,
    to: "/calculators/heart-rate",
    keywords: ["heart rate", "rhr", "mhr", "cardio", "bpm", "zones"],
    hoverHint: "Find your calm and training zones.",
    featured: true,
    popularInFooter: false,
    relatedIds: ["daily-steps", "sleep-efficiency"],
    hasMetric: (m) =>
      m.restingHeartRate != null || m.mhr != null || m.targetHeartRate != null,
  },
  {
    id: "water-intake",
    title: "Water Intake Calculator",
    description: "Estimate recommended daily hydration targets based on your body weight.",
    shortDescription: "Find daily hydration targets by weight.",
    categoryId: "lifestyle",
    categoryLabel: "Sleep & Lifestyle",
    homeCategoryLabel: "Sleep & Lifestyle",
    icon: Droplet,
    to: "/calculators/water-intake",
    keywords: ["water", "hydration", "liters", "cups"],
    hoverHint: "Simple daily hydration target.",
    featured: true,
    popularInFooter: false,
    relatedIds: ["tdee", "daily-steps"],
    hasMetric: (m) => m.waterIntake != null,
  },
  {
    id: "daily-steps",
    title: "Daily Steps Calculator",
    description: "Evaluate daily step count, estimated distance, and activity level for your age.",
    shortDescription: "Assess step count, distance, and activity.",
    categoryId: "lifestyle",
    categoryLabel: "Sleep & Lifestyle",
    homeCategoryLabel: "Sleep & Lifestyle",
    icon: Footprints,
    to: "/calculators/daily-steps",
    keywords: ["steps", "walking", "activity", "distance"],
    hoverHint: "See where your daily walks add up.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["heart-rate", "sleep-efficiency"],
    hasMetric: (m) => m.dailySteps != null,
  },
  {
    id: "sleep-efficiency",
    title: "Sleep Efficiency Calculator",
    description: "Calculate the percentage of time spent in bed that you are actually sleeping.",
    shortDescription: "Measure time asleep vs. time in bed.",
    categoryId: "lifestyle",
    categoryLabel: "Sleep & Lifestyle",
    homeCategoryLabel: "Sleep & Lifestyle",
    icon: Moon,
    to: "/calculators/sleep-efficiency",
    keywords: ["sleep", "efficiency", "rest", "recovery"],
    hoverHint: "Compare time asleep vs. in bed.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["heart-rate", "daily-steps"],
    hasMetric: (m) => m.sleepEfficiency != null,
  },
  {
    id: "wilks",
    title: "IPF GL & Strength Score",
    description: "Powerlifting sport score (not a health metric) — compare Squat + Bench + Deadlift totals.",
    shortDescription: "Powerlifting sport score across weights.",
    categoryId: "lifestyle",
    categoryLabel: "Sleep & Lifestyle",
    homeCategoryLabel: "Sleep & Lifestyle",
    icon: Dumbbell,
    to: "/calculators/wilks",
    keywords: ["wilks", "ipf", "gl", "strength", "powerlifting", "squat", "bench", "deadlift"],
    hoverHint: "Sport score, not a health metric.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["body-fat", "protein-lean-mass"],
    hasMetric: (m) => m.wilksScore != null || m.ipfGlScore != null,
  },
  {
    id: "blood-pressure",
    title: "Blood Pressure Explorer",
    description: "See where your reading sits under AHA/ACC categories, plus a calm 7-day home log guide.",
    shortDescription: "Check AHA/ACC reading categories.",
    categoryId: "cardiovascular",
    categoryLabel: "Heart",
    homeCategoryLabel: "Heart",
    icon: HeartPulse,
    to: "/calculators/blood-pressure",
    keywords: ["blood pressure", "bp", "systolic", "diastolic", "hypertension"],
    hoverHint: "Includes a 7-day home check guide.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["heart-rate", "waist-ratios"],
    hasMetric: (m) => m.bloodPressure != null,
  },
  {
    id: "vo2max",
    title: "VO₂max & Fitness Estimate",
    description: "Rough aerobic fitness estimate from your age and resting heart rate (Uth–Sørensen).",
    shortDescription: "Estimate aerobic fitness from RHR.",
    categoryId: "cardiovascular",
    categoryLabel: "Heart",
    homeCategoryLabel: "Heart",
    icon: Wind,
    to: "/calculators/vo2max",
    keywords: ["vo2max", "fitness age", "aerobic", "cardio", "resting heart rate"],
    hoverHint: "Rough estimate from age and RHR.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["heart-rate", "daily-steps"],
    hasMetric: (m) => m.vo2max != null,
  },
  {
    id: "protein-lean-mass",
    title: "Protein & Lean Mass Explorer",
    description: "Estimate lean body mass, optional FFMI, and daily protein ranges for your goals.",
    shortDescription: "Explore lean mass and protein ranges.",
    categoryId: "metabolism",
    categoryLabel: "Metabolism",
    homeCategoryLabel: "Metabolism",
    icon: Utensils,
    to: "/calculators/protein-lean-mass",
    keywords: ["protein", "lean mass", "ffmi", "muscle", "nutrition"],
    hoverHint: "Includes adjusted weight & kidney note.",
    featured: false,
    popularInFooter: false,
    relatedIds: ["body-fat", "tdee"],
    hasMetric: (m) => m.lbm != null || m.proteinRange != null,
  },
];

export const FEATURED_CALCULATORS = CALCULATORS.filter((c) => c.featured);
export const FOOTER_POPULAR_CALCULATORS = CALCULATORS.filter((c) => c.popularInFooter);

const CATEGORY_ALIASES: Record<string, CalculatorCategoryId> = {
  all: "all",
  "body-composition": "body-composition",
  body: "body-composition",
  weight: "body-composition",
  metabolism: "metabolism",
  calories: "metabolism",
  cardiovascular: "cardiovascular",
  heart: "cardiovascular",
  lifestyle: "lifestyle",
  sleep: "lifestyle",
};

export function resolveCalculatorCategoryParam(param: string | null): CalculatorCategoryId {
  if (!param) return "all";
  return CATEGORY_ALIASES[param.toLowerCase()] ?? "all";
}

export function getCalculatorById(id: string): CalculatorItem | undefined {
  return CALCULATORS.find((c) => c.id === id);
}

export function getRelatedCalculators(id: string): CalculatorItem[] {
  const item = getCalculatorById(id);
  if (!item) return [];
  return item.relatedIds
    .map((relId) => getCalculatorById(relId))
    .filter((c): c is CalculatorItem => Boolean(c));
}
