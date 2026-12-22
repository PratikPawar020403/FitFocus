import { HealthStatus } from "@/lib/utils";

/**
 * Centralized clinical formulas, thresholds, status labels, and source references.
 * All numbers are general wellness estimates — never medical diagnoses.
 */

export type EthnicityBackground =
  | "general"
  | "asian-middle-eastern-black";

export const ETHNICITY_OPTIONS: Array<{
  value: EthnicityBackground;
  label: string;
  helper: string;
}> = [
  {
    value: "general",
    label: "Standard WHO cutoffs (25 / 30)",
    helper: "Default international adult cutoffs",
  },
  {
    value: "asian-middle-eastern-black",
    label: "South Asian, Chinese, other Asian, Middle Eastern, Black African / African-Caribbean (23 / 27.5)",
    helper:
      "NICE & WHO recommend lower action points because cardiometabolic risk can rise at a lower BMI.",
  },
];

export const CLINICAL_STATUS_META: Record<
  HealthStatus,
  {
    label: string;
    pillClass: string;
    markerClass: string;
    noteType: "optimal" | "warning" | "risk" | "primary";
  }
> = {
  optimal: {
    label: "In the usual range",
    pillClass: "bg-[#E5EFD5] text-[#2B4612] border-[#C4D8A2]",
    markerClass: "bg-[#4E6E24]",
    noteType: "optimal",
  },
  warning: {
    label: "Worth a peek",
    pillClass: "bg-[#FBEAC0] text-[#664405] border-[#E4C472]",
    markerClass: "bg-[#C48B14]",
    noteType: "warning",
  },
  risk: {
    label: "Worth a chat with a clinician",
    pillClass: "bg-[#F7DFD6] text-[#782E16] border-[#DDB09F]",
    markerClass: "bg-[#B95232]",
    noteType: "risk",
  },
  neutral: {
    label: "Tracked",
    pillClass: "bg-[#EFEAD8] text-[#4C5248] border-[#D8D1BE]",
    markerClass: "bg-[#656B5E]",
    noteType: "primary",
  },
};

export const CLINICAL_THRESHOLDS = {
  bmi: {
    source: "WHO & NICE CG189 / NG246",
    standard: {
      underweight: 18.5,
      severeUnderweight: 16,
      overweight: 25,
      obese: 30,
      severeObese: 40,
    },
    adjusted: {
      underweight: 18.5,
      severeUnderweight: 16,
      overweight: 23,
      obese: 27.5,
      severeObese: 40,
    },
    olderAdultAttentionBelow: 22,
    olderAdultMinAge: 70,
    displayRange: { min: 14, max: 36 },
  },
  bodyFat: {
    source: "U.S. Navy (Hodgdon & Beckett, 1984), RFM (Woolcott & Bergman, 2018), and Gallagher et al. (2000) age-banded body fat ranges (Am J Clin Nutr 72:694–701)",
    uncertaintyMarginPct: 4,
    methodDisagreementPct: 5,
    displayRanges: {
      male: { min: 4, max: 35 },
      female: { min: 12, max: 46 },
    },
    ageBands: {
      male: [
        { maxAge: 39, low: 8, optimalMax: 20, upperPeekMax: 25 },
        { maxAge: 59, low: 11, optimalMax: 22, upperPeekMax: 28 },
        { maxAge: 120, low: 13, optimalMax: 25, upperPeekMax: 30 },
      ],
      female: [
        { maxAge: 39, low: 21, optimalMax: 33, upperPeekMax: 39 },
        { maxAge: 59, low: 23, optimalMax: 34, upperPeekMax: 40 },
        { maxAge: 120, low: 24, optimalMax: 36, upperPeekMax: 42 },
      ],
    },
  },
  waistRatios: {
    whrSource: "WHO (2008) Waist Circumference & Waist-Hip Ratio Report",
    whtrSource: "NICE NG246 / Ashwell et al. (0.5 waist-to-height boundary)",
    absiSource: "Krakauer & Krakauer (2012) — metres-based formula (informational)",
    briSource: "Thomas et al. (2013) — informational estimate",
    idfWaistSource: "International Diabetes Federation (IDF) 2006",
    idfWaistCutoffsCm: {
      europid: { male: 94, female: 80 },
      southAsian: { male: 90, female: 80 },
    },
    whr: {
      male: { min: 0.7, max: 1.1, optimalStart: 0.75, optimalEnd: 0.9 },
      female: { min: 0.65, max: 1.0, optimalStart: 0.7, optimalEnd: 0.85 },
    },
    whtr: {
      min: 0.35,
      max: 0.7,
      low: 0.4,
      optimalStart: 0.4,
      optimalEnd: 0.5,
      increasedRiskEnd: 0.6,
    },
  },
  heartRate: {
    mhrSource: "Tanaka et al. (2001): 208 − 0.7 × age (±10–12 bpm individual variation)",
    karvonenSource: "Karvonen Heart Rate Reserve (HRR): 40–59% moderate, 60–89% vigorous",
    rhrSource: "AHA resting heart rate reference (60–100 bpm typical adult range)",
  },
  tdee: {
    bmrSource: "Mifflin-St Jeor (1990)",
    uncertaintyPct: 10,
    activityMultipliers: {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      "very-active": 1.9,
    },
  },
  steps: {
    source: "Paluch et al. (2022) Lancet Public Health meta-analysis",
    seniorAge: 60,
    seniorTarget: 6000,
    adultTarget: 8000,
    displayRanges: {
      senior: { min: 2000, max: 10000 },
      adult: { min: 2000, max: 12000 },
    },
  },
  sleep: {
    source: "National Sleep Foundation / AASM",
    adultRecommendedHours: { min: 7, max: 9 },
    olderAdultRecommendedHours: { min: 7, max: 8 },
    efficiencyOptimal: 85,
    efficiencyFair: 75,
  },
  bloodPressure: {
    source: "AHA / ACC 2017 High Blood Pressure Guideline",
    homeHypertensionAvg: { systolic: 135, diastolic: 85 },
  },
  vo2max: {
    source: "Uth–Sørensen–Overgaard–Pedersen (2004): 15.3 × (HRmax ÷ RHR)",
  },
  protein: {
    source: "RDA (0.8 g/kg), PROT-AGE / ESPEN (1.0–1.2 g/kg older adults), ISSN (1.4–2.0 g/kg resistance training)",
  },
  ipfGl: {
    source: "IPF GL Points (2020) — powerlifting sport score, not a health metric",
  },
} as const;
