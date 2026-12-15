import React, { useState, useEffect, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Flame } from "lucide-react";
import {
  calculateBMR,
  calculateRevisedHarrisBenedictBMR,
  calculateOriginalHarrisBenedictBMR,
} from "@/utils/calculators";
import { storage } from "@/utils/storage";
import BMRInputForm, { BMRFormula } from "./bmr/BMRInputForm";
import BMRResults from "./bmr/BMRResults";
import BMRInfoSection from "./bmr/BMRInfoSection";
import {
  NeoNatureCard,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const BMRCalculator = () => {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [formula, setFormula] = useState<BMRFormula>("mifflin-st-jeor");

  const [bmr, setBmr] = useState<number>(0);
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.weight) setWeight(profile.weight);
    if (profile.height) setHeight(profile.height);
    if (profile.age) setAge(profile.age);
    if (profile.gender && (profile.gender === "male" || profile.gender === "female")) {
      setGender(profile.gender);
    }

    if (
      profile.weight &&
      profile.height &&
      profile.age &&
      (profile.gender === "male" || profile.gender === "female")
    ) {
      calculateBmrValue(
        profile.weight,
        profile.height,
        profile.age,
        profile.gender,
        formula,
        false
      );
    }
  }, []);

  const calculateBmrValue = (
    weightValue: number,
    heightValue: number,
    ageValue: number,
    genderValue: "male" | "female",
    formulaType: BMRFormula,
    notify = true
  ) => {
    let calculatedBmr: number;

    switch (formulaType) {
      case "mifflin-st-jeor":
        calculatedBmr = calculateBMR({
          weight: weightValue,
          height: heightValue,
          age: ageValue,
          gender: genderValue,
        });
        break;
      case "revised-harris-benedict":
        calculatedBmr = calculateRevisedHarrisBenedictBMR({
          weight: weightValue,
          height: heightValue,
          age: ageValue,
          gender: genderValue,
        });
        break;
      case "original-harris-benedict":
        calculatedBmr = calculateOriginalHarrisBenedictBMR({
          weight: weightValue,
          height: heightValue,
          age: ageValue,
          gender: genderValue,
        });
        break;
      default:
        calculatedBmr = calculateBMR({
          weight: weightValue,
          height: heightValue,
          age: ageValue,
          gender: genderValue,
        });
    }

    setBmr(calculatedBmr);
    setLastCalculatedKey(`${weightValue}|${heightValue}|${ageValue}|${genderValue}|${formulaType}`);

    storage.saveMetric("bmr", calculatedBmr);
    storage.saveProfile({
      weight: weightValue,
      height: heightValue,
      age: ageValue,
      gender: genderValue,
    });
    setIsSaved(true);
  };

  const isStale = bmr > 0 && lastCalculatedKey !== `${weight}|${height}|${age}|${gender}|${formula}`;

  const handleCalculate = () => {
    calculateBmrValue(weight, height, age, gender, formula, true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  return (
    <CalculatorLayout
      title="BMR Calculator"
      description="Estimate your Basal Metabolic Rate—the calories your body burns daily to sustain vital functions at complete rest."
      category="Metabolism"
      categoryId="metabolism"
      calculatorId="bmr"
      icon={Flame}
    >
      <div className="space-y-6 text-left">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <NeoNatureCard categoryId="metabolism" className="lg:col-span-5">
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <h2
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27]"
                >
                  Your Information
                </h2>
                <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                  Select formula and body measurements
                </p>
              </div>
              <BMRInputForm
                weight={weight}
                setWeight={setWeight}
                height={height}
                setHeight={setHeight}
                age={age}
                setAge={setAge}
                gender={gender}
                setGender={setGender}
                formula={formula}
                setFormula={setFormula}
                onCalculate={handleCalculate}
              />
            </div>
          </NeoNatureCard>

          <div
            ref={resultsContainerRef}
            className="lg:col-span-7 lg:sticky lg:top-24 min-w-0 scroll-mt-24"
          >
            <NeoNatureCard categoryId="metabolism">
              <div className="p-5 sm:p-6 space-y-5">
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
                >
                  Your Results
                </h2>
                <StaleResultBanner visible={isStale} />
                <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
                  <BMRResults bmr={bmr} formula={formula} isSaved={isSaved} />
                </div>
              </div>
            </NeoNatureCard>
          </div>
        </div>

        <BMRInfoSection />
      </div>
    </CalculatorLayout>
  );
};

export default BMRCalculator;
