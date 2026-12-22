import React, { useRef, useState } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import MetricField from "@/components/ui-custom/MetricField";
import { Button } from "@/components/ui/button";
import { HeartPulse, ShieldAlert } from "lucide-react";
import { INPUT_LIMITS } from "@/utils/calculators/inputLimits";
import {
  BloodPressureEvaluation,
  evaluateBloodPressure,
} from "@/utils/calculators/clinicalExplorers";
import { storage } from "@/utils/storage";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  NeoNatureNote,
  SavedToDashboardBadge,
  ScaleRangeBar,
  StaleResultBanner,
  StatusPill,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const BloodPressureCalculator = () => {
  const [systolic, setSystolic] = useState(118);
  const [diastolic, setDiastolic] = useState(76);
  const [hasSymptoms, setHasSymptoms] = useState(false);

  const [result, setResult] = useState<BloodPressureEvaluation | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [lastKey, setLastKey] = useState("");
  const [errors, setErrors] = useState<{ systolic?: string; diastolic?: string }>({});

  const sysRef = useRef<HTMLInputElement>(null);
  const diaRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.cardiovascular;

  const currentKey = `${systolic}|${diastolic}|${hasSymptoms}`;
  const isStale = result !== null && lastKey !== currentKey;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { systolic?: string; diastolic?: string } = {};
    if (!Number.isFinite(systolic) || systolic < 70 || systolic > 250) {
      nextErrors.systolic = "Enter systolic pressure between 70 and 250 mmHg.";
    }
    if (!Number.isFinite(diastolic) || diastolic < 40 || diastolic > 150) {
      nextErrors.diastolic = "Enter diastolic pressure between 40 and 150 mmHg.";
    }
    setErrors(nextErrors);
    if (nextErrors.systolic) { sysRef.current?.focus(); return; }
    if (nextErrors.diastolic) { diaRef.current?.focus(); return; }

    const evaluation = evaluateBloodPressure(systolic, diastolic, hasSymptoms);
    setResult(evaluation);
    setLastKey(currentKey);

    storage.saveMetric("bloodPressure", {
      systolic,
      diastolic,
      category: evaluation.category,
    });
    setIsSaved(true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  return (
    <CalculatorLayout
      title="Blood Pressure Explorer"
      description="See where your reading sits under AHA/ACC categories, plus a calm guide for checking accurately at home."
      category="Heart"
      categoryId="cardiovascular"
      calculatorId="blood-pressure"
      icon={HeartPulse}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <NeoNatureCard categoryId="cardiovascular" className="lg:col-span-5">
          <form onSubmit={handleCalculate} noValidate className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 style={serifFont} className="text-lg sm:text-xl font-bold text-[#262A27]">
                Your Reading
              </h2>
              <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                Enter your systolic (top) and diastolic (bottom) numbers
              </p>
            </div>

            <MetricField
              label="Systolic (top number)"
              value={systolic}
              onChange={(v) => {
                setSystolic(v);
                if (errors.systolic) setErrors((p) => ({ ...p, systolic: undefined }));
              }}
              min={INPUT_LIMITS.bloodPressure.systolic.min}
              max={INPUT_LIMITS.bloodPressure.systolic.max}
              unit="mmHg"
              categoryId="cardiovascular"
              error={errors.systolic}
              inputRef={sysRef}
            />

            <MetricField
              label="Diastolic (bottom number)"
              value={diastolic}
              onChange={(v) => {
                setDiastolic(v);
                if (errors.diastolic) setErrors((p) => ({ ...p, diastolic: undefined }));
              }}
              min={INPUT_LIMITS.bloodPressure.diastolic.min}
              max={INPUT_LIMITS.bloodPressure.diastolic.max}
              unit="mmHg"
              categoryId="cardiovascular"
              error={errors.diastolic}
              inputRef={diaRef}
            />

            <label className="flex items-start gap-2.5 rounded-xl border border-[#E9D8CE] bg-[#FAF5E4] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={hasSymptoms}
                onChange={(e) => setHasSymptoms(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#B14E2F]"
              />
              <span className="text-xs text-[#4F554D] leading-relaxed">
                Any symptoms right now (chest pain, shortness of breath, back pain, numbness, weakness, vision changes, or trouble speaking)?
              </span>
            </label>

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
              Calculate Blood Pressure
            </Button>
          </form>
        </NeoNatureCard>

        <div
          ref={resultsContainerRef}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-5 min-w-0 scroll-mt-24"
        >
          <NeoNatureCard categoryId="cardiovascular">
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
                >
                  Your Results
                </h2>
                {result && <StatusPill status={result.status} />}
              </div>

              {!result ? (
                <div
                  className="rounded-2xl border border-dashed border-[#E4D1C7] bg-[#FAF5E4]/75 p-7 text-center space-y-3"
                  aria-live="polite"
                >
                  <p className="text-sm font-medium text-[#5E645A]">
                    Your reading category and home-log guide will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-500 motion-reduce:animate-none">
                  <StaleResultBanner visible={isStale} />
                  <div className={cn("space-y-4 transition-opacity", isStale && "opacity-70")}>
                    {result.emergency && (
                      <div
                        role="alert"
                        className="rounded-2xl border-2 border-[#B14E2F] bg-[#F7DFD6] p-4 flex items-start gap-2.5 text-[#5C1F0E]"
                      >
                        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                        <div className="space-y-1 text-xs sm:text-sm">
                          <p className="font-bold">Call your local emergency number right away</p>
                          <p>{result.guidance}</p>
                        </div>
                      </div>
                    )}

                    <div className="rounded-2xl border border-[#E9D8CE] bg-[#FAF5E4]/75 p-5 space-y-4">
                      <div className="flex items-baseline justify-between gap-2 flex-wrap">
                        <span
                          style={serifFont}
                          className={cn(
                            "text-4xl sm:text-5xl font-bold leading-none tabular-nums",
                            theme.valueText
                          )}
                        >
                          {result.systolic}/{result.diastolic}
                        </span>
                        <span className="text-sm font-medium text-[#5E645A]">mmHg</span>
                      </div>
                      <p className="text-sm font-semibold text-[#262A27]">{result.category}</p>
                      <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
                        {result.guidance}
                      </p>

                      {result.status !== "neutral" && (
                        <ScaleRangeBar
                          value={result.systolic}
                          min={90}
                          max={180}
                          optimalStart={95}
                          optimalEnd={120}
                          status={result.status}
                          unit="mmHg"
                          segments={[
                            { label: "Usual", range: "<120" },
                            { label: "Elevated", range: "120–129" },
                            { label: "Stage 1", range: "130–139" },
                            { label: "Stage 2", range: "140+" },
                          ]}
                        />
                      )}
                    </div>

                    <SavedToDashboardBadge visible={isSaved} />
                  </div>
                </div>
              )}

              <NeoNatureNote
                title="How to measure at home"
                tone="category"
                categoryId="cardiovascular"
              >
                Sit quietly for 5 minutes with feet flat and arm supported at heart height, using a properly sized cuff. Take two readings 1 minute apart, morning and evening, for about 7 days, and share the log with your clinician.
              </NeoNatureNote>
            </div>
          </NeoNatureCard>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default BloodPressureCalculator;
