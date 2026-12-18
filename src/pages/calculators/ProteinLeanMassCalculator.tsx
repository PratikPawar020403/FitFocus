import React, { useEffect, useRef, useState } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import MetricField from "@/components/ui-custom/MetricField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Utensils } from "lucide-react";
import {
  calculateProteinAndLeanMass,
  ProteinGoal,
  ProteinLeanMassResult,
} from "@/utils/calculators/clinicalExplorers";
import { storage } from "@/utils/storage";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  NeoNatureNote,
  SavedToDashboardBadge,
  StaleResultBanner,
  StatusPill,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const ProteinLeanMassCalculator = () => {
  const [weight, setWeight] = useState(72);
  const [height, setHeight] = useState(172);
  const [bodyFatInput, setBodyFatInput] = useState<string>("");
  const [goal, setGoal] = useState<ProteinGoal>("baseline");
  const [result, setResult] = useState<ProteinLeanMassResult | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [lastKey, setLastKey] = useState("");
  const [errors, setErrors] = useState<{ weight?: string; height?: string; bodyFatPct?: string }>({});

  const weightRef = useRef<HTMLInputElement>(null);
  const heightRef = useRef<HTMLInputElement>(null);
  const bfRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.metabolism;

  useEffect(() => {
    const profile = storage.getProfile();
    const metrics = storage.getMetrics();
    if (profile.weight) setWeight(profile.weight);
    if (profile.height) setHeight(profile.height);
    if (metrics.bodyFatPercentage) {
      setBodyFatInput((Math.round(metrics.bodyFatPercentage * 10) / 10).toString());
    }
  }, []);

  const currentKey = `${weight}|${height}|${bodyFatInput}|${goal}`;
  const isStale = result !== null && lastKey !== currentKey;

  const handleCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { weight?: string; height?: string; bodyFatPct?: string } = {};
    if (!Number.isFinite(weight) || weight < 30 || weight > 250) {
      next.weight = "Enter weight between 30 and 250 kg.";
    }
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      next.height = "Enter height between 100 and 250 cm.";
    }
    const trimmedBf = bodyFatInput.trim();
    const parsedBf = trimmedBf === "" ? null : Number(trimmedBf);
    if (parsedBf !== null && (!Number.isFinite(parsedBf) || parsedBf < 3 || parsedBf > 65)) {
      next.bodyFatPct = "Enter body fat between 3% and 65%, or leave blank.";
    }
    setErrors(next);
    if (next.weight) { weightRef.current?.focus(); return; }
    if (next.height) { heightRef.current?.focus(); return; }
    if (next.bodyFatPct) { bfRef.current?.focus(); return; }

    const res = calculateProteinAndLeanMass({
      weightKg: weight,
      heightCm: height,
      bodyFatPct: parsedBf,
      goal,
    });
    setResult(res);
    setLastKey(currentKey);

    if (res.leanBodyMassKg !== null) storage.saveMetric("lbm", res.leanBodyMassKg);
    if (res.ffmi !== null) storage.saveMetric("ffmi", res.ffmi);
    storage.saveMetric("proteinRange", {
      min: res.proteinMinG,
      max: res.proteinMaxG,
      goal: res.goalLabel,
    });
    storage.saveProfile({ weight, height });
    setIsSaved(true);
    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  return (
    <CalculatorLayout
      title="Protein & Lean Mass Explorer"
      description="Estimate lean body mass, Fat-Free Mass Index (FFMI), and daily protein ranges tailored to your goals."
      category="Metabolism"
      categoryId="metabolism"
      calculatorId="protein-lean-mass"
      icon={Utensils}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <NeoNatureCard categoryId="metabolism" className="lg:col-span-5">
          <form onSubmit={handleCalculate} noValidate className="p-5 sm:p-6 space-y-5">
            <div>
              <h2 style={serifFont} className="text-lg sm:text-xl font-bold text-[#262A27]">
                Your Inputs
              </h2>
              <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                Uses adjusted body weight automatically if BMI ≥ 30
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
              step={0.1}
              decimals={1}
              unit="kg"
              categoryId="metabolism"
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
              step={0.1}
              decimals={1}
              unit="cm"
              categoryId="metabolism"
              error={errors.height}
              inputRef={heightRef}
            />

            <div className="space-y-1.5">
              <Label htmlFor="protein-bf-input" className="text-sm font-medium text-[#262A27]">
                Body Fat % (optional — needed for Lean Mass & FFMI)
              </Label>
              <div className="relative">
                <input
                  id="protein-bf-input"
                  ref={bfRef}
                  type="number"
                  step="0.5"
                  min={3}
                  max={65}
                  placeholder="Optional (e.g. 20)"
                  value={bodyFatInput}
                  onChange={(e) => {
                    setBodyFatInput(e.target.value);
                    if (errors.bodyFatPct) setErrors((p) => ({ ...p, bodyFatPct: undefined }));
                  }}
                  className="w-full rounded-xl border border-[#E3D8BC] bg-[#FAF5E4] px-3 py-2.5 pr-10 text-sm text-[#262A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B87D0B]"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#5E645A]">
                  %
                </span>
              </div>
              {errors.bodyFatPct && (
                <p className="text-xs text-[#B14E2F]">{errors.bodyFatPct}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-[#262A27]">Protein Context</Label>
              <select
                aria-label="Protein Context"
                value={goal}
                onChange={(e) => setGoal(e.target.value as ProteinGoal)}
                className="w-full rounded-xl border border-[#E3D8BC] bg-[#FAF5E4] px-3 py-2.5 text-xs sm:text-sm text-[#262A27] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B87D0B]"
              >
                <option value="baseline">Baseline adult RDA (0.8 g/kg)</option>
                <option value="older-adult">Older adults / muscle support (1.0–1.2 g/kg)</option>
                <option value="resistance">Resistance training (1.4–2.0 g/kg)</option>
              </select>
            </div>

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
              Calculate Lean Mass & Protein
            </Button>
          </form>
        </NeoNatureCard>

        <div
          ref={resultsContainerRef}
          className="lg:col-span-7 lg:sticky lg:top-24 space-y-5 min-w-0 scroll-mt-24"
        >
          <NeoNatureCard categoryId="metabolism">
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
                {result && <StatusPill status="neutral" />}
              </div>

              {!result ? (
                <div
                  className="rounded-2xl border border-dashed border-[#E3D8BC] bg-[#FAF5E4]/75 p-7 text-center"
                  aria-live="polite"
                >
                  <p className="text-sm font-medium text-[#5E645A]">
                    Your lean mass, FFMI, and protein range will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 animate-in fade-in duration-500 motion-reduce:animate-none">
                  <StaleResultBanner visible={isStale} />
                  <div className={cn("space-y-4 transition-opacity", isStale && "opacity-70")}>
                    <div className="rounded-2xl border border-[#EAE0C8] bg-[#FAF5E4]/75 p-5 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E645A]">
                        Daily Protein Range ({result.goalLabel})
                      </p>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span
                          style={serifFont}
                          className={cn("text-4xl sm:text-5xl font-bold leading-none tabular-nums", theme.valueText)}
                        >
                          {result.proteinMinG === result.proteinMaxG
                            ? `${result.proteinMinG}`
                            : `${result.proteinMinG}–${result.proteinMaxG}`}
                        </span>
                        <span className="text-sm font-medium text-[#5E645A]">grams/day</span>
                      </div>
                      {result.usedAdjustedWeight && (
                        <p className="text-xs text-[#684505]">
                          Calculated using adjusted body weight ({result.dosingWeightKg} kg) since BMI is ≥ 30.
                        </p>
                      )}
                    </div>

                    {result.leanBodyMassKg !== null && result.ffmi !== null ? (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-[#EAE0C8] bg-[#FDF6E4] p-4">
                          <p className="text-xs text-[#5E645A]">Lean Body Mass</p>
                          <p style={serifFont} className="text-2xl font-bold text-[#684505] tabular-nums mt-1">
                            {result.leanBodyMassKg} kg
                          </p>
                        </div>
                        <div className="rounded-xl border border-[#EAE0C8] bg-[#FDF6E4] p-4">
                          <p className="text-xs text-[#5E645A]">FFMI (optional)</p>
                          <p style={serifFont} className="text-2xl font-bold text-[#684505] tabular-nums mt-1">
                            {result.ffmi} kg/m²
                          </p>
                        </div>
                      </div>
                    ) : (
                      <NeoNatureNote
                        title="Lean Mass & FFMI hidden"
                        tone="category"
                        categoryId="metabolism"
                      >
                        Add your Body Fat % on the left (or calculate it in the Body Fat tool first) to see Lean Body Mass and FFMI.
                      </NeoNatureNote>
                    )}

                    <SavedToDashboardBadge visible={isSaved} />
                  </div>
                </div>
              )}

              <NeoNatureNote
                title="Personal estimate note"
                tone="warning"
              >
                These protein ranges are general wellness estimates based on body weight and your selected activity goal. If you have specific medical or dietary needs, follow your clinician or dietitian's guidance.
              </NeoNatureNote>
            </div>
          </NeoNatureCard>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default ProteinLeanMassCalculator;
