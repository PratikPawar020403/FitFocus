import React, { useEffect, useRef, useState } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import MetricField from "@/components/ui-custom/MetricField";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Wind } from "lucide-react";
import {
  calculateVO2MaxEstimate,
  VO2MaxResult,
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

const VO2MaxCalculator = () => {
  const [age, setAge] = useState(30);
  const [restingHR, setRestingHR] = useState(65);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [result, setResult] = useState<VO2MaxResult | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [lastKey, setLastKey] = useState("");
  const [errors, setErrors] = useState<{ age?: string; restingHR?: string }>({});

  const ageRef = useRef<HTMLInputElement>(null);
  const rhrRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.cardiovascular;

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.age) setAge(profile.age);
    if (profile.restingHR) setRestingHR(profile.restingHR);
    if (profile.gender === "male" || profile.gender === "female") {
      setGender(profile.gender);
    }
  }, []);

  const currentKey = `${age}|${restingHR}|${gender}`;
  const isStale = result !== null && lastKey !== currentKey;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { age?: string; restingHR?: string } = {};
    if (!Number.isFinite(age) || age < 18 || age > 100) {
      next.age = "Enter age between 18 and 100 years.";
    }
    if (!Number.isFinite(restingHR) || restingHR < 35 || restingHR > 130) {
      next.restingHR = "Enter resting heart rate between 35 and 130 bpm.";
    }
    setErrors(next);
    if (next.age) { ageRef.current?.focus(); return; }
    if (next.restingHR) { rhrRef.current?.focus(); return; }

    const res = calculateVO2MaxEstimate(age, restingHR, gender);
    setResult(res);
    setLastKey(currentKey);

    storage.saveMetric("vo2max", res.vo2max);
    storage.saveProfile({ age, restingHR, gender });
    setIsSaved(true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  return (
    <CalculatorLayout
      title="VO₂max & Fitness Estimate"
      description="Get a rough aerobic fitness estimate from your age and resting heart rate using the Uth–Sørensen formula."
      category="Heart"
      categoryId="cardiovascular"
      calculatorId="vo2max"
      icon={Wind}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <NeoNatureCard categoryId="cardiovascular" className="lg:col-span-5">
          <form onSubmit={handleCalculate} noValidate className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 style={serifFont} className="text-lg sm:text-xl font-bold text-[#262A27]">
                Your Baseline
              </h2>
              <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                Pre-filled from your Heart Rate inputs when available
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#262A27]">Sex (for age norms)</Label>
              <RadioGroup
                value={gender}
                onValueChange={(v) => setGender(v as "male" | "female")}
                className="grid grid-cols-2 gap-3"
              >
                {(["male", "female"] as const).map((g) => (
                  <label
                    key={g}
                    htmlFor={`vo2-${g}`}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors capitalize",
                      gender === g
                        ? "border-[#C96D4B] bg-[#FBF0EB] text-[#782E16]"
                        : "border-[#E4D1C7] bg-[#FAF5E4] text-[#4F554D]"
                    )}
                  >
                    <RadioGroupItem value={g} id={`vo2-${g}`} />
                    <span className="text-sm font-medium">{g}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>

            <MetricField
              label="Age"
              value={age}
              onChange={(v) => {
                setAge(v);
                if (errors.age) setErrors((p) => ({ ...p, age: undefined }));
              }}
              min={18}
              max={100}
              unit="years"
              categoryId="cardiovascular"
              error={errors.age}
              inputRef={ageRef}
            />

            <MetricField
              label="Resting Heart Rate"
              value={restingHR}
              onChange={(v) => {
                setRestingHR(v);
                if (errors.restingHR) setErrors((p) => ({ ...p, restingHR: undefined }));
              }}
              min={35}
              max={130}
              unit="bpm"
              categoryId="cardiovascular"
              error={errors.restingHR}
              inputRef={rhrRef}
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
              Calculate VO₂max Estimate
            </Button>
          </form>
        </NeoNatureCard>

        <div
          ref={resultsContainerRef}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-5 min-w-0 scroll-mt-24"
        >
          <NeoNatureCard categoryId="cardiovascular">
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
                >
                  Estimated VO₂max
                </h2>
                {result && <StatusPill status={result.status} />}
              </div>

              {!result ? (
                <div
                  className="rounded-2xl border border-dashed border-[#E4D1C7] bg-[#FAF5E4]/75 p-7 text-center"
                  aria-live="polite"
                >
                  <p className="text-sm font-medium text-[#5E645A]">
                    Your rough aerobic fitness gauge will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-500 motion-reduce:animate-none">
                  <StaleResultBanner visible={isStale} />
                  <div className={cn("space-y-4 transition-opacity", isStale && "opacity-70")}>
                    <div className="rounded-2xl border border-[#E9D8CE] bg-[#FAF5E4]/75 p-5 space-y-4">
                      <div className="flex items-baseline justify-between gap-2 flex-wrap">
                        <div className="flex items-baseline gap-2">
                          <span
                            style={serifFont}
                            className={cn("text-4xl sm:text-5xl font-bold leading-none tabular-nums", theme.valueText)}
                          >
                            {result.vo2max.toFixed(1)}
                          </span>
                          <span className="text-sm font-medium text-[#5E645A]">
                            mL/kg/min
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-[#262A27]">
                          {result.category}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
                        Rough estimate. It uses an estimated max heart rate, which can be off by 10 to 12 bpm.
                      </p>

                      <ScaleRangeBar
                        value={result.vo2max}
                        min={20}
                        max={65}
                        optimalStart={28}
                        optimalEnd={55}
                        status="neutral"
                        uncertaintyMargin={8}
                        unit="mL/kg/min"
                      />
                    </div>
                    <SavedToDashboardBadge visible={isSaved} />
                  </div>
                </div>
              )}

              <NeoNatureNote
                title="Rough estimate only"
                tone="category"
                categoryId="cardiovascular"
              >
                Uses Uth–Sørensen (15.3 × HRmax ÷ RHR). True VO₂max requires a graded exercise test, and medications like beta-blockers lower resting heart rate independently of fitness.
              </NeoNatureNote>
            </div>
          </NeoNatureCard>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default VO2MaxCalculator;
