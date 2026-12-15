import React, { useState, useEffect, useRef } from "react";
import { Ruler } from "lucide-react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { storage } from "@/utils/storage";
import { cn, HealthStatus, showToast } from "@/lib/utils";
import {
  calculateWHR,
  calculateWHtR,
  calculateABSI,
  calculateBRI,
  getWHRStatus,
  getWHtRStatus,
  getABSIStatus,
  getBRIStatus,
} from "@/utils/calculators";
import { calculateMetabolicRiskScore } from "@/utils/metricHelpers";
import WaistRatiosForm from "./waist-ratios/WaistRatiosForm";
import WaistRatiosResults from "./waist-ratios/WaistRatiosResults";
import {
  NeoNatureCard,
  NeoNatureNote,
  SavedToDashboardBadge,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WaistRatiosCalculator = () => {
  const [waist, setWaist] = useState<number>(82);
  const [hip, setHip] = useState<number>(96);
  const [height, setHeight] = useState<number>(175);
  const [weight, setWeight] = useState<number>(72);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState<number>(30);

  const [hasCalculated, setHasCalculated] = useState(false);
  const [whr, setWHR] = useState<number>(0);
  const [whtr, setWHtR] = useState<number>(0);
  const [absi, setABSI] = useState<number>(0);
  const [bri, setBRI] = useState<number>(0);
  const [compositeRisk, setCompositeRisk] = useState<number>(0);
  const [whrStatus, setWHRStatus] = useState<HealthStatus>("neutral");
  const [whtrStatus, setWHtRStatus] = useState<HealthStatus>("neutral");
  const [absiStatus, setABSIStatus] = useState<HealthStatus>("neutral");
  const [briStatus, setBRIStatus] = useState<HealthStatus>("neutral");
  const [resultGender, setResultGender] = useState<"male" | "female">("male");
  const [resultAge, setResultAge] = useState<number>(30);
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState<string>("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.waist) setWaist(profile.waist);
    if (profile.hip) setHip(profile.hip);
    if (profile.height) setHeight(profile.height);
    if (profile.weight) setWeight(profile.weight);
    if (profile.age) setAge(profile.age);
    if (profile.gender === "male" || profile.gender === "female") {
      setGender(profile.gender);
    }
  }, []);

  const currentKey = `${waist}|${hip}|${height}|${weight}|${gender}|${age}`;
  const isStale = hasCalculated && lastCalculatedKey !== currentKey;

  const handleCalculate = () => {
    try {
      const calculatedWHR = calculateWHR({ waist, hip, gender });
      const calculatedWHtR = calculateWHtR({ waist, height });
      const calculatedABSI = calculateABSI({ waist, height, weight, gender, age });
      const calculatedBRI = calculateBRI({ waist, height });

      const heightInM = height / 100;
      const bmi = weight / (heightInM * heightInM);
      const riskScore = calculateMetabolicRiskScore(
        bmi,
        calculatedABSI,
        calculatedBRI
      );

      setWHR(calculatedWHR);
      setWHRStatus(getWHRStatus(calculatedWHR, gender));
      setWHtR(calculatedWHtR);
      setWHtRStatus(getWHtRStatus(calculatedWHtR));
      setABSI(calculatedABSI);
      setABSIStatus(getABSIStatus(calculatedABSI, gender, age));
      setBRI(calculatedBRI);
      setBRIStatus(getBRIStatus(calculatedBRI));
      setCompositeRisk(riskScore);
      setResultGender(gender);
      setResultAge(age);
      setHasCalculated(true);
      setLastCalculatedKey(currentKey);

      storage.saveMetric("whr", calculatedWHR);
      storage.saveMetric("whtr", calculatedWHtR);
      storage.saveMetric("absi", calculatedABSI);
      storage.saveMetric("bri", calculatedBRI);
      storage.saveMetric("compositeRisk", riskScore);
      storage.saveProfile({ waist, hip, height, weight, gender, age });
      setIsSaved(true);

      scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
    } catch (error) {
      console.error("Error calculating waist ratios:", error);
      showToast("Error calculating waist ratios. Please check your inputs.", "error");
    }
  };

  return (
    <CalculatorLayout
      title="Waist Ratios Calculator"
      description="Calculate Waist-to-Hip Ratio (WHR), Waist-to-Height Ratio (WHtR), A Body Shape Index (ABSI), and Body Roundness Index (BRI)."
      category="Body Composition"
      categoryId="body-composition"
      calculatorId="waist-ratios"
      icon={Ruler}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <NeoNatureCard categoryId="body-composition" className="lg:col-span-5">
          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <h2
                style={serifFont}
                className="text-lg sm:text-xl font-bold text-[#262A27]"
              >
                Your Measurements
              </h2>
              <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                Adjust sliders or enter exact measurements
              </p>
            </div>
            <WaistRatiosForm
              waist={waist}
              setWaist={setWaist}
              hip={hip}
              setHip={setHip}
              height={height}
              setHeight={setHeight}
              weight={weight}
              setWeight={setWeight}
              gender={gender}
              setGender={setGender}
              age={age}
              setAge={setAge}
              onCalculate={handleCalculate}
            />
          </div>
        </NeoNatureCard>

        <div
          ref={resultsContainerRef}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-5 min-w-0 scroll-mt-24"
        >
          <NeoNatureCard categoryId="body-composition">
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
                >
                  Your Waist Ratio Results
                </h2>
                <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                  Indices assessing abdominal fat distribution and cardiometabolic risk
                </p>
              </div>

              <StaleResultBanner visible={isStale} />

              <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
                <WaistRatiosResults
                  whr={hasCalculated ? whr : 0}
                  whtr={hasCalculated ? whtr : 0}
                  absi={hasCalculated ? absi : 0}
                  bri={hasCalculated ? bri : 0}
                  whrStatus={whrStatus}
                  whtrStatus={whtrStatus}
                  absiStatus={absiStatus}
                  briStatus={briStatus}
                  gender={resultGender}
                  age={resultAge}
                />
              </div>

              <SavedToDashboardBadge visible={isSaved} />
            </div>
          </NeoNatureCard>

          {hasCalculated && compositeRisk > 0 && (
            <NeoNatureNote
              title={`Composite Risk Score: ${compositeRisk.toFixed(2)}`}
              tone="category"
              categoryId="body-composition"
            >
              Combines BMI, ABSI, and BRI into an integrated metabolic risk indicator. Formula: 0.3 × (BMI / 30) + 0.4 × (ABSI / 0.08) + 0.3 × (BRI / 7)
            </NeoNatureNote>
          )}
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default WaistRatiosCalculator;
