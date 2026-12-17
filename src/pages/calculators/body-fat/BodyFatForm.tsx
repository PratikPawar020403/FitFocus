import React, { useState, useEffect } from "react";
import MetricField from "@/components/ui-custom/MetricField";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { storage } from "@/utils/storage";
import { calculateBodyFat, calculateRFM } from "@/utils/calculators";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import { NeoNatureNote } from "@/components/calculators/NeoNatureResultPrimitives";

interface BodyFatFormProps {
  onCalculate: (
    bodyFat: number,
    rfm: number,
    gender?: "male" | "female",
    inputsKey?: string
  ) => void;
  onInputsChange?: (inputsKey: string) => void;
}

const BodyFatForm = ({ onCalculate, onInputsChange }: BodyFatFormProps) => {
  const [weight, setWeight] = useState(0);
  const [height, setHeight] = useState(0);
  const [waist, setWaist] = useState(0);
  const [neck, setNeck] = useState(0);
  const [hip, setHip] = useState(0);
  const [gender, setGender] = useState<"male" | "female">("male");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const heightRef = React.useRef<HTMLInputElement>(null);
  const neckRef = React.useRef<HTMLInputElement>(null);
  const waistRef = React.useRef<HTMLInputElement>(null);
  const hipRef = React.useRef<HTMLInputElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES["body-composition"];

  const currentKey = `${gender}|${height}|${weight}|${neck}|${waist}|${gender === "female" ? hip : 0}`;
  useEffect(() => {
    onInputsChange?.(currentKey);
  }, [currentKey, onInputsChange]);

  useEffect(() => {
    const profile = storage.getProfile();
    if (profile.weight) setWeight(profile.weight);
    if (profile.height) setHeight(profile.height);
    if (profile.waistNavy) setWaist(profile.waistNavy);
    if (profile.neck) setNeck(profile.neck);
    if (profile.hip) setHip(profile.hip);
    if (profile.gender === "male" || profile.gender === "female") {
      setGender(profile.gender);
    }
  }, []);

  const handleGenderChange = (value: string) => {
    if (value === "male" || value === "female") {
      setGender(value);
    }
  };

  const calculateResults = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const nextErrors: Record<string, string> = {};
      if (!Number.isFinite(height) || height <= 0) {
        nextErrors.height = "Enter a valid height greater than 0 cm.";
      }
      if (!Number.isFinite(neck) || neck <= 0) {
        nextErrors.neck = "Enter a valid neck measurement greater than 0 cm.";
      }
      if (!Number.isFinite(waist) || waist <= 0) {
        nextErrors.waist = "Enter a valid waist measurement greater than 0 cm.";
      } else if (Number.isFinite(neck) && neck > 0 && waist <= neck) {
        nextErrors.waist = "Waist must be greater than neck circumference.";
      }
      if (gender === "female" && (!Number.isFinite(hip) || hip <= 0)) {
        nextErrors.hip = "Hip measurement is required for females.";
      }

      setErrors(nextErrors);
      if (nextErrors.height) { heightRef.current?.focus(); return; }
      if (nextErrors.neck) { neckRef.current?.focus(); return; }
      if (nextErrors.waist) { waistRef.current?.focus(); return; }
      if (nextErrors.hip) { hipRef.current?.focus(); return; }

      const calculatedBodyFat = calculateBodyFat({
        waist,
        neck,
        height,
        gender,
        hip,
      });
      const calculatedRFM = calculateRFM({
        height,
        waist,
        gender,
      });

      storage.saveProfile({
        weight,
        height,
        waistNavy: waist,
        neck,
        hip,
        gender,
      });

      onCalculate(calculatedBodyFat, calculatedRFM, gender, currentKey);
    } catch (error) {
      console.error("Error calculating body fat:", error);
      toast.error("Error calculating body fat. Please check your inputs.");
    }
  };

  return (
    <form onSubmit={calculateResults} noValidate className="space-y-5 text-left">
      <div className="space-y-2">
        <Label className="text-sm font-medium text-[#262A27]">Gender</Label>
        <RadioGroup
          value={gender}
          onValueChange={handleGenderChange}
          className="grid grid-cols-2 gap-3"
        >
          <label
            htmlFor="bf-male"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              gender === "male"
                ? "border-[#6E8E3B] bg-[#EEF4E0] text-[#25472F]"
                : "border-[#D6CEB8] bg-[#FAF5E4] text-[#4F554D] hover:border-[#8BA85A]"
            )}
          >
            <RadioGroupItem value="male" id="bf-male" />
            <span className="text-sm font-medium">Male</span>
          </label>
          <label
            htmlFor="bf-female"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              gender === "female"
                ? "border-[#6E8E3B] bg-[#EEF4E0] text-[#25472F]"
                : "border-[#D6CEB8] bg-[#FAF5E4] text-[#4F554D] hover:border-[#8BA85A]"
            )}
          >
            <RadioGroupItem value="female" id="bf-female" />
            <span className="text-sm font-medium">Female</span>
          </label>
        </RadioGroup>
      </div>

      <MetricField
        label="Height"
        value={height}
        onChange={(v) => { setHeight(v); if (errors.height) setErrors((p) => ({ ...p, height: undefined })); }}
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
        label="Weight (optional)"
        value={weight}
        onChange={setWeight}
        min={30}
        max={250}
        step={0.1}
        decimals={1}
        unit="kg"
        categoryId="body-composition"
      />

      <MetricField
        label="Neck Circumference"
        value={neck}
        onChange={(v) => { setNeck(v); if (errors.neck) setErrors((p) => ({ ...p, neck: undefined })); }}
        min={20}
        max={60}
        step={0.1}
        decimals={1}
        unit="cm"
        categoryId="body-composition"
        error={errors.neck}
        inputRef={neckRef}
      />

      <div className="space-y-1.5">
        <MetricField
          label="Waist Circumference (U.S. Navy site)"
          value={waist}
          onChange={(v) => { setWaist(v); if (errors.waist) setErrors((p) => ({ ...p, waist: undefined })); }}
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
          {gender === "male"
            ? "Measure at navel level, relaxed, after a normal breath out."
            : "Measure at your narrowest waist point, after a normal breath out."}
        </p>
      </div>

      {gender === "female" && (
        <MetricField
          label="Hip Circumference"
          value={hip}
          onChange={(v) => { setHip(v); if (errors.hip) setErrors((p) => ({ ...p, hip: undefined })); }}
          min={50}
          max={200}
          step={0.1}
          decimals={1}
          unit="cm"
          categoryId="body-composition"
          error={errors.hip}
          inputRef={hipRef}
        />
      )}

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
        Calculate Body Fat
      </Button>

      <NeoNatureNote
        title="Measurement Tips"
        tone="category"
        categoryId="body-composition"
      >
        Neck: below the larynx (Adam's apple). Waist: horizontally at the navel or narrowest point.
        {gender === "female" ? " Hip: around the widest part of the hips." : ""}
      </NeoNatureNote>
    </form>
  );
};

export default BodyFatForm;
