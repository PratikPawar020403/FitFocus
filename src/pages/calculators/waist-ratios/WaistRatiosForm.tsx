import React, { useRef, useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import MetricField from "@/components/ui-custom/MetricField";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";

interface WaistRatiosFormProps {
  waist: number;
  setWaist: (value: number) => void;
  hip: number;
  setHip: (value: number) => void;
  height: number;
  setHeight: (value: number) => void;
  weight: number;
  setWeight: (value: number) => void;
  gender: "male" | "female";
  setGender: (gender: "male" | "female") => void;
  age: number;
  setAge: (value: number) => void;
  onCalculate: () => void;
}

const WaistRatiosForm: React.FC<WaistRatiosFormProps> = ({
  waist,
  setWaist,
  hip,
  setHip,
  height,
  setHeight,
  weight,
  setWeight,
  gender,
  setGender,
  age,
  setAge,
  onCalculate,
}) => {
  const theme = CALCULATOR_CATEGORY_THEMES["body-composition"];
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const waistRef = useRef<HTMLInputElement>(null);
  const hipRef = useRef<HTMLInputElement>(null);
  const heightRef = useRef<HTMLInputElement>(null);
  const weightRef = useRef<HTMLInputElement>(null);
  const ageRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};

    if (!Number.isFinite(waist) || waist < 40 || waist > 200) {
      next.waist = "Enter waist between 40 and 200 cm.";
    }
    if (!Number.isFinite(hip) || hip < 40 || hip > 200) {
      next.hip = "Enter hip between 40 and 200 cm.";
    }
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      next.height = "Enter height between 100 and 250 cm.";
    }
    if (!Number.isFinite(weight) || weight < 30 || weight > 300) {
      next.weight = "Enter weight between 30 and 300 kg.";
    }
    if (!Number.isFinite(age) || age < 18 || age > 120) {
      next.age = "Enter age between 18 and 120 years.";
    }

    setErrors(next);

    if (next.waist) { waistRef.current?.focus(); return; }
    if (next.hip) { hipRef.current?.focus(); return; }
    if (next.height) { heightRef.current?.focus(); return; }
    if (next.weight) { weightRef.current?.focus(); return; }
    if (next.age) { ageRef.current?.focus(); return; }

    onCalculate();
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 text-left">
      <div className="space-y-2">
        <Label className="text-sm font-medium text-[#262A27]">Gender</Label>
        <RadioGroup
          value={gender}
          onValueChange={(value) => setGender(value as "male" | "female")}
          className="grid grid-cols-2 gap-3"
        >
          <label
            htmlFor="wr-male"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              gender === "male"
                ? "border-[#6E8E3B] bg-[#EEF4E0] text-[#25472F]"
                : "border-[#D6CEB8] bg-[#FAF5E4] text-[#4F554D] hover:border-[#8BA85A]"
            )}
          >
            <RadioGroupItem value="male" id="wr-male" />
            <span className="text-sm font-medium">Male</span>
          </label>
          <label
            htmlFor="wr-female"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              gender === "female"
                ? "border-[#6E8E3B] bg-[#EEF4E0] text-[#25472F]"
                : "border-[#D6CEB8] bg-[#FAF5E4] text-[#4F554D] hover:border-[#8BA85A]"
            )}
          >
            <RadioGroupItem value="female" id="wr-female" />
            <span className="text-sm font-medium">Female</span>
          </label>
        </RadioGroup>
      </div>

      <div className="space-y-1.5">
        <MetricField
          label="Waist Circumference (WHO midpoint site)"
          value={waist}
          onChange={(v) => {
            setWaist(v);
            if (errors.waist) setErrors((p) => ({ ...p, waist: undefined }));
          }}
          min={40}
          max={200}
          step={0.1}
          decimals={1}
          unit="cm"
          categoryId="body-composition"
          error={errors.waist}
          inputRef={waistRef}
        />
        <p className="text-[11px] text-[#5E645A] leading-relaxed">
          Measure midway between your lowest rib and the top of your hip bone, after a normal breath out.
        </p>
      </div>

      <MetricField
        label="Hip Circumference"
        value={hip}
        onChange={(v) => {
          setHip(v);
          if (errors.hip) setErrors((p) => ({ ...p, hip: undefined }));
        }}
        min={40}
        max={200}
        step={0.1}
        decimals={1}
        unit="cm"
        categoryId="body-composition"
        error={errors.hip}
        inputRef={hipRef}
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
        categoryId="body-composition"
        error={errors.height}
        inputRef={heightRef}
      />

      <MetricField
        label="Weight"
        value={weight}
        onChange={(v) => {
          setWeight(v);
          if (errors.weight) setErrors((p) => ({ ...p, weight: undefined }));
        }}
        min={30}
        max={300}
        step={0.1}
        decimals={1}
        unit="kg"
        categoryId="body-composition"
        error={errors.weight}
        inputRef={weightRef}
      />

      <MetricField
        label="Age"
        value={age}
        onChange={(v) => {
          setAge(v);
          if (errors.age) setErrors((p) => ({ ...p, age: undefined }));
        }}
        min={18}
        max={120}
        unit="years"
        categoryId="body-composition"
        error={errors.age}
        inputRef={ageRef}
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
        Calculate Waist Ratios
      </Button>
    </form>
  );
};

export default WaistRatiosForm;
