import React, { useState, useEffect, useRef } from "react";
import { HeartPulse } from "lucide-react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { storage } from "@/utils/storage";
import HeartRateForm from "./heart-rate/HeartRateForm";
import HeartRateResults from "./heart-rate/HeartRateResults";
import {
  calculateKarvonenZones,
  calculateMHR,
  calculateTargetHeartRate,
  getRHRStatus,
} from "@/utils/calculators/fitness";
import { HealthStatus } from "@/lib/utils";
import { toast } from "sonner";
import {
  NeoNatureCard,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const HeartRateCalculator = () => {
  const [age, setAge] = useState<number>(30);
  const [restingHR, setRestingHR] = useState<number>(70);
  const [intensityLevel, setIntensityLevel] = useState<"moderate" | "vigorous">(
    "moderate"
  );
  const [hrMethod, setHrMethod] = useState<"mhr" | "karvonen">("mhr");
  const [resultHrMethod, setResultHrMethod] = useState<"mhr" | "karvonen">("mhr");

  const [hasCalculated, setHasCalculated] = useState(false);
  const [resultRHR, setResultRHR] = useState<number>(70);
  const [mhr, setMHR] = useState<number>(0);
  const [targetHR, setTargetHR] = useState<{ lower: number; upper: number }>({
    lower: 0,
    upper: 0,
  });
  const [rhrStatus, setRHRStatus] = useState<HealthStatus>("neutral");
  const [resultIntensity, setResultIntensity] = useState<"moderate" | "vigorous">(
    "moderate"
  );
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState<string>("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.age) setAge(profile.age);
    if (profile.restingHR) setRestingHR(profile.restingHR);
    if (profile.heartRateMethod) setHrMethod(profile.heartRateMethod);
  }, []);

  const currentKey = `${age}|${restingHR}|${intensityLevel}|${hrMethod}`;
  const isStale = hasCalculated && lastCalculatedKey !== currentKey;

  const handleCalculate = () => {
    try {
      const calculatedMHR = calculateMHR(age);
      const calculatedTargetHR =
        hrMethod === "karvonen"
          ? calculateKarvonenZones(age, restingHR, intensityLevel)
          : calculateTargetHeartRate(age, intensityLevel);
      const status = getRHRStatus(restingHR);

      setMHR(calculatedMHR);
      setTargetHR(calculatedTargetHR);
      setResultRHR(restingHR);
      setRHRStatus(status);
      setResultIntensity(intensityLevel);
      setResultHrMethod(hrMethod);
      setHasCalculated(true);
      setLastCalculatedKey(currentKey);

      storage.saveMetric("mhr", calculatedMHR);
      storage.saveMetric("targetHeartRate", calculatedTargetHR);
      storage.saveMetric("restingHeartRate", restingHR);
      storage.saveProfile({ age, restingHR, heartRateMethod: hrMethod });
      setIsSaved(true);

      scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
    } catch (error) {
      console.error("Error calculating heart rates:", error);
      toast.error("Error calculating heart rates. Please check your inputs.");
    }
  };

  return (
    <CalculatorLayout
      title="Heart Rate Calculator"
      description="Determine your Resting Heart Rate status, Maximum Heart Rate (MHR), and Target Heart Rate zones for safe training."
      category="Heart"
      categoryId="cardiovascular"
      calculatorId="heart-rate"
      icon={HeartPulse}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <NeoNatureCard categoryId="cardiovascular" className="lg:col-span-5">
          <div className="p-5 sm:p-6 space-y-5">
            <div>
              <h2
                style={serifFont}
                className="text-lg sm:text-xl font-bold text-[#262A27]"
              >
                Your Profile
              </h2>
              <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                Enter your age, resting heart rate, and training intensity
              </p>
            </div>
            <HeartRateForm
              age={age}
              setAge={setAge}
              restingHR={restingHR}
              setRestingHR={setRestingHR}
              intensityLevel={intensityLevel}
              setIntensityLevel={setIntensityLevel}
              hrMethod={hrMethod}
              setHrMethod={setHrMethod}
              onCalculate={handleCalculate}
            />
          </div>
        </NeoNatureCard>

        <div
          ref={resultsContainerRef}
          className="lg:col-span-7 lg:sticky lg:top-24 min-w-0 scroll-mt-24"
        >
          <HeartRateResults
            hasCalculated={hasCalculated}
            restingHR={resultRHR}
            mhr={mhr}
            targetHR={targetHR}
            rhrStatus={rhrStatus}
            intensityLevel={resultIntensity}
            hrMethod={resultHrMethod}
            isSaved={isSaved}
            isStale={isStale}
            resultHeadingRef={resultHeadingRef}
          />
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default HeartRateCalculator;
