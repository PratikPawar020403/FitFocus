import React, { useState, useEffect, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import MetricField from "@/components/ui-custom/MetricField";
import { Button } from "@/components/ui/button";
import { Scale } from "lucide-react";
import {
  calculateBMI,
  getBMIStatus,
  getBMIDescription,
} from "@/utils/calculators";
import { storage } from "@/utils/storage";
import { cn, HealthStatus } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  NeoNatureNote,
  SavedToDashboardBadge,
  ScaleRangeBar,
  StaleResultBanner,
  STATUS_PILL_META,
  StatusPill,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const BMICalculator = () => {
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(170);

  const [bmi, setBmi] = useState<number | null>(null);
  const [bmiCategory, setBmiCategory] = useState("");
  const [bmiStatus, setBmiStatus] = useState<HealthStatus>("neutral");
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");
  const [errors, setErrors] = useState<{ weight?: string; height?: string }>({});

  const weightRef = useRef<HTMLInputElement>(null);
  const heightRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES["body-composition"];

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.weight) setWeight(profile.weight);
    if (profile.height) setHeight(profile.height);

    if (profile.weight && profile.height) {
      calculateBmiValue(profile.weight, profile.height, false);
    }
  }, []);

  const calculateBmiValue = (
    weightValue: number,
    heightValue: number,
    notify = true
  ) => {
    const calculatedBmi = calculateBMI({ weight: weightValue, height: heightValue });
    setBmi(calculatedBmi);
    setBmiCategory(getBMIDescription(calculatedBmi));
    setBmiStatus(getBMIStatus(calculatedBmi));
    setLastCalculatedKey(`${weightValue}|${heightValue}`);

    storage.saveMetric("bmi", calculatedBmi);
    storage.saveProfile({
      weight: weightValue,
      height: heightValue,
    });
    setIsSaved(true);
  };

  const isStale = bmi !== null && lastCalculatedKey !== `${weight}|${height}`;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { weight?: string; height?: string } = {};
    if (!Number.isFinite(weight) || weight < 30 || weight > 250) {
      nextErrors.weight = "Enter weight between 30 and 250 kg.";
    }
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      nextErrors.height = "Enter height between 100 and 250 cm.";
    }
    setErrors(nextErrors);
    if (nextErrors.weight) { weightRef.current?.focus(); return; }
    if (nextErrors.height) { heightRef.current?.focus(); return; }

    calculateBmiValue(weight, height, true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  const getInterpretationNote = (value: number, status: HealthStatus) => {
    if (status === "optimal") {
      return {
        title: "Healthy Weight",
        tone: "optimal" as const,
        text: "Your BMI is in the healthy range. Keeping up balanced meals and regular movement supports this steady baseline.",
      };
    }
    if (status === "warning" && value < 18.5) {
      return {
        title: "Underweight",
        tone: "warning" as const,
        text: "Your BMI is below the typical range. Consider checking in with a healthcare provider about healthy ways to nourish and build weight.",
      };
    }
    if (status === "warning" && value >= 25) {
      return {
        title: "Overweight",
        tone: "warning" as const,
        text: "Your BMI is above the typical range. Gentle shifts in daily movement and balanced nutrition can support a steady change.",
      };
    }
    return {
      title: getBMIDescription(value),
      tone: "risk" as const,
      text: "Your BMI is in a higher range, which can carry added health risks over time. A healthcare provider can help you explore personalized next steps.",
    };
  };

  const interpretation =
    bmi !== null ? getInterpretationNote(bmi, bmiStatus) : null;

  return (
    <CalculatorLayout
      title="BMI Calculator"
      description="Check how your weight relates to your height in under a minute."
      category="Body Composition"
      categoryId="body-composition"
      calculatorId="bmi"
      icon={Scale}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        {/* Inputs */}
        <NeoNatureCard categoryId="body-composition" className="lg:col-span-5">
          <form onSubmit={handleCalculate} noValidate className="p-5 sm:p-6 space-y-6">
            <div>
              <h2
                style={serifFont}
                className="text-lg sm:text-xl font-bold text-[#262A27]"
              >
                Your Measurements
              </h2>
              <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                Adjust sliders or enter exact values
              </p>
            </div>

            <MetricField
              label="Weight"
              value={weight}
              onChange={(v) => {
                setWeight(v);
                if (errors.weight) setErrors((p) => ({ ...p, weight: undefined }));
              }}
              min={30}
              max={250}
              step={0.5}
              unit="kg"
              categoryId="body-composition"
              error={errors.weight}
              inputRef={weightRef}
            />

            <MetricField
              label="Height"
              value={height}
              onChange={(v) => {
                setHeight(v);
                if (errors.height) setErrors((p) => ({ ...p, height: undefined }));
              }}
              min={100}
              max={250}
              unit="cm"
              categoryId="body-composition"
              error={errors.height}
              inputRef={heightRef}
            />

            <Button
              type="submit"
              size="lg"
              className={cn(
                "w-full min-h-[48px] rounded-full text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F0]",
                theme.buttonBg,
                theme.buttonHover,
                theme.focusRing
              )}
            >
              Calculate BMI
            </Button>
          </form>
        </NeoNatureCard>

        {/* Results */}
        <div
          ref={resultsContainerRef}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-5 min-w-0 scroll-mt-24"
        >
          <NeoNatureCard categoryId="body-composition">
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
                >
                  Your Results
                </h2>
                {bmi !== null && (
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    <StatusPill status={bmiStatus} />
                    <span className="text-xs font-medium text-[#5E645A]">
                      {bmiCategory}
                    </span>
                  </div>
                )}
              </div>

              {bmi === null ? (
                /* Soft pre-calculation ghost preview */
                <div
                  className="rounded-2xl border border-dashed border-[#D6CEB8] bg-[#FAF5E4]/75 p-6 sm:p-8 text-center space-y-4"
                  aria-live="polite"
                >
                  <div className="mx-auto max-w-xs space-y-3 opacity-60" aria-hidden="true">
                    <div className="mx-auto h-8 w-24 rounded-full bg-[#DCE9C2]" />
                    <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                      <div className="absolute inset-y-0 left-[22%] w-[32%] rounded-full bg-[#C8DCA4]" />
                      <div className="absolute top-1/2 -translate-y-1/2 left-[38%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#7B9949]" />
                    </div>
                    <div className="flex justify-between text-[10px] text-[#7A7E72]">
                      <span>18.5</span>
                      <span>24.9</span>
                      <span>30+</span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-[#5E645A]">
                    Your result will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-5 animate-in fade-in duration-500 motion-reduce:animate-none">
                  <StaleResultBanner visible={isStale} />
                  <div className={cn("space-y-5 transition-opacity duration-200", isStale && "opacity-70")}>
                  <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-5 sm:p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E645A]">
                          Body Mass Index
                        </p>
                        <div className="flex items-baseline gap-1.5 mt-1">
                          <span
                            style={serifFont}
                            className={cn(
                              "text-4xl sm:text-5xl font-bold leading-none tabular-nums tracking-[-0.02em]",
                              theme.valueText
                            )}
                          >
                            {bmi.toFixed(1)}
                          </span>
                          <span className="text-sm font-medium text-[#5E645A]">
                            kg/m²
                          </span>
                        </div>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-xs text-[#6B7066] block">Category</span>
                        <span className="text-sm font-semibold text-[#262A27]">
                          {bmiCategory} ({STATUS_PILL_META[bmiStatus].label})
                        </span>
                      </div>
                    </div>

                    <ScaleRangeBar
                      value={bmi}
                      min={14}
                      max={36}
                      optimalStart={18.5}
                      optimalEnd={25}
                      status={bmiStatus}
                      unit="kg/m²"
                      segments={[
                        { label: "Under", range: "<18.5" },
                        { label: "Healthy", range: "18.5–24.9" },
                        { label: "Over", range: "25–29.9" },
                        { label: "Obese", range: "30+" },
                      ]}
                    />
                  </div>

                  {interpretation && (
                    <NeoNatureNote
                      title={interpretation.title}
                      tone={interpretation.tone}
                    >
                      {interpretation.text}
                    </NeoNatureNote>
                  )}

                  <SavedToDashboardBadge visible={isSaved} />
                  </div>
                </div>
              )}

              <NeoNatureNote
                title="About BMI Limitations"
                tone="category"
                categoryId="body-composition"
              >
                BMI is only a screening tool; it doesn't account for muscle mass or fat distribution. Pair it with Body Fat or Waist Ratios for a fuller assessment.
              </NeoNatureNote>
            </div>
          </NeoNatureCard>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default BMICalculator;
