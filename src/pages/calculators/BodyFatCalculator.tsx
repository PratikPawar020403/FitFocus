import React, { useState, useEffect, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Activity } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { storage } from "@/utils/storage";
import BodyFatForm from "./body-fat/BodyFatForm";
import BodyFatResults from "./body-fat/BodyFatResults";
import {
  NeoNatureCard,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const BodyFatCalculator = () => {
  const [, setActiveTab] = useState("navy");
  const [bodyFat, setBodyFat] = useState<number | null>(null);
  const [rfm, setRfm] = useState<number | null>(null);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");
  const [currentKey, setCurrentKey] = useState("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.gender && (profile.gender === "male" || profile.gender === "female")) {
      setGender(profile.gender);
    }
  }, []);

  const handleCalculate = (
    calculatedBodyFat: number,
    calculatedRFM: number,
    selectedGender?: "male" | "female",
    inputsKey?: string
  ) => {
    setBodyFat(calculatedBodyFat);
    setRfm(calculatedRFM);
    if (selectedGender) {
      setGender(selectedGender);
    }
    if (inputsKey) {
      setLastCalculatedKey(inputsKey);
    }

    storage.saveMetric("bodyFatPercentage", calculatedBodyFat);
    storage.saveMetric("rfm", calculatedRFM);
    setIsSaved(true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  const isStale = bodyFat !== null && lastCalculatedKey !== "" && currentKey !== lastCalculatedKey;

  return (
    <CalculatorLayout
      title="Body Fat Calculator"
      description="Estimate body fat percentage side-by-side using the U.S. Navy circumference formula and Relative Fat Mass (RFM)."
      category="Body Composition"
      categoryId="body-composition"
      calculatorId="body-fat"
      icon={Activity}
    >
      <div className="space-y-6 text-left">
        <Tabs defaultValue="navy" onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2 bg-[#ECE6D4] p-1 rounded-full">
            <TabsTrigger
              value="navy"
              className="rounded-full data-[state=active]:bg-[#FCF9F0] data-[state=active]:text-[#25472F] data-[state=active]:shadow-sm"
            >
              U.S. Navy Method
            </TabsTrigger>
            <TabsTrigger
              value="rfm"
              className="rounded-full data-[state=active]:bg-[#FCF9F0] data-[state=active]:text-[#25472F] data-[state=active]:shadow-sm"
            >
              Relative Fat Mass (RFM)
            </TabsTrigger>
          </TabsList>
          <TabsContent value="navy" className="mt-3">
            <p className="text-sm text-[#4F554D]">
              The U.S. Navy Method uses height along with neck, waist, and (for females) hip circumferences to estimate body fat percentage.
            </p>
          </TabsContent>
          <TabsContent value="rfm" className="mt-3">
            <p className="text-sm text-[#4F554D]">
              Relative Fat Mass (RFM) estimates total body fat percentage from your height-to-waist ratio and gender.
            </p>
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <NeoNatureCard categoryId="body-composition" className="lg:col-span-5">
            <div className="p-5 sm:p-6 space-y-5">
              <h2
                style={serifFont}
                className="text-lg sm:text-xl font-bold text-[#262A27]"
              >
                Your Measurements
              </h2>
              <BodyFatForm
                onCalculate={handleCalculate}
                onInputsChange={setCurrentKey}
              />
            </div>
          </NeoNatureCard>

          <div
            ref={resultsContainerRef}
            className="lg:col-span-7 lg:sticky lg:top-24 min-w-0 scroll-mt-24 space-y-4"
          >
            <StaleResultBanner visible={isStale} />
            <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
              <BodyFatResults
                bodyFat={bodyFat}
                rfm={rfm}
                gender={gender}
                isSaved={isSaved}
                resultHeadingRef={resultHeadingRef}
              />
            </div>
          </div>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default BodyFatCalculator;
