import {
  CLINICAL_THRESHOLDS,
  EthnicityBackground,
} from "@/utils/calculators/clinicalConfig";
import { getBodyFatAgeBand } from "@/utils/calculators/bodyComposition";
import { mlToFlOz, UnitSystem } from "@/utils/calculators/units";

export type DashboardMetricId =
  | "bmi"
  | "body-fat"
  | "rfm"
  | "whr"
  | "whtr"
  | "absi"
  | "bri"
  | "rhr"
  | "mhr"
  | "thr"
  | "blood-pressure"
  | "vo2max"
  | "bmr"
  | "tdee"
  | "lean-mass"
  | "protein"
  | "water"
  | "steps"
  | "sleep"
  | "ipf-gl";

export interface MetricExplainerContext {
  gender?: "male" | "female";
  age?: number;
  ethnicityBackground?: EthnicityBackground;
  unitSystem?: UnitSystem;
}

export interface MetricExplainer {
  id: DashboardMetricId;
  formulaPlain: string;
  usualRange: string;
  whatMovesIt: string;
  howToMeasure: string;
  pipLine: string;
  calculatorTo: string;
  reviewFlag?: string;
}

export const ALL_DASHBOARD_METRIC_IDS: DashboardMetricId[] = [
  "bmi",
  "body-fat",
  "rfm",
  "whr",
  "whtr",
  "absi",
  "bri",
  "rhr",
  "mhr",
  "thr",
  "blood-pressure",
  "vo2max",
  "bmr",
  "tdee",
  "lean-mass",
  "protein",
  "water",
  "steps",
  "sleep",
  "ipf-gl",
];

