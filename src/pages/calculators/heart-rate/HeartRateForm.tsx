import React, { useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import MetricField from "@/components/ui-custom/MetricField";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";

interface HeartRateFormProps {
  age: number;
  setAge: (value: number) => void;
  restingHR: number;
  setRestingHR: (value: number) => void;
  intensityLevel: "moderate" | "vigorous";
  setIntensityLevel: (value: "moderate" | "vigorous") => void;
  hrMethod: "mhr" | "karvonen";
  setHrMethod: (value: "mhr" | "karvonen") => void;
  onCalculate: () => void;
}

const HeartRateForm: React.FC<HeartRateFormProps> = ({
  age,
  setAge,
  restingHR,
  setRestingHR,
  intensityLevel,
  setIntensityLevel,
  hrMethod,
  setHrMethod,
  onCalculate,
}) => {
  const theme = CALCULATOR_CATEGORY_THEMES.cardiovascular;
  const [errors, setErrors] = useState<{ age?: string; restingHR?: string }>({});
  const ageRef = useRef<HTMLInputElement>(null);
  const rhrRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { age?: string; restingHR?: string } = {};

    if (!Number.isFinite(age) || age < 10 || age > 100) {
      nextErrors.age = "Enter an age between 10 and 100 years.";
    }
    if (!Number.isFinite(restingHR) || restingHR < 30 || restingHR > 130) {
      nextErrors.restingHR = "Enter a resting heart rate between 30 and 130 bpm.";
    }

    setErrors(nextErrors);

    if (nextErrors.age) {
      ageRef.current?.focus();
      return;
    }
    if (nextErrors.restingHR) {
      rhrRef.current?.focus();
      return;
    }

    onCalculate();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 text-left">
      <MetricField
        label="Age"
        value={age}
        onChange={(v) => {
          setAge(v);
          if (errors.age) setErrors((prev) => ({ ...prev, age: undefined }));
        }}
        min={10}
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
          if (errors.restingHR)
            setErrors((prev) => ({ ...prev, restingHR: undefined }));
        }}
        min={30}
        max={130}
        unit="bpm"
        categoryId="cardiovascular"
        error={errors.restingHR}
        inputRef={rhrRef}
      />

      <div className="space-y-2">
        <Label className="text-sm font-medium text-[#262A27]">
          Zone Formula
        </Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setHrMethod("mhr")}
            aria-pressed={hrMethod === "mhr"}
            className={cn(
              "rounded-xl border px-3 py-2 text-xs font-semibold transition-colors min-h-[44px]",
              hrMethod === "mhr"
                ? "border-[#C96D4B] bg-[#FBF0EB] text-[#782E16]"
                : "border-[#E4D1C7] bg-[#FAF5E4] text-[#4F554D] hover:border-[#C96D4B]"
            )}
          >
            % of Max HR
          </button>
          <button
            type="button"
            onClick={() => setHrMethod("karvonen")}
            aria-pressed={hrMethod === "karvonen"}
            className={cn(
              "rounded-xl border px-3 py-2 text-xs font-semibold transition-colors min-h-[44px]",
              hrMethod === "karvonen"
                ? "border-[#C96D4B] bg-[#FBF0EB] text-[#782E16]"
                : "border-[#E4D1C7] bg-[#FAF5E4] text-[#4F554D] hover:border-[#C96D4B]"
            )}
          >
            Karvonen (HRR)
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium text-[#262A27]">
          Exercise Intensity
        </Label>
        <RadioGroup
          value={intensityLevel}
          onValueChange={(value) =>
            setIntensityLevel(value as "moderate" | "vigorous")
          }
          className="space-y-2"
        >
          <label
            htmlFor="hr-moderate"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              intensityLevel === "moderate"
                ? "border-[#C96D4B] bg-[#FBF0EB] text-[#782E16]"
                : "border-[#E4D1C7] bg-[#FAF5E4] text-[#4F554D] hover:border-[#C96D4B]"
            )}
          >
            <RadioGroupItem value="moderate" id="hr-moderate" />
            <span className="text-sm font-medium">
              {hrMethod === "karvonen"
                ? "Moderate (40–59% HR Reserve)"
                : "Moderate (50–70% of MHR)"}
            </span>
          </label>
          <label
            htmlFor="hr-vigorous"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              intensityLevel === "vigorous"
                ? "border-[#C96D4B] bg-[#FBF0EB] text-[#782E16]"
                : "border-[#E4D1C7] bg-[#FAF5E4] text-[#4F554D] hover:border-[#C96D4B]"
            )}
          >
            <RadioGroupItem value="vigorous" id="hr-vigorous" />
            <span className="text-sm font-medium">
              {hrMethod === "karvonen"
                ? "Vigorous (60–89% HR Reserve)"
                : "Vigorous (70–85% of MHR)"}
            </span>
          </label>
        </RadioGroup>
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
        Calculate Heart Rate
      </Button>
    </form>
  );
};

export default HeartRateForm;
