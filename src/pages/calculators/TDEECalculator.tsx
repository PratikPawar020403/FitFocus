import React, { useState, useEffect, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Flame } from "lucide-react";
import { calculateBMR, calculateTDEE } from "@/utils/calculators";
import { storage } from "@/utils/storage";
import TDEEInputForm from "./tdee/TDEEInputForm";
import TDEEResults from "./tdee/TDEEResults";
import TDEEInfoSection from "./tdee/TDEEInfoSection";
import {
  NeoNatureCard,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const TDEECalculator = () => {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);
  const [age, setAge] = useState(30);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [activityLevel, setActivityLevel] = useState<
    "sedentary" | "light" | "moderate" | "active" | "very-active" | "extra-active"
  >("moderate");

  const [bmr, setBmr] = useState<number>(0);
  const [tdee, setTdee] = useState<number>(0);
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
    if (profile.activityLevel) setActivityLevel(profile.activityLevel);

    if (
      profile.weight &&
      profile.height &&
      profile.age &&
      (profile.gender === "male" || profile.gender === "female") &&
      profile.activityLevel
    ) {
      calculateTdeeValue(
        profile.weight,
        profile.height,
        profile.age,
        profile.gender,
        profile.activityLevel,
        false
      );
    }
  }, []);

  const calculateTdeeValue = (
    weightValue: number,
    heightValue: number,
    ageValue: number,
    genderValue: "male" | "female",
    activityLevelValue:
      | "sedentary"
      | "light"
      | "moderate"
      | "active"
      | "very-active"
      | "extra-active",
    notify = true
  ) => {
    const calculatedBmr = calculateBMR({
      weight: weightValue,
      height: heightValue,
      age: ageValue,
      gender: genderValue,
    });

    const calculatedTdee = calculateTDEE({
      bmr: calculatedBmr,
      activityLevel: activityLevelValue,
    });

    setBmr(calculatedBmr);
    setTdee(calculatedTdee);
    setLastCalculatedKey(`${weightValue}|${heightValue}|${ageValue}|${genderValue}|${activityLevelValue}`);

    storage.saveMetric("bmr", calculatedBmr);
    storage.saveMetric("tdee", calculatedTdee);
    storage.saveProfile({
      weight: weightValue,
      height: heightValue,
      age: ageValue,
      gender: genderValue,
      activityLevel: activityLevelValue,
    });
    setIsSaved(true);
  };

  const isStale = tdee > 0 && lastCalculatedKey !== `${weight}|${height}|${age}|${gender}|${activityLevel}`;

  const handleCalculate = () => {
    calculateTdeeValue(weight, height, age, gender, activityLevel, true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  return (
    <CalculatorLayout
      title="TDEE Calculator"
      description="Estimate your Total Daily Energy Expenditure based on your Basal Metabolic Rate and daily activity level."
      category="Metabolism"
      categoryId="metabolism"
      calculatorId="tdee"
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
                  Adjust measurements and select your activity level
                </p>
              </div>
              <TDEEInputForm
                weight={weight}
                setWeight={setWeight}
                height={height}
                setHeight={setHeight}
                age={age}
                setAge={setAge}
                gender={gender}
                setGender={setGender}
                activityLevel={activityLevel}
                setActivityLevel={setActivityLevel}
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
                  <TDEEResults
                    bmr={bmr}
                    tdee={tdee}
                    activityLevel={activityLevel}
                    isSaved={isSaved}
                  />
                </div>
              </div>
            </NeoNatureCard>
          </div>
        </div>

        <TDEEInfoSection />
      </div>
    </CalculatorLayout>
  );
};

export default TDEECalculator;