export function getMetricExplainer(
  id: DashboardMetricId,
  ctx: MetricExplainerContext = {}
): MetricExplainer {
  const bg = ctx.ethnicityBackground ?? "general";
  const bmiCutoffs =
    bg === "asian-middle-eastern-black"
      ? CLINICAL_THRESHOLDS.bmi.adjusted
      : CLINICAL_THRESHOLDS.bmi.standard;
  const bfBand = ctx.gender ? getBodyFatAgeBand(ctx.gender, ctx.age) : null;

  switch (id) {
    case "bmi":
      return {
        id,
        formulaPlain: "Weight in kilograms divided by height in metres squared.",
        usualRange:
          bg === "asian-middle-eastern-black"
            ? `${bmiCutoffs.underweight}–${(bmiCutoffs.overweight - 0.1).toFixed(1)} kg/m² (adjusted by background)`
            : `${bmiCutoffs.underweight}–${(bmiCutoffs.overweight - 0.1).toFixed(1)} kg/m² (standard adult range; varies by background)`,
        whatMovesIt: "Changes in body weight, fluid balance, or muscle mass.",
        howToMeasure:
          "Weigh yourself at a similar time of day in light clothing and measure height without shoes.",
        pipLine:
          "A quick weight-to-height ratio — it can't tell muscle from fat on its own.",
        calculatorTo: "/calculators/bmi",
      };

    case "body-fat":
      return {
        id,
        formulaPlain:
          "U.S. Navy tape-measure estimate using height, neck, and waist (plus hip for women).",
        usualRange: bfBand
          ? `${bfBand.low}–${bfBand.optimalMax}% (±${CLINICAL_THRESHOLDS.bodyFat.uncertaintyMarginPct}% band; varies by age and sex)`
          : `Varies by age and sex (±${CLINICAL_THRESHOLDS.bodyFat.uncertaintyMarginPct}% estimate band)`,
        whatMovesIt:
          "Gradual shifts in fat mass, waist or hip tape placement, and hydration.",
        howToMeasure:
          "Keep the measuring tape snug against skin without compressing it, and measure at the same spot each time.",
        pipLine:
          "Tape estimates often carry about ±4% wiggle room compared with lab scans — and the margin can be larger for very lean or higher-BMI people.",
        calculatorTo: "/calculators/body-fat",
      };

    case "rfm":
      return {
        id,
        formulaPlain:
          "Relative Fat Mass estimate calculated from your height-to-waist ratio and sex.",
        usualRange: bfBand
          ? `${bfBand.low}–${bfBand.optimalMax}% (±${CLINICAL_THRESHOLDS.bodyFat.uncertaintyMarginPct}% band; varies by age and sex)`
          : `Varies by age and sex (±${CLINICAL_THRESHOLDS.bodyFat.uncertaintyMarginPct}% estimate band)`,
        whatMovesIt:
          "Changes in waist circumference relative to height.",
        howToMeasure:
          "Measure your waist gently after a normal breath out, standing upright with feet together.",
        pipLine:
          "Uses just height and waist — handy to compare alongside the Navy estimate.",
        calculatorTo: "/calculators/body-fat",
      };

    case "whr":
      return {
        id,
        formulaPlain:
          "WHO waist circumference divided by hip circumference.",
        usualRange:
          ctx.gender === "female"
            ? `≤ ${CLINICAL_THRESHOLDS.waistRatios.whr.female.optimalEnd} (WHO sex-specific reference)`
            : ctx.gender === "male"
              ? `≤ ${CLINICAL_THRESHOLDS.waistRatios.whr.male.optimalEnd} (WHO sex-specific reference)`
              : "≤ 0.90 (men) / ≤ 0.85 (women) — sex-specific WHO reference",
        whatMovesIt:
          "Where your body stores weight around the midsection versus the hips.",
        howToMeasure:
          "Measure waist midway between your lowest rib and hip bone, and hips at their widest point.",
        pipLine:
          "Looks at body shape balance rather than total weight.",
        calculatorTo: "/calculators/waist-ratios",
      };

    case "whtr":
      return {
        id,
        formulaPlain:
          "WHO waist circumference divided by your height in the same unit.",
        usualRange: `Under ${CLINICAL_THRESHOLDS.waistRatios.whtr.optimalEnd} (below 0.4 may be worth checking if expected)`,
        whatMovesIt:
          "Changes in central waist measurement over time.",
        howToMeasure:
          "Measure your waist relaxed at the midway point between rib and hip bone after breathing out.",
        pipLine:
          "Think of the string test: a common guide is a waist under half your height.",
        calculatorTo: "/calculators/waist-ratios",
      };

    case "absi":
      return {
        id,
        formulaPlain:
          "A Body Shape Index combining waist, BMI, and height in metres.",
        usualRange:
          "Informational only (requires age- and sex-specific z-scores)",
        whatMovesIt:
          "Waist size relative to what would be expected for your BMI and height.",
        howToMeasure:
          "Use the same relaxed WHO waist spot and bare-foot height measurement.",
        pipLine:
          "Tracked for curiosity only — no single cutoff applies without population norms.",
        calculatorTo: "/calculators/waist-ratios",
      };

    case "bri":
      return {
        id,
        formulaPlain:
          "Body Roundness Index modelling body shape from waist and height geometry.",
        usualRange:
          "Informational only (cutoffs vary across populations)",
        whatMovesIt:
          "Changes in waist circumference relative to height.",
        howToMeasure:
          "Stand tall and measure your waist level all the way around without pulling tight.",
        pipLine:
          "Another way to picture waist-to-height proportion — informational only.",
        calculatorTo: "/calculators/waist-ratios",
      };

    case "rhr":
      return {
        id,
        formulaPlain:
          "Heartbeats per minute counted while you are completely at rest.",
        usualRange:
          "60–100 bpm (usual resting range for most adults)",
        whatMovesIt:
          "Sleep quality, hydration, caffeine, stress, temperature, aerobic fitness, and medications such as beta-blockers.",
        howToMeasure:
          "Sit quietly for 5 minutes in the morning before caffeine, then count your pulse for 60 seconds.",
        pipLine:
          "Most adults sit between 60 and 100 bpm at rest. Fit people are often lower. Morning readings under calm conditions compare best.",
        calculatorTo: "/calculators/heart-rate",
      };

    case "mhr":
      return {
        id,
        formulaPlain:
          "Tanaka age-based estimate: 208 minus 0.7 times your age.",
        usualRange:
          "Personal estimate (±10–12 bpm individual variation; no healthy cutoff)",
        whatMovesIt:
          "Age slowly lowers estimated max HR, though individual biology varies widely.",
        howToMeasure:
          "Calculated from your age — no physical max-effort test is needed here.",
        pipLine:
          "Everyone's true ceiling differs a bit, so treat this as a rough guidepost.",
        calculatorTo: "/calculators/heart-rate",
      };

    case "thr":
      return {
        id,
        formulaPlain:
          "Training beat-per-minute band from a percentage of Max HR or Heart Rate Reserve.",
        usualRange:
          "Personal estimate (depends on age, method, and chosen effort)",
        whatMovesIt:
          "Switching between Tanaka and Karvonen methods or changing moderate vs vigorous effort.",
        howToMeasure:
          "Enter your age and calm resting heart rate, then compare with how easily you can talk while moving.",
        pipLine:
          "The talk test during exercise is always a good companion to these numbers.",
        calculatorTo: "/calculators/heart-rate",
      };

    case "blood-pressure":
      return {
        id,
        formulaPlain:
          "Systolic (top) and diastolic (bottom) pressure in millimetres of mercury.",
        usualRange:
          "Below 120/80 mmHg (AHA/ACC 2017 adult resting reference)",
        whatMovesIt:
          "Time of day, recent activity, caffeine, bladder fullness, stress, and cuff fit.",
        howToMeasure:
          "Sit quietly for 5 minutes with feet flat, back supported, and your cuffed arm resting at heart level.",
        pipLine:
          "A single reading can wobble — calm, repeated morning averages give clearer context.",
        calculatorTo: "/calculators/blood-pressure",
      };

    case "vo2max":
      return {
        id,
        formulaPlain:
          "Uth–Sørensen ratio: 15.3 multiplied by estimated Max HR divided by Resting HR.",
        usualRange:
          "Personal estimate (uses estimated Max HR; wide individual uncertainty)",
        whatMovesIt:
          "Changes in resting heart rate and age.",
        howToMeasure:
          "Use a calm morning resting heart rate after sitting quietly for 5 minutes.",
        pipLine:
          "A rough ballpark only — lab testing is the only way to measure true VO₂max.",
        calculatorTo: "/calculators/vo2max",
      };

    case "bmr":
      return {
        id,
        formulaPlain:
          "Mifflin–St Jeor estimate of calories your body uses at complete rest.",
        usualRange:
          "Personal estimate (depends on weight, height, age, and sex)",
        whatMovesIt:
          "Body size, lean mass, age, and genetics.",
        howToMeasure:
          "Uses your current weight, height, age, and sex — no fasting test required.",
        pipLine:
          "Simply what your body uses to keep everything ticking before you even move.",
        calculatorTo: "/calculators/bmr",
      };

    case "tdee":
      return {
        id,
        formulaPlain:
          "Your estimated resting burn (BMR) multiplied by an everyday activity factor.",
        usualRange:
          `Personal estimate (±${CLINICAL_THRESHOLDS.tdee.uncertaintyPct}% day-to-day variation)`,
        whatMovesIt:
          "Daily steps, structured exercise, fidgeting, and body size.",
        howToMeasure:
          "Pick the activity level that matches a typical week rather than your busiest day.",
        pipLine:
          "Real days naturally wobble around this number — it's a starting guide, not a strict budget.",
        calculatorTo: "/calculators/tdee",
      };

    case "lean-mass":
      return {
        id,
        formulaPlain:
          "Total body weight minus estimated fat mass from your body fat percentage.",
        usualRange:
          "Personal estimate (depends on body size and body fat estimate)",
        whatMovesIt:
          "Resistance training, hydration, and changes in body fat estimate.",
        howToMeasure:
          "Requires an up-to-date body fat estimate and current body weight.",
        pipLine:
          "Includes muscle, bone, organs, and water — not just skeletal muscle.",
        calculatorTo: "/calculators/protein-lean-mass",
      };

    case "protein":
      return {
        id,
        formulaPlain:
          "Daily grams estimated from body weight and your chosen activity or training goal.",
        usualRange:
          ctx.unitSystem === "imperial"
            ? "Personal estimate (general adult RDA starts at ~0.36 g/lb; varies by age and training; check with your clinician if you have kidney disease)"
            : "Personal estimate (general adult RDA starts at 0.8 g/kg; varies by age and training; check with your clinician if you have kidney disease)",
        whatMovesIt:
          "Body weight, age, and whether you're aiming for general maintenance or regular strength work.",
        howToMeasure:
          "Choose the activity goal that matches your routine and use your current body weight.",
        pipLine:
          "A flexible daily range rather than a number you need to hit to the gram. If you have kidney disease, check protein targets with your clinician first.",
        calculatorTo: "/calculators/protein-lean-mass",
      };

    case "water":
      return {
        id,
        formulaPlain:
          ctx.unitSystem === "imperial"
            ? `Weight-based hydration guide (roughly half your weight in lb as fluid ounces; about ${mlToFlOz(250).toFixed(1)} fl oz per 250 mL glass).`
            : "Weight-based hydration guide (roughly half your weight in lb as fluid ounces, shown in litres).",
        usualRange:
          "Personal estimate (no universal healthy cutoff; thirst and climate vary)",
        whatMovesIt:
          "Body weight, warm weather, sweat during exercise, and water-rich foods.",
        howToMeasure:
          "Use your current body weight; remember that thirst and climate vary.",
        pipLine:
          "A friendly hydration guide — plain thirst and daily routine are helpful cues too. If you've been told to limit fluids (for example with heart, kidney or liver conditions), follow your clinician's advice.",
        calculatorTo: "/calculators/water-intake",
      };

    case "steps":
      return {
        id,
        formulaPlain:
          "Total steps walked in a day, compared against age-banded movement research.",
        usualRange:
          typeof ctx.age === "number" && ctx.age >= CLINICAL_THRESHOLDS.steps.seniorAge
            ? `≥ ${CLINICAL_THRESHOLDS.steps.seniorTarget.toLocaleString()} steps/day (age ${CLINICAL_THRESHOLDS.steps.seniorAge}+ target)`
            : `≥ ${CLINICAL_THRESHOLDS.steps.adultTarget.toLocaleString()} steps/day (under ${CLINICAL_THRESHOLDS.steps.seniorAge}; ≥ ${CLINICAL_THRESHOLDS.steps.seniorTarget.toLocaleString()} for ${CLINICAL_THRESHOLDS.steps.seniorAge}+)`,
        whatMovesIt:
          "Short walking breaks, errands on foot, and everyday movement.",
        howToMeasure:
          "Use a phone or wrist tracker carried consistently throughout the day.",
        pipLine:
          "Every extra 1,000 steps adds up — no need for all-or-nothing targets. Steps aren't the only way to count movement.",
        calculatorTo: "/calculators/daily-steps",
      };

    case "sleep":
      return {
        id,
        formulaPlain:
          "Total time asleep divided by total time in bed, shown as a percentage.",
        usualRange: `≥ ${CLINICAL_THRESHOLDS.sleep.efficiencyOptimal}% of time in bed asleep`,
        whatMovesIt:
          "Time spent awake in bed before falling asleep or during night awakenings.",
        howToMeasure:
          "Note the time you turn out lights to try sleeping and when you actually wake for the day.",
        pipLine:
          "Pairs best with total sleep hours (about 7–9 hours for adults 18–64; about 7–8 hours for many adults 65+).",
        calculatorTo: "/calculators/sleep-efficiency",
      };

    case "ipf-gl":
      return {
        id,
        formulaPlain:
          "International Powerlifting Federation points scaling your Squat + Bench + Deadlift total to body weight.",
        usualRange:
          "Sport score, not a health metric",
        whatMovesIt:
          "Improvements in your three-lift total or changes in competition weight class.",
        howToMeasure:
          ctx.unitSystem === "imperial"
            ? "Enter your verified or gym-best squat, bench press, and deadlift alongside body weight (converted to kg for IPF GL)."
            : "Enter your verified or gym-best squat, bench press, and deadlift in kg alongside body weight.",
        pipLine:
          "Purely a strength-sport comparison number — nothing to do with medical health.",
        calculatorTo: "/calculators/wilks",
      };
  }
}
