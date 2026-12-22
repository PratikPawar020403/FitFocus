import { describe, expect, it } from "vitest";
import {
  calculateABSI,
  calculateBMI,
  calculateBMR,
  calculateBodyFat,
  calculateBRI,
  calculateMHR,
  calculateOriginalHarrisBenedictBMR,
  calculateRevisedHarrisBenedictBMR,
  calculateRFM,
  calculateSleepEfficiency,
  calculateTargetHeartRate,
  calculateTDEE,
  calculateWaterIntake,
  calculateWHR,
  calculateWHtR,
  calculateWilks,
  getBMIDescription,
  getBMIStatus,
  getStepsStatus,
} from "@/utils/calculators";
import {
  calculateKarvonenZones,
  getRHRDescription,
  getRHRStatus,
} from "@/utils/calculators/fitness";
import { calculateIPFGL } from "@/utils/calculators/strength";
import {
  calculateProteinAndLeanMass,
  calculateVO2MaxEstimate,
  evaluateBloodPressure,
} from "@/utils/calculators/clinicalExplorers";
import { doesBodyFatBandStraddle } from "@/utils/calculators/bodyComposition";
import { getWHRStatus } from "@/utils/calculators/waistRatios/whr";
import {
  ALL_DASHBOARD_METRIC_IDS,
  getMetricExplainer,
} from "@/data/metricExplainers";
import {
  computeEffectiveDashboardState,
  getPlaygroundSliderAvailability,
  getWhatMovedList,
} from "@/utils/calculators/whatIfPlayground";
import {
  getBodyFatTwoMethodsModel,
  getEnergyFuelChartModel,
  getEnergyWhatIfModel,
  getHeartZonesChartModel,
  getSleepEverydayModel,
  getStepsPathModel,
  getStringTestChartModel,
  getWaterEverydayModel,
  getWeightAndWaistChartModel,
  WATER_GLASS_ML,
} from "@/utils/calculators/chartSummaries";
import { getTipsForMetrics } from "@/hooks/useTips";
import {
  getCardioPipLine,
  getHeroPipLine,
  getLifestylePipLine,
  getMetabolicPipLine,
  PIP_CARDIO_LINES,
  PIP_HERO_LINES,
  PIP_LIFESTYLE_LINES,
  PIP_METABOLIC_LINES,
} from "@/utils/calculators/pipCopy";
import { isUnder18Age } from "@/utils/calculators/safetyGuards";
import { getWHtRStatus } from "@/utils/calculators/waistRatios/whtr";
import { getSleepEfficiencyStatus } from "@/utils/calculators/sleep";
import {
  buildDashboardMetricItems,
  filterDashboardMetricItems,
  toggleComparePin,
} from "@/utils/calculators/dashboardViews";
import {
  cmToFeetInches,
  cmToInches,
  flOzToLiters,
  formatHeightValue,
  formatLength,
  formatWater,
  formatWeight,
  inchesToCm,
  kgToLbs,
  lbsToKg,
  litersToFlOz,
  mlToFlOz,
} from "@/utils/calculators/units";
import { formatRecordedNumbersText } from "@/utils/calculators/exportNumbers";
import {
  computeSummaryImageHeight,
  formatPngDisplayValue,
} from "@/utils/calculators/exportImage";
import {
  computeMetricsFromImportedInputs,
  parseImportedNumbers,
} from "@/utils/calculators/importNumbers";
import { INPUT_LIMITS } from "@/utils/calculators/inputLimits";
import { storage } from "@/utils/storage";
import {
  computeCountUpValue,
  getHasAnimatedDashboardOnce,
  isPlainNumericDisplay,
  markDashboardAnimatedOnce,
  resetDashboardAnimationFlag,
} from "@/hooks/useCountUp";
import {
  buildChartCaptionState,
  CELEBRATION_COPY,
  shouldShowCelebration,
} from "@/utils/calculators/copyDepth";

