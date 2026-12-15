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

describe("FitFocus Formula Verification", () => {
  it("BMI exact boundaries (18.5, 25, 30)", () => {
    const bmi185 = calculateBMI({ weight: 74, height: 200 });
    expect(bmi185).toBeCloseTo(18.5, 1);
    expect(getBMIStatus(bmi185)).toBe("optimal");
    expect(getBMIDescription(bmi185)).toBe("Healthy Weight");

    const bmi25 = calculateBMI({ weight: 100, height: 200 });
    expect(bmi25).toBeCloseTo(25.0, 1);
    expect(getBMIStatus(bmi25)).toBe("warning");
    expect(getBMIDescription(bmi25)).toBe("Overweight");

    const bmi30 = calculateBMI({ weight: 120, height: 200 });
    expect(bmi30).toBeCloseTo(30.0, 1);
    expect(getBMIStatus(bmi30)).toBe("risk");
    expect(getBMIDescription(bmi30)).toBe("Obesity Class I");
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

  it("Waist ratios (WHR, WHtR, ABSI, BRI)", () => {
    expect(calculateWHR({ waist: 82, hip: 98, gender: "male" })).toBeCloseTo(
      0.837,
      3
    );
    expect(calculateWHtR({ waist: 82, height: 178 })).toBeCloseTo(0.461, 3);
    expect(
      calculateABSI({ waist: 82, height: 178, weight: 75, gender: "male", age: 30 })
    ).toBeCloseTo(0.74551, 4);
    expect(calculateBRI({ waist: 82, height: 178 })).toBeCloseTo(2.65, 2);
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
});