describe("FitFocus Formula Verification", () => {
  it("BMI exact boundaries (18.5, 25, 30) and adjusted cutoffs (23, 27.5)", () => {
    const bmi185 = calculateBMI({ weight: 74, height: 200 });
    expect(bmi185).toBeCloseTo(18.5, 1);
    expect(getBMIStatus(bmi185)).toBe("optimal");
    expect(getBMIDescription(bmi185)).toBe("In the usual range");

    const bmi25 = calculateBMI({ weight: 100, height: 200 });
    expect(bmi25).toBeCloseTo(25.0, 1);
    expect(getBMIStatus(bmi25)).toBe("warning");
    expect(getBMIDescription(bmi25)).toBe("Above usual range (25–29.9)");

    const bmi30 = calculateBMI({ weight: 120, height: 200 });
    expect(bmi30).toBeCloseTo(30.0, 1);
    expect(getBMIStatus(bmi30)).toBe("warning");
    expect(getBMIDescription(bmi30)).toBe("Higher range (30–39.9)");

    expect(getBMIStatus(40)).toBe("risk");
    expect(getBMIStatus(15.5)).toBe("risk");

    // Adjusted action points (23 / 27.5)
    expect(getBMIStatus(23.5, "asian-middle-eastern-black")).toBe("warning");
    expect(getBMIDescription(28, "asian-middle-eastern-black")).toContain("27.5");
  });

  it("U.S. Navy Body Fat (metric cm) and RFM", () => {
    // Male 178cm, neck 38, waist 82 -> Navy 14.0%, RFM 20.6%
    expect(
      calculateBodyFat({ gender: "male", height: 178, neck: 38, waist: 82 })
    ).toBeCloseTo(14.0, 1);
    expect(calculateRFM({ gender: "male", height: 178, waist: 82 })).toBeCloseTo(
      20.6,
      1
    );

    // Male 175cm, neck 38, waist 102 -> Navy 28.5%, RFM 29.7%
    expect(
      calculateBodyFat({ gender: "male", height: 175, neck: 38, waist: 102 })
    ).toBeCloseTo(28.5, 1);
    expect(
      calculateRFM({ gender: "male", height: 175, waist: 102 })
    ).toBeCloseTo(29.7, 1);

    // Female 165cm, neck 33, waist 72, hip 96 -> Navy 25.9%, RFM 30.2%
    expect(
      calculateBodyFat({
        gender: "female",
        height: 165,
        neck: 33,
        waist: 72,
        hip: 96,
      })
    ).toBeCloseTo(25.9, 1);
    expect(
      calculateRFM({ gender: "female", height: 165, waist: 72 })
    ).toBeCloseTo(30.2, 1);
  });

  it("Waist ratios (WHR, WHtR, ABSI in metres, BRI with guard)", () => {
    expect(calculateWHR({ waist: 82, hip: 98, gender: "male" })).toBeCloseTo(
      0.837,
      3
    );
    expect(calculateWHtR({ waist: 82, height: 178 })).toBeCloseTo(0.461, 3);
    expect(
      calculateABSI({ waist: 82, height: 178, weight: 75, gender: "male", age: 30 })
    ).toBeCloseTo(0.07455, 4);
    expect(calculateBRI({ waist: 82, height: 178 })).toBeCloseTo(2.65, 2);
    expect(() => calculateBRI({ waist: 220, height: 60 })).toThrow();
  });

  it("RHR bands (no Tachycardia), Karvonen HRR, and IPF GL points", () => {
    expect(getRHRStatus(55)).toBe("optimal");
    expect(getRHRStatus(72)).toBe("optimal");
    expect(getRHRStatus(90)).toBe("optimal");
    expect(getRHRStatus(105)).toBe("risk");
    expect(getRHRDescription(105).toLowerCase()).not.toContain("tachycardia");

    const karvonenMod = calculateKarvonenZones(30, 60, "moderate");
    // MHR 187, HRR = 127: 60 + 0.4*127 = 111, 60 + 0.59*127 = 135
    expect(karvonenMod.lower).toBe(111);
    expect(karvonenMod.upper).toBe(135);

    expect(calculateIPFGL(80, 500, "male")).toBeGreaterThan(60);
  });

  it("Part 3 explorers: Blood Pressure, VO2max, and Protein & Lean Mass", () => {
    expect(evaluateBloodPressure(116, 74).status).toBe("optimal");
    expect(evaluateBloodPressure(125, 76).category).toContain("Elevated");
    expect(evaluateBloodPressure(135, 84).category).toContain("Stage 1");
    expect(evaluateBloodPressure(146, 92).category).toContain("Stage 2");
    expect(evaluateBloodPressure(184, 122, true).emergency).toBe(true);
    expect(evaluateBloodPressure(184, 122, false).emergency).toBe(false);
    expect(evaluateBloodPressure(85, 55).status).toBe("neutral");
    expect(evaluateBloodPressure(85, 55).category).toContain("Lower than usual");

    const vo2 = calculateVO2MaxEstimate(30, 60, "male");
    // 15.3 * (187 / 60) = 47.685 -> 47.7
    expect(vo2.vo2max).toBeCloseTo(47.7, 1);
    expect(vo2.status).toBe("neutral");

    const proteinNoBf = calculateProteinAndLeanMass({
      weightKg: 70,
      heightCm: 170,
      bodyFatPct: null,
      goal: "baseline",
    });
    expect(proteinNoBf.leanBodyMassKg).toBeNull();
    expect(proteinNoBf.ffmi).toBeNull();
    expect(proteinNoBf.proteinMinG).toBe(56);

    const protein = calculateProteinAndLeanMass({
      weightKg: 80,
      heightCm: 175,
      bodyFatPct: 20,
      goal: "resistance",
    });
    expect(protein.leanBodyMassKg).toBe(64);
    expect(protein.proteinMinG).toBe(112);
    expect(protein.proteinMaxG).toBe(160);
  });

  it("BP boundary matrix, WHR 0.85/0.90 cutoffs, 18+ age gate, and body fat straddle", () => {
    expect(evaluateBloodPressure(119, 79).status).toBe("optimal");
    expect(evaluateBloodPressure(120, 79).category).toContain("Elevated");
    expect(evaluateBloodPressure(129, 79).category).toContain("Elevated");
    expect(evaluateBloodPressure(130, 79).category).toContain("Stage 1");
    expect(evaluateBloodPressure(139, 89).category).toContain("Stage 1");
    expect(evaluateBloodPressure(140, 89).category).toContain("Stage 2");
    expect(evaluateBloodPressure(139, 90).category).toContain("Stage 2");
    expect(evaluateBloodPressure(180, 120).isCrisis).toBe(true);
    expect(evaluateBloodPressure(181, 80).isCrisis).toBe(true);
    expect(evaluateBloodPressure(85, 55).status).toBe("neutral");

    // WHR cutoffs +/- 0.001
    expect(getWHRStatus(0.899, "male")).toBe("optimal");
    expect(getWHRStatus(0.9, "male")).toBe("optimal");
    expect(getWHRStatus(0.901, "male")).toBe("warning");
    expect(getWHRStatus(0.849, "female")).toBe("optimal");
    expect(getWHRStatus(0.85, "female")).toBe("optimal");
    expect(getWHRStatus(0.851, "female")).toBe("warning");

    // Age gate 18+
    expect(isUnder18Age(17)).toBe(true);
    expect(isUnder18Age(18)).toBe(false);

    // Body fat +/-4% straddle check (male <=39 optimalMax = 20)
    expect(doesBodyFatBandStraddle(22, "male", 29)).toBe(true);
    expect(doesBodyFatBandStraddle(14, "male", 29)).toBe(false);
  });

  it("Exact decimal precision for waist 92.5, lift 142.5, and weight 53.2", () => {
    expect(calculateBMI({ weight: 53.2, height: 170 })).toBeCloseTo(18.4083, 4);
    expect(calculateWHtR({ waist: 92.5, height: 175 })).toBeCloseTo(92.5 / 175, 5);
    expect(calculateWHR({ waist: 92.5, hip: 100, gender: "male" })).toBeCloseTo(0.925, 5);
    expect(calculateIPFGL(80, 142.5, "male")).toBeCloseTo(
      (calculateIPFGL(80, 285, "male") / 2),
      1
    );
  });

  it("BMR formulas (1718, 1411, 1901)", () => {
    expect(
      Math.round(
        calculateBMR({ gender: "male", weight: 75, height: 178, age: 30 })
      )
    ).toBe(1718);
    expect(
      Math.round(
        calculateRevisedHarrisBenedictBMR({
          gender: "female",
          weight: 62,
          height: 165,
          age: 28,
        })
      )
    ).toBe(1411);
    expect(
      Math.round(
        calculateOriginalHarrisBenedictBMR({
          gender: "male",
          weight: 90,
          height: 180,
          age: 45,
        })
      )
    ).toBe(1901);
  });

  it("TDEE (2662, 1857, 2166)", () => {
    const bmr1 = calculateBMR({ gender: "male", weight: 75, height: 178, age: 30 });
    expect(Math.round(calculateTDEE({ bmr: bmr1, activityLevel: "moderate" }))).toBe(
      2662
    );

    const bmr2 = calculateBMR({ gender: "female", weight: 62, height: 165, age: 28 });
    expect(Math.round(calculateTDEE({ bmr: bmr2, activityLevel: "light" }))).toBe(
      1857
    );

    const bmr3 = calculateBMR({ gender: "male", weight: 90, height: 180, age: 45 });
    expect(Math.round(calculateTDEE({ bmr: bmr3, activityLevel: "sedentary" }))).toBe(
      2166
    );
  });

  it("Tanaka MHR & Target Heart Rate zones", () => {
    expect(Math.round(calculateMHR(30))).toBe(187);
    expect(calculateTargetHeartRate(30, "moderate")).toEqual({
      lower: 94,
      upper: 131,
    });

    expect(Math.round(calculateMHR(40))).toBe(180);
    expect(calculateTargetHeartRate(40, "vigorous")).toEqual({
      lower: 126,
      upper: 153,
    });

    expect(Math.round(calculateMHR(25))).toBe(191);
    expect(calculateTargetHeartRate(25, "moderate")).toEqual({
      lower: 95,
      upper: 133,
    });
  });

  it("Water intake (1.6, 2.3, 3.1 L)", () => {
    expect(calculateWaterIntake(50)).toBeCloseTo(1.6, 1);
    expect(calculateWaterIntake(70)).toBeCloseTo(2.3, 1);
    expect(calculateWaterIntake(95)).toBeCloseTo(3.1, 1);
  });

  it("Sleep efficiency (81.3%, 78.6%)", () => {
    expect(
      calculateSleepEfficiency({
        totalTimeInBedMinutes: 8 * 60,
        totalSleepTimeMinutes: 6 * 60 + 30,
      })
    ).toBe(81.3);

    expect(
      calculateSleepEfficiency({
        totalTimeInBedMinutes: 14 * 60,
        totalSleepTimeMinutes: 11 * 60,
      })
    ).toBe(78.6);
  });

  it("Wilks 1994 coefficients (341.35, 356.76)", () => {
    expect(calculateWilks(80, 500, "male")).toBe(341.35);
    expect(calculateWilks(60, 320, "female")).toBe(356.76);
  });

  it("Daily Steps 2-bracket status and distance/calories", () => {
    // Under 60: optimal >= 8000, warning 5000..7999
    expect(getStepsStatus(7500, 45)).toBe("warning");
    expect(getStepsStatus(7500, 55)).toBe("warning");
    expect(getStepsStatus(8000, 55)).toBe("optimal");

    // 60 and over: optimal >= 6000, warning 3000..5999
    expect(getStepsStatus(5000, 62)).toBe("warning");
    expect(getStepsStatus(7000, 62)).toBe("optimal");
    expect(getStepsStatus(7500, 70)).toBe("optimal");

    // Distance & calories (0.7163 m/step, 0.04 kcal/step)
    const steps = 8500;
    expect(Math.round(((steps * 0.7163) / 1000) * 10) / 10).toBe(6.1);
    expect(Math.round(steps * 0.04)).toBe(340);
  });

  it("Phase A chart models: Weight/Waist boundaries, hidden state, and Energy sums", () => {
    // Hidden when BMI < 18.5, under 18, or adultConfirmed === false
    expect(
      getWeightAndWaistChartModel({ bmi: 18.4, whtr: 0.45, age: 25, adultConfirmed: true }).hidden
    ).toBe(true);
    expect(
      getWeightAndWaistChartModel({ bmi: 22.0, whtr: 0.45, age: 17, isUnder18: true }).hidden
    ).toBe(true);
    expect(
      getWeightAndWaistChartModel({ bmi: 22.0, whtr: 0.45, age: 25, adultConfirmed: false }).hidden
    ).toBe(true);

    // BMI 18.5 and 24.9 with WHtR 0.5 (<= 0.5 is usual waist) -> both-usual
    const at185 = getWeightAndWaistChartModel({
      bmi: 18.5,
      whtr: 0.5,
      heightCm: 170,
      age: 30,
      adultConfirmed: true,
    });
    expect(at185.hidden).toBe(false);
    expect(at185.region).toBe("both-usual");
    expect(at185.bmiUpper).toBe(25);

    const at249 = getWeightAndWaistChartModel({
      bmi: 24.9,
      whtr: 0.5,
      heightCm: 170,
      age: 30,
      adultConfirmed: true,
    });
    expect(at249.region).toBe("both-usual");

    // WHtR 0.51 (> 0.5) at BMI 24.9 -> bmi-usual-waist-above
    expect(
      getWeightAndWaistChartModel({
        bmi: 24.9,
        whtr: 0.51,
        age: 30,
        adultConfirmed: true,
      }).region
    ).toBe("bmi-usual-waist-above");

    // BMI 25 at WHtR 0.48 -> bmi-above-waist-usual
    expect(
      getWeightAndWaistChartModel({
        bmi: 25.0,
        whtr: 0.48,
        age: 30,
        adultConfirmed: true,
      }).region
    ).toBe("bmi-above-waist-usual");

    // Background selector adjusted (23 / 27.5): BMI 23.0 is above usual, 22.9 is usual
    const adj23 = getWeightAndWaistChartModel({
      bmi: 23.0,
      whtr: 0.48,
      age: 30,
      adultConfirmed: true,
      ethnicityBackground: "asian-middle-eastern-black",
    });
    expect(adj23.bmiUpper).toBe(23);
    expect(adj23.region).toBe("bmi-above-waist-usual");

    const adj229 = getWeightAndWaistChartModel({
      bmi: 22.9,
      whtr: 0.48,
      age: 30,
      adultConfirmed: true,
      ethnicityBackground: "asian-middle-eastern-black",
    });
    expect(adj229.region).toBe("both-usual");

    expect(getBMIStatus(27.5, "asian-middle-eastern-black")).toBe("warning");
    expect(
      getWeightAndWaistChartModel({
        bmi: 27.5,
        whtr: 0.51,
        age: 30,
        adultConfirmed: true,
        ethnicityBackground: "asian-middle-eastern-black",
      }).region
    ).toBe("both-above");

    // Energy and fuel chart: BMR + movement = TDEE and ±10% range
    const energy = getEnergyFuelChartModel({
      bmr: 1718,
      tdee: 2662,
      proteinRange: { min: 112, max: 144, goal: "Active" },
    });
    expect(energy.hasData).toBe(true);
    expect(energy.restingKcal).toBe(1718);
    expect(energy.movementKcal).toBe(944);
    expect(energy.restingKcal + energy.movementKcal).toBe(energy.totalKcal);
    expect(energy.tdeeRange).toEqual({ min: 2396, max: 2928 });
    expect(energy.proteinStrip?.kcalMin).toBe(448);
    expect(energy.proteinStrip?.kcalMax).toBe(576);
  });

  it("Dashboard tips BMI cutoffs respect ethnicityBackground (23 vs 25)", () => {
    const hasWeightTip = (bmi: number, ethnicityBackground?: "general" | "asian-middle-eastern-black") =>
      getTipsForMetrics({ bmi }, { ethnicityBackground }).some((t) => t.id === "weight-management");

    // Standard cutoff (25): 24.9 -> false, 25.0 -> true
    expect(hasWeightTip(24.9, "general")).toBe(false);
    expect(hasWeightTip(25.0, "general")).toBe(true);

    // Adjusted cutoff (23): 22.9 -> false, 23.0 -> true
    expect(hasWeightTip(22.9, "asian-middle-eastern-black")).toBe(false);
    expect(hasWeightTip(23.0, "asian-middle-eastern-black")).toBe(true);

    // Low-weight guard suppresses weight-management tip even if never triggered above
    expect(hasWeightTip(18.4, "general")).toBe(false);
  });

  it("Phase B Pip copy: status-driven lines and empty-section suppression", () => {
    // Empty metrics -> null across all 4 Pip placements
    expect(getHeroPipLine({})).toBeNull();
    expect(getCardioPipLine({})).toBeNull();
    expect(getMetabolicPipLine({})).toBeNull();
    expect(getLifestylePipLine({})).toBeNull();

    // Hero: low-weight guard overrides
    expect(getHeroPipLine({ bmi: 18.4 }, { age: 24 })?.body).toBe(
      PIP_HERO_LINES.lowWeight
    );
    // Hero: under 18
    expect(getHeroPipLine({ bmi: 21 }, { age: 16, isUnder18: true })?.body).toBe(
      PIP_HERO_LINES.under18OrUnconfirmed
    );
    // Hero: BMI usual + WHtR > 0.5
    expect(getHeroPipLine({ bmi: 22.5, whtr: 0.54 }, { age: 30 })?.body).toBe(
      PIP_HERO_LINES.bmiUsualWaistPeek
    );
    // Hero: all usual
    expect(
      getHeroPipLine({ bmi: 22.5, restingHeartRate: 68 }, { age: 30 })?.body
    ).toBe(PIP_HERO_LINES.allUsual);

    // Cardio: risk vs warning vs optimal vs tracked-only
    expect(
      getCardioPipLine({
        bloodPressure: { systolic: 146, diastolic: 92, category: "Stage 2" },
      })?.body
    ).toBe(PIP_CARDIO_LINES.clinicianChat);
    expect(getCardioPipLine({ restingHeartRate: 88 })?.body).toBe(
      PIP_CARDIO_LINES.inUsualRange
    );
    expect(getCardioPipLine({ restingHeartRate: 70 })?.body).toBe(
      PIP_CARDIO_LINES.inUsualRange
    );
    expect(getCardioPipLine({ mhr: 188 })?.body).toBe(
      PIP_CARDIO_LINES.trackedOnly
    );

    // Metabolism: low-weight vs TDEE vs BMR-only
    expect(getMetabolicPipLine({ bmi: 18.2, tdee: 2000 })?.body).toBe(
      PIP_METABOLIC_LINES.lowWeight
    );
    expect(getMetabolicPipLine({ bmr: 1628, tdee: 2523 })?.body).toBe(
      PIP_METABOLIC_LINES.hasTdee
    );
    expect(getMetabolicPipLine({ bmr: 1628 })?.body).toBe(
      PIP_METABOLIC_LINES.bmrOrOtherOnly
    );

    // Lifestyle: steps & sleep
    expect(
      getLifestylePipLine(
        { dailySteps: 9000, sleepEfficiency: 88 },
        { age: 35 }
      )?.body
    ).toBe(PIP_LIFESTYLE_LINES.stepsAndSleepUsual);
    expect(
      getLifestylePipLine({ dailySteps: 5000 }, { age: 35 })?.body
    ).toBe(PIP_LIFESTYLE_LINES.stepsWorthAPeek);
    expect(getLifestylePipLine({ sleepEfficiency: 78 })?.body).toBe(
      PIP_LIFESTYLE_LINES.sleepWorthAPeek
    );
    expect(getLifestylePipLine({ waterIntake: 2.3 })?.body).toBe(
      PIP_LIFESTYLE_LINES.trackedOnly
    );
  });

  it("Phase C charts: Heart Zones guards, String Test equality, and Energy slider reset", () => {
    // Heart Zones: missing age hides chart
    expect(getHeartZonesChartModel({ restingHR: 70 }).visible).toBe(false);

    // Heart Zones: restingHR >= mhr disables Karvonen toggle & stays on Tanaka
    const mhrAt30 = Math.round(calculateMHR(30)); // 187
    const oddRhr = getHeartZonesChartModel({
      age: 30,
      restingHR: mhrAt30,
      method: "karvonen",
    });
    expect(oddRhr.visible).toBe(true);
    expect(oddRhr.karvonenAvailable).toBe(false);
    expect(oddRhr.method).toBe("tanaka");

    // Valid Karvonen + targetRange preserved
    const validHr = getHeartZonesChartModel({
      age: 29,
      restingHR: 70,
      targetHeartRate: { lower: 132, upper: 160 },
      method: "karvonen",
    });
    expect(validHr.visible).toBe(true);
    expect(validHr.karvonenAvailable).toBe(true);
    expect(validHr.method).toBe("karvonen");
    expect(validHr.zones).toHaveLength(5);
    expect(validHr.targetRange).toEqual({ lower: 141, upper: 175 });

    // String test: waist === half height -> diffCm === 0
    const equalString = getStringTestChartModel({ waistWho: 85, heightCm: 170 });
    expect(equalString.hasData).toBe(true);
    expect(equalString.halfHeightCm).toBe(85);
    expect(equalString.diffCm).toBe(0);
    expect(equalString.comparisonLabel).toBe("Matches half your height");

    // String test: waist > half height
    const overString = getStringTestChartModel({ waistWho: 99, heightCm: 170 });
    expect(overString.diffCm).toBe(14);
    expect(overString.comparisonLabel).toBe("14.0 cm over half height");

    // Energy what-if slider & reset returning to saved activity level
    const previewed = getEnergyWhatIfModel({
      bmr: 1628,
      activityLevel: "moderate",
      previewLevel: "very-active",
    });
    expect(previewed.isModified).toBe(true);
    expect(previewed.totalKcal).toBe(Math.round(1628 * 1.9));

    const reset = getEnergyWhatIfModel({
      bmr: 1628,
      activityLevel: "moderate",
      previewLevel: previewed.savedLevel,
    });
    expect(reset.isModified).toBe(false);
    expect(reset.activeLevel).toBe("moderate");
    expect(reset.totalKcal).toBe(Math.round(1628 * 1.55));
  });

  it("Phase D Weight/Waist status-to-chip mapping respects clinicalConfig", () => {
    // BMI 26.1 (warning) + WHtR 0.526 (warning) -> "Worth a peek" (NOT clinician chat)
    const p1Chip = getWeightAndWaistChartModel({
      bmi: 26.1,
      whtr: 0.526,
      heightCm: 175,
      age: 29,
      adultConfirmed: true,
    });
    expect(p1Chip.region).toBe("both-above");
    expect(p1Chip.status).toBe("warning");
    expect(p1Chip.statusLabel).toBe("Worth a peek");

    // WHtR >= 0.6 (risk) -> "Worth a chat with a clinician"
    const riskChip = getWeightAndWaistChartModel({
      bmi: 31.1,
      whtr: 0.612,
      heightCm: 170,
      age: 72,
      adultConfirmed: true,
    });
    expect(riskChip.status).toBe("risk");
    expect(riskChip.statusLabel).toBe("Worth a chat with a clinician");

    // Both usual -> "In the usual range"
    const usualChip = getWeightAndWaistChartModel({
      bmi: 22.0,
      whtr: 0.46,
      heightCm: 175,
      age: 30,
      adultConfirmed: true,
    });
    expect(usualChip.status).toBe("optimal");
    expect(usualChip.statusLabel).toBe("In the usual range");
  });

  it("Phase E visuals: Body fat two methods, Steps path, Sleep minutes/hr, Water glasses", () => {
    // Body fat: <= 5 points diff -> no difference note
    const bfAgree = getBodyFatTwoMethodsModel({
      navy: 22.0,
      rfm: 25.0,
      gender: "male",
      age: 30,
    });
    expect(bfAgree.hasData).toBe(true);
    expect(bfAgree.diffPoints).toBe(3.0);
    expect(bfAgree.showsDifferenceNote).toBe(false);

    // Body fat: > 5 points diff -> shows difference note
    const bfDiffer = getBodyFatTwoMethodsModel({
      navy: 14.0,
      rfm: 20.6,
      gender: "male",
      age: 30,
    });
    expect(bfDiffer.diffPoints).toBe(6.6);
    expect(bfDiffer.showsDifferenceNote).toBe(true);

    // Body fat: single method only
    const bfSingle = getBodyFatTwoMethodsModel({ rfm: 24.5 });
    expect(bfSingle.hasData).toBe(true);
    expect(bfSingle.singleMethodLabel).toBe("RFM");

    // Steps path: age < 60 uses 8000, age >= 60 uses 6000
    const stepsUnder60 = getStepsPathModel({ dailySteps: 5000, age: 45 });
    expect(stepsUnder60.targetSteps).toBe(8000);
    expect(stepsUnder60.stepsToTarget).toBe(3000);
    expect(stepsUnder60.targetReached).toBe(false);
    expect(stepsUnder60.headlineText).toContain("3,000 steps to your target");

    const stepsSeniorReached = getStepsPathModel({ dailySteps: 6500, age: 62 });
    expect(stepsSeniorReached.targetSteps).toBe(6000);
    expect(stepsSeniorReached.stepsToTarget).toBe(0);
    expect(stepsSeniorReached.targetReached).toBe(true);

    // Sleep: 87.5% -> rounds 52.5 to 53 minutes
    const sleep = getSleepEverydayModel({ sleepEfficiency: 87.5 });
    expect(sleep.minutesAsleepPerHour).toBe(53);
    expect(sleep.everydayLine).toBe("About 53 minutes asleep for every hour in bed");

    // Water: 2.3 L at 250 mL/glass -> rounds 9.2 to 9 glasses
    const water = getWaterEverydayModel({ waterIntakeL: 2.3 });
    expect(water.glassMl).toBe(WATER_GLASS_ML);
    expect(water.glasses).toBe(9);
    expect(water.everydayLine).toContain("About 9 glasses of 250 mL");
  });

  it("Phase F metric explainers: every dashboard metric has a complete entry", () => {
    expect(ALL_DASHBOARD_METRIC_IDS).toHaveLength(20);
    for (const id of ALL_DASHBOARD_METRIC_IDS) {
      const e = getMetricExplainer(id, {
        gender: "male",
        age: 30,
        ethnicityBackground: "general",
      });
      expect(e.id).toBe(id);
      expect(e.formulaPlain.length).toBeGreaterThan(10);
      expect(e.usualRange.length).toBeGreaterThan(5);
      expect(e.whatMovesIt.length).toBeGreaterThan(10);
      expect(e.howToMeasure.length).toBeGreaterThan(10);
      expect(e.pipLine.length).toBeGreaterThan(10);
      expect(e.calculatorTo.startsWith("/calculators/")).toBe(true);
    }

    // Adjusted BMI background & senior steps target reflected dynamically
    expect(
      getMetricExplainer("bmi", { ethnicityBackground: "asian-middle-eastern-black" })
        .usualRange
    ).toContain("18.5–22.9");
    expect(getMetricExplainer("steps", { age: 65 }).usualRange).toContain("6,000");
  });

  it("Phase G what-if playground: guards, sleep gating, recalculation, reset, and Pip exploring line", () => {
    const recordedMetrics = {
      bmi: 26.1,
      bodyFatPercentage: 22.1,
      rfm: 26.0,
      whtr: 0.53,
      whr: 0.92,
      bmr: 1754,
      tdee: 2718,
      waterIntake: 2.4,
      dailySteps: 5000,
      sleepEfficiency: 87.5,
      ipfGlScore: 72.5,
    };
    const recordedProfile = {
      gender: "male" as const,
      age: 29,
      weight: 80,
      height: 175,
      waistWho: 92,
      hip: 100,
      activityLevel: "moderate" as const,
    };

    // 1. Sleep slider hidden when timeInBedMinutes/totalSleepMinutes are missing
    const noSleepAvail = getPlaygroundSliderAvailability(
      recordedMetrics,
      recordedProfile
    );
    expect(noSleepAvail.showWeight).toBe(true);
    expect(noSleepAvail.showWaist).toBe(true);
    expect(noSleepAvail.showSteps).toBe(true);
    expect(noSleepAvail.showSleep).toBe(false);

    // 2. Under-18 users NEVER see weight or waist sliders
    const under18Avail = getPlaygroundSliderAvailability(recordedMetrics, {
      ...recordedProfile,
      age: 16,
      isUnder18: true,
    });
    expect(under18Avail.showWeight).toBe(false);
    expect(under18Avail.showWaist).toBe(false);

    // 3. Low-weight / low-fat users NEVER see weight or waist sliders
    const lowWeightAvail = getPlaygroundSliderAvailability(
      { ...recordedMetrics, bmi: 18.2 },
      { ...recordedProfile, weight: 55.7 }
    );
    expect(lowWeightAvail.showWeight).toBe(false);
    expect(lowWeightAvail.showWaist).toBe(false);

    // 4. Weight & waist sliders update dependent metrics, leave ipfGlScore & Navy untouched
    const played = computeEffectiveDashboardState(
      recordedMetrics,
      { ...recordedProfile, timeInBedMinutes: 480, totalSleepMinutes: 420 },
      { weightKg: 74, waistWhoCm: 86 }
    );
    expect(played.hasAnyChange).toBe(true);
    expect(played.effectiveMetrics.bmi).toBe(24.2);
    expect(played.effectiveMetrics.ipfGlScore).toBe(72.5);
    expect(played.effectiveMetrics.bodyFatPercentage).toBe(22.1);
    expect(played.changedKeys.has("bmi")).toBe(true);
    expect(played.changedKeys.has("whtr")).toBe(true);
    expect(played.changedKeys.has("ipfGlScore")).toBe(false);
    expect(played.changedKeys.has("bodyFatPercentage")).toBe(false);

    // Pip switches to neutral exploring line while sliders are active
    expect(
      getHeroPipLine(played.effectiveMetrics, played.effectiveProfile, played.hasAnyChange)?.body
    ).toBe(PIP_HERO_LINES.exploring);

    // Tips stay tied to RECORDED metrics (BMI 26.1 -> tip present even when played BMI is 24.2)
    expect(
      getTipsForMetrics(recordedMetrics, recordedProfile).some(
        (t) => t.id === "weight-management"
      )
    ).toBe(true);

    // 5. Reset returns everything to recorded values & What Moved strip is empty at rest
    const reset = computeEffectiveDashboardState(
      recordedMetrics,
      recordedProfile,
      {}
    );
    expect(reset.hasAnyChange).toBe(false);
    expect(reset.changedKeys.size).toBe(0);
    expect(reset.effectiveMetrics).toEqual(recordedMetrics);
    expect(getWhatMovedList(recordedMetrics, reset.effectiveMetrics, reset.changedKeys)).toEqual([]);

    // 6. What Moved list returns exact pairs after Weight & Waist changes
    const moved = getWhatMovedList(
      recordedMetrics,
      played.effectiveMetrics,
      played.changedKeys
    );
    const bmiMoved = moved.find((m) => m.key === "bmi");
    expect(bmiMoved).toEqual({
      key: "bmi",
      label: "BMI",
      recordedText: "26.1",
      effectiveText: "24.2",
      deltaText: "−1.9",
    });
    expect(moved.some((m) => m.key === "whtr")).toBe(true);
    expect(moved.some((m) => m.key === "ipfGlScore")).toBe(false);
  });

  it("Step 9a views, filters (warning+risk), and compare FIFO pin replacement", () => {
    const items = buildDashboardMetricItems(
      {
        bmi: 26.1, // warning
        whtr: 0.61, // risk
        restingHeartRate: 68, // optimal
      },
      { gender: "male", age: 30, height: 175, waistWho: 106.8 }
    );

    // "Worth a peek" filter includes BOTH warning and risk
    const peek = filterDashboardMetricItems(items, "all", true);
    expect(peek.map((i) => i.metricId)).toEqual(["bmi", "whtr"]);

    // Filter with no matches
    const none = filterDashboardMetricItems(items, "cardiovascular", true);
    expect(none).toEqual([]);

    // Compare mode: pin 1, pin 2, pinning 3rd replaces oldest (FIFO)
    const p1 = toggleComparePin([], "bmi");
    expect(p1.nextPins).toEqual(["bmi"]);
    expect(p1.replacedId).toBeUndefined();
    const p2 = toggleComparePin(p1.nextPins, "whtr");
    expect(p2.nextPins).toEqual(["bmi", "whtr"]);
    expect(p2.replacedId).toBeUndefined();
    const p3 = toggleComparePin(p2.nextPins, "rhr");
    expect(p3.nextPins).toEqual(["whtr", "rhr"]);
    expect(p3.replacedId).toBe("bmi");

    // Unpinning removes only the targeted metric; unpinning all clears compare
    const u1 = toggleComparePin(p3.nextPins, "whtr");
    expect(u1.nextPins).toEqual(["rhr"]);
    expect(u1.replacedId).toBeUndefined();
    const u2 = toggleComparePin(u1.nextPins, "rhr");
    expect(u2.nextPins).toEqual([]);
    expect(u2.replacedId).toBeUndefined();
  });

  it("Step 9b-1 unit conversions, display helpers, and recorded-only export formatter", () => {
    // Round-trips
    expect(lbsToKg(kgToLbs(80))).toBeCloseTo(80, 6);
    expect(inchesToCm(cmToInches(175))).toBeCloseTo(175, 6);
    expect(flOzToLiters(litersToFlOz(2.4))).toBeCloseTo(2.4, 6);

    // Display helpers (1 decimal precision on imperial height for tight round-trips)
    expect(cmToFeetInches(175)).toEqual({ feet: 5, inches: 8.9 });
    expect(formatHeightValue(175, "metric")).toBe("175.0 cm");
    expect(formatHeightValue(175, "imperial")).toBe("5 ft 8.9 in");
    expect(formatWeight(80, "metric").full).toBe("80.0 kg");
    expect(formatWeight(80, "imperial").full).toBe("176.4 lb");
    expect(formatLength(92, "imperial").full).toBe("36.2 in");
    expect(formatWater(2.4, "metric").full).toBe("2.4 L");
    expect(formatWater(2.4, "imperial").full).toBe("81 fl oz");
    expect(mlToFlOz(250)).toBeCloseTo(8.45, 2);

    // Recorded-only copy formatter with explicit units (ignores playground)
    const recordedTextMetric = formatRecordedNumbersText(
      { bmi: 26.1, waterIntake: 2.4, lbm: 60.5 },
      { weight: 80, height: 175, waistWho: 92, gender: "male", age: 29 },
      "metric"
    );
    expect(recordedTextMetric.startsWith("FitFocus numbers v1\n")).toBe(true);
    expect(recordedTextMetric).toContain("weight: 80.0 kg");
    expect(recordedTextMetric).toContain("height: 175.0 cm");
    expect(recordedTextMetric).toContain("waist_who: 92.0 cm");
    expect(recordedTextMetric).toContain("bmi: 26.1 kg/m²");
    expect(recordedTextMetric).toContain("lean_mass: 60.5 kg");
    expect(recordedTextMetric).toContain("water: 2.4 L");
    expect(recordedTextMetric.endsWith("Estimates only. Keep this somewhere private.")).toBe(true);

    const recordedTextImperial = formatRecordedNumbersText(
      { bmi: 26.1, waterIntake: 2.4, lbm: 60.5 },
      { weight: 80, height: 175, waistWho: 92 },
      "imperial"
    );
    expect(recordedTextImperial).toContain("weight: 176.4 lb");
    expect(recordedTextImperial).toContain("height: 5 ft 8.9 in");
    expect(recordedTextImperial).toContain("waist_who: 36.2 in");
    expect(recordedTextImperial).toContain("lean_mass: 133.4 lb");
    expect(recordedTextImperial).toContain("water: 81 fl oz");

    // Image height scales cleanly from 1 metric up to 20 metrics without clipping
    const oneItem = buildDashboardMetricItems({ bmi: 26.1 }, { height: 175 }, "imperial");
    expect(oneItem).toHaveLength(1);
    expect(computeSummaryImageHeight(oneItem)).toBeGreaterThanOrEqual(250);
    const manyItems = Array.from({ length: 20 }, (_, i) => ({
      ...oneItem[0],
      metricId: oneItem[0].metricId,
      title: `Metric ${i}`,
    }));
    expect(computeSummaryImageHeight(manyItems)).toBeGreaterThan(1000);
  });

  it("Step 9b-2 INPUT_LIMITS snapshot & strict paste-numbers parser", () => {
    // Preserve exact per-calculator limits (never flattened)
    expect(INPUT_LIMITS.bmi.weight).toEqual({ min: 30, max: 250 });
    expect(INPUT_LIMITS.waterIntake.weight).toEqual({ min: 20, max: 200 });
    expect(INPUT_LIMITS.waistRatios.weight).toEqual({ min: 30, max: 300 });
    expect(INPUT_LIMITS.wilks.weight).toEqual({ min: 40, max: 200 });
    expect(INPUT_LIMITS.bodyFat.hip).toEqual({ min: 50, max: 200 });
    expect(INPUT_LIMITS.waistRatios.hip).toEqual({ min: 40, max: 200 });
    expect(INPUT_LIMITS.heartRate.restingHR).toEqual({ min: 30, max: 130 });
    expect(INPUT_LIMITS.vo2max.restingHR).toEqual({ min: 35, max: 130 });

    // Full round-trip (metric & imperial) within half-step tolerance
    const baseMetrics = {
      bmi: 26.1,
      dailySteps: 8200,
      bloodPressure: { systolic: 118, diastolic: 76, category: "Normal" },
      restingHeartRate: 68,
    };
    const baseProfile = {
      weight: 80,
      height: 175,
      waistWho: 92,
      hip: 100,
      age: 29,
      gender: "male" as const,
      activityLevel: "moderate" as const,
      restingHR: 68,
      timeInBedMinutes: 480,
      totalSleepMinutes: 420,
    };

    const exportedMetric = formatRecordedNumbersText(baseMetrics, baseProfile, "metric");
    const parsedMetric = parseImportedNumbers(exportedMetric, "metric");
    expect(parsedMetric.rejectedLines).toEqual([]);
    expect(parsedMetric.ignoredCalculatedKeys).toContain("bmi");
    expect(parsedMetric.inputs.weightKg).toBeCloseTo(80, 1);
    expect(parsedMetric.inputs.heightCm).toBeCloseTo(175, 1);
    expect(parsedMetric.inputs.steps).toBe(8200);
    expect(parsedMetric.inputs.systolic).toBe(118);
    expect(parsedMetric.inputs.diastolic).toBe(76);

    // Recompute produces finite numbers (no NaN) for every metric
    const recomputed = computeMetricsFromImportedInputs(parsedMetric.inputs);
    expect(Number.isFinite(recomputed.metrics.bmi)).toBe(true);
    expect(Number.isFinite(recomputed.metrics.tdee)).toBe(true);
    expect(Number.isFinite(recomputed.metrics.mhr)).toBe(true);
    expect(Number.isFinite(recomputed.metrics.waterIntake)).toBe(true);
    expect(Number.isFinite(recomputed.metrics.sleepEfficiency)).toBe(true);
    expect(Number.isFinite(recomputed.metrics.targetHeartRate?.lower)).toBe(true);
    expect(Number.isFinite(recomputed.metrics.targetHeartRate?.upper)).toBe(true);

    const exportedImp = formatRecordedNumbersText(baseMetrics, baseProfile, "imperial");
    const parsedImp = parseImportedNumbers(exportedImp, "imperial");
    expect(parsedImp.rejectedLines).toEqual([]);
    expect(parsedImp.inputs.heightCm!).toBeCloseTo(175, 0);
    expect(Math.abs(parsedImp.inputs.heightCm! - 175)).toBeLessThanOrEqual(0.15);
    expect(Math.abs(parsedImp.inputs.waistWhoCm! - 92)).toBeLessThanOrEqual(0.15);

    // CRLF, blank lines, duplicate keys, unknown/dangerous keys, comma decimal, out-of-range
    const dirty = [
      "FitFocus numbers v1",
      "",
      "WEIGHT: 80.0 kg",
      "weight: 81.0 kg",
      "height: 175,5 cm",
      "waist_who: 999 cm",
      "__proto__: 1",
      "<img onerror=alert(1)>: 5",
      "bmi: 22.0 kg/m²",
    ].join("\r\n");
    const dirtyRes = parseImportedNumbers(dirty, "metric");
    expect(dirtyRes.ignoredCalculatedKeys).toEqual(["bmi"]);
    expect(dirtyRes.rejectedLines.length).toBeGreaterThanOrEqual(5);
    expect(dirtyRes.acceptedRows.map((r) => r.key)).toEqual(["weight"]);

    // 100 KB input rejected immediately
    const huge = "FitFocus numbers v1\n" + "weight: 80 kg\n".repeat(8000);
    const hugeRes = parseImportedNumbers(huge, "metric");
    expect(hugeRes.tooLarge).toBe(true);
    expect(hugeRes.acceptedRows).toEqual([]);

    // Under-18 imports nothing & computes nothing
    const minor = "FitFocus numbers v1\nweight: 60 kg\nheight: 170 cm\nage: 16 years";
    const minorRes = parseImportedNumbers(minor, "metric");
    expect(minorRes.under18).toBe(true);
    expect(minorRes.acceptedRows).toEqual([]);
    expect(computeMetricsFromImportedInputs(minorRes.inputs)).toEqual({
      metrics: {},
      profile: {},
    });
  });

  it("Step 9c count-up exactness, once-per-visit, celebration paste guard, simple/detail captions, and PNG commas", () => {
    // PNG thousands formatting (copied text stays unformatted; decimals like 0.0790 untouched)
    expect(formatPngDisplayValue("1754", "kcal")).toBe("1,754 kcal");
    expect(formatPngDisplayValue("8200", "")).toBe("8,200");
    expect(formatPngDisplayValue("26.1", "kg/m²")).toBe("26.1 kg/m²");
    expect(formatPngDisplayValue("0.0790", "")).toBe("0.0790");

    // Count-up plain-numeric guard (composite values never animate)
    expect(isPlainNumericDisplay(26.1)).toBe(true);
    expect(isPlainNumericDisplay("2,718")).toBe(true);
    expect(isPlainNumericDisplay("118/76")).toBe(false);
    expect(isPlainNumericDisplay("94-131")).toBe(false);
    expect(isPlainNumericDisplay("5 ft 8.9 in")).toBe(false);

    // Count-up ends at exact target value with zero drift
    expect(computeCountUpValue(26.1, 0, 1)).toBe(0);
    expect(computeCountUpValue(26.1, 1, 1)).toBe(26.1);
    expect(computeCountUpValue(2718, 1, 0)).toBe(2718);

    // Once-per-visit flag
    resetDashboardAnimationFlag();
    expect(getHasAnimatedDashboardOnce()).toBe(false);
    markDashboardAnimatedOnce();
    expect(getHasAnimatedDashboardOnce()).toBe(true);
    resetDashboardAnimationFlag();

    // Celebration threshold, dismiss, and paste exclusion
    expect(CELEBRATION_COPY(13)).toBe("You've explored all 13 tools. Nice curiosity!");
    expect(
      shouldShowCelebration({
        triedCount: 12,
        totalCount: 13,
        dismissed: false,
        lastFilledByPaste: false,
      })
    ).toBe(false);
    expect(
      shouldShowCelebration({
        triedCount: 13,
        totalCount: 13,
        dismissed: false,
        lastFilledByPaste: true,
      })
    ).toBe(false);
    expect(
      shouldShowCelebration({
        triedCount: 13,
        totalCount: 13,
        dismissed: true,
        lastFilledByPaste: false,
      })
    ).toBe(false);
    expect(
      shouldShowCelebration({
        triedCount: 13,
        totalCount: 13,
        dismissed: false,
        lastFilledByPaste: false,
      })
    ).toBe(true);

    // Simple vs Detail caption keeps full text for AT & preserves status/safety wording in both modes
    const simpleCap = buildChartCaptionState({
      simpleLine: "92.0 cm vs 87.5 cm half height (4.5 cm over half height).",
      fullCaption: "Full string test explanation with folding guide.",
      copyDepth: "simple",
      expanded: false,
      statusOrSafetyNote: "Worth a peek — informational guide.",
    });
    expect(simpleCap.visibleText).toContain("92.0 cm");
    expect(simpleCap.srOnlyFullText).toBe("Full string test explanation with folding guide.");
    expect(simpleCap.showExpandToggle).toBe(true);
    expect(simpleCap.safetyNote).toBe("Worth a peek — informational guide.");

    const detailCap = buildChartCaptionState({
      simpleLine: "92.0 cm vs 87.5 cm half height (4.5 cm over half height).",
      fullCaption: "Full string test explanation with folding guide.",
      copyDepth: "detail",
      expanded: false,
      statusOrSafetyNote: "Worth a peek — informational guide.",
    });
    expect(detailCap.visibleText).toBe("Full string test explanation with folding guide.");
    expect(detailCap.srOnlyFullText).toBeNull();
    expect(detailCap.showExpandToggle).toBe(false);
    expect(detailCap.safetyNote).toBe("Worth a peek — informational guide.");

    // Start over clears pasted metrics, profile, and lastFilledByPaste flag completely
    storage.setMetricsFromPaste({ bmi: 26.1 }, { weight: 80, height: 175 });
    expect(storage.wasLastFilledByPaste()).toBe(true);
    expect(storage.getMetrics().bmi).toBe(26.1);
    storage.clearAll();
    expect(storage.wasLastFilledByPaste()).toBe(false);
    expect(storage.getMetrics()).toEqual({});
    expect(storage.getProfile()).toEqual({});

    // Clinician copy review edge cases: RHR 60-100, <60 fit-people note, underweight BMI hero copy
    expect(getRHRStatus(55)).toBe("optimal");
    expect(getRHRDescription(55)).toContain("common in fit people");
    expect(getRHRStatus(80)).toBe("optimal");
    expect(getRHRStatus(95)).toBe("optimal");
    expect(getRHRDescription(95)).toContain("Upper end of usual");
    expect(getRHRStatus(101)).toBe("risk");

    const lowBmiPip = getHeroPipLine({ bmi: 17.5, whtr: 0.44 }, {});
    expect(lowBmiPip?.body).toBe(PIP_HERO_LINES.lowWeight);
    expect(lowBmiPip?.body).not.toContain("a little higher");
    expect(PIP_HERO_LINES.bmiLowWaistUsual).toContain("below the usual range");

    // Exact boundary checks matching clinician packet
    expect(getBMIStatus(24.9, "general")).toBe("optimal");
    expect(getBMIStatus(25.0, "general")).toBe("warning");
    expect(getBMIStatus(22.9, "asian-middle-eastern-black")).toBe("optimal");
    expect(getBMIStatus(23.0, "asian-middle-eastern-black")).toBe("warning");
    expect(getRHRStatus(60)).toBe("optimal");
    expect(getRHRStatus(100)).toBe("optimal");
    expect(getRHRStatus(101)).toBe("risk");

    // WHtR, WHR, BP, Steps, Sleep, and Age boundary tests
    expect(getWHtRStatus(0.4)).toBe("optimal");
    expect(getWHtRStatus(0.5)).toBe("warning");
    expect(getWHtRStatus(0.6)).toBe("risk");

    expect(getWHRStatus(0.9, "male")).toBe("optimal");
    expect(getWHRStatus(0.901, "male")).toBe("warning");
    expect(getWHRStatus(0.85, "female")).toBe("optimal");
    expect(getWHRStatus(0.851, "female")).toBe("warning");

    expect(evaluateBloodPressure(179, 119).isCrisis).toBe(false);
    expect(evaluateBloodPressure(180, 119).isCrisis).toBe(true);
    expect(evaluateBloodPressure(179, 120).isCrisis).toBe(true);
    expect(evaluateBloodPressure(180, 120).isCrisis).toBe(true);
    expect(evaluateBloodPressure(180, 120, true).guidance).toContain("A top number of 180 or higher, or a bottom number of 120 or higher, is very high.");
    expect(evaluateBloodPressure(90, 60).status).toBe("optimal");
    expect(evaluateBloodPressure(89, 59).status).toBe("neutral");

    expect(getStepsStatus(5999, 60)).toBe("warning");
    expect(getStepsStatus(6000, 60)).toBe("optimal");
    expect(getStepsStatus(7999, 59)).toBe("warning");
    expect(getStepsStatus(8000, 59)).toBe("optimal");

    expect(getSleepEfficiencyStatus(84.9)).toBe("warning");
    expect(getSleepEfficiencyStatus(85)).toBe("optimal");

    expect(isUnder18Age(17)).toBe(true);
    expect(isUnder18Age(18)).toBe(false);
  });

  it("Final clinical guardrails: low-weight tips, playground hide rules, weight floor, BP Stage 1", () => {
    // Low-weight users do NOT get weight-loss or 150-min exercise nudge tips
    const lowTips = getTipsForMetrics({ bmi: 17.4 }, { age: 28, gender: "female" });
    expect(lowTips.some((t) => t.id === "weight-management")).toBe(false);
    expect(lowTips.some((t) => t.id === "general-wellness")).toBe(false);

    // Playground weight/waist sliders hidden for under-18 and low-weight users
    const minorAvail = getPlaygroundSliderAvailability(
      { bmi: 22.0 },
      { age: 16, weight: 60, height: 165 }
    );
    expect(minorAvail.showWeight).toBe(false);
    expect(minorAvail.showWaist).toBe(false);

    const lowAvail = getPlaygroundSliderAvailability(
      { bmi: 17.4 },
      { age: 28, weight: 48, height: 166, waistWho: 64 }
    );
    expect(lowAvail.showWeight).toBe(false);
    expect(lowAvail.showWaist).toBe(false);

    // Weight slider hard floor is 40 kg
    const lightAdultAvail = getPlaygroundSliderAvailability(
      { bmi: 19.5 },
      { age: 30, weight: 41, height: 145 }
    );
    expect(lightAdultAvail.weightRange?.min).toBeGreaterThanOrEqual(40);

    // BP Stage 1 wording includes repeat-readings guidance
    const stage1 = evaluateBloodPressure(135, 84);
    expect(stage1.status).toBe("warning");
    expect(stage1.guidance).toContain("Repeat readings on different days help confirm this.");
  });
});
