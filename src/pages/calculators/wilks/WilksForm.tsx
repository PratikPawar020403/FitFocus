import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Dumbbell } from "lucide-react";
import { calculateWilksWithStatus } from "@/utils/calculators";
import { calculateIPFGL, getIPFGLDescription } from "@/utils/calculators/strength";
import { storage } from "@/utils/storage";
import WilksResults from "./WilksResults";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import MetricField from "@/components/ui-custom/MetricField";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface WilksFormData {
  bodyWeight: number;
  liftedWeight: number;
  gender: "male" | "female";
  benchPress?: number;
  squat?: number;
  deadlift?: number;
  calculationMethod: "separate" | "combined";
}

const WilksForm = () => {
  const [wilksScore, setWilksScore] = useState<number | null>(null);
  const [ipfGlScore, setIpfGlScore] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("neutral");
  const [description, setDescription] = useState<string>("");
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  const bwRef = useRef<HTMLInputElement>(null);
  const totalRef = useRef<HTMLInputElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.lifestyle;

  const { handleSubmit, watch, setValue } = useForm<WilksFormData>({
    defaultValues: {
      bodyWeight: 70,
      liftedWeight: 0,
      gender: "male",
      benchPress: 80,
      squat: 120,
      deadlift: 140,
      calculationMethod: "separate",
    },
  });

  const [formValues, setFormValues] = useState<WilksFormData>({
    bodyWeight: 70,
    liftedWeight: 340,
    gender: "male",
    benchPress: 80,
    squat: 120,
    deadlift: 140,
    calculationMethod: "separate",
  });

  const watchCalculationMethod = watch("calculationMethod");

  useEffect(() => {
    const profile = storage.getProfile();

    if (profile.weight) {
      setValue("bodyWeight", profile.weight);
      setFormValues((prev) => ({ ...prev, bodyWeight: profile.weight || 70 }));
    }

    if (
      profile.gender &&
      (profile.gender === "male" || profile.gender === "female")
    ) {
      setValue("gender", profile.gender);
      setFormValues((prev) => ({
        ...prev,
        gender: profile.gender as "male" | "female",
      }));
    }
  }, [setValue]);

  useEffect(() => {
    if (watchCalculationMethod === "separate") {
      const total =
        (formValues.benchPress || 0) +
        (formValues.squat || 0) +
        (formValues.deadlift || 0);
      setValue("liftedWeight", total);
      setFormValues((prev) => ({ ...prev, liftedWeight: total }));
    }
  }, [
    formValues.benchPress,
    formValues.squat,
    formValues.deadlift,
    watchCalculationMethod,
    setValue,
  ]);

  const currentKey = `${formValues.gender}|${formValues.bodyWeight}|${formValues.calculationMethod}|${formValues.liftedWeight}`;
  const isStale = wilksScore !== null && lastCalculatedKey !== currentKey;

  const onSubmit = (data: WilksFormData) => {
    const lifted =
      data.calculationMethod === "separate"
        ? (data.benchPress || 0) + (data.squat || 0) + (data.deadlift || 0)
        : data.liftedWeight;

    const next: Record<string, string> = {};
    if (!Number.isFinite(data.bodyWeight) || data.bodyWeight < 40 || data.bodyWeight > 200) {
      next.bodyWeight = "Enter body weight between 40 and 200 kg.";
    }
    if (!Number.isFinite(lifted) || lifted <= 0) {
      next.liftedWeight = "Enter a lifted weight greater than 0 kg.";
    }
    setErrors(next);
    if (next.bodyWeight) { bwRef.current?.focus(); return; }
    if (next.liftedWeight) { totalRef.current?.focus(); return; }

    data.liftedWeight = lifted;

    const result = calculateWilksWithStatus({
      bodyWeight: data.bodyWeight,
      liftedWeight: data.liftedWeight,
      gender: data.gender,
    });

    const gl = calculateIPFGL(data.bodyWeight, data.liftedWeight, data.gender);
    setWilksScore(result.value);
    setIpfGlScore(gl);
    setStatus("neutral");
    setDescription(getIPFGLDescription(gl));
    setLastCalculatedKey(currentKey);

    storage.saveMetric("wilksScore", result.value);
    storage.saveMetric("ipfGlScore", gl);
    storage.saveMetric("sbdTotal", data.liftedWeight);
    storage.saveProfile({
      weight: data.bodyWeight,
      gender: data.gender,
    });
    setIsSaved(true);

    scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
  };

  const handleBodyWeightChange = (value: number) => {
    setValue("bodyWeight", value);
    setFormValues((prev) => ({ ...prev, bodyWeight: value }));
  };

  const handleLiftedWeightChange = (value: number) => {
    setValue("liftedWeight", value);
    setFormValues((prev) => ({ ...prev, liftedWeight: value }));
  };

  const handleBenchPressChange = (value: number) => {
    setValue("benchPress", value);
    setFormValues((prev) => ({ ...prev, benchPress: value }));
  };

  const handleSquatChange = (value: number) => {
    setValue("squat", value);
    setFormValues((prev) => ({ ...prev, squat: value }));
  };

  const handleDeadliftChange = (value: number) => {
    setValue("deadlift", value);
    setFormValues((prev) => ({ ...prev, deadlift: value }));
  };

  return (
    <div className="space-y-6 text-left">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#262A27]">Gender</Label>
          <Select
            value={formValues.gender}
            onValueChange={(value: "male" | "female") => {
              setValue("gender", value);
              setFormValues((prev) => ({ ...prev, gender: value }));
            }}
          >
            <SelectTrigger aria-label="Gender" className="w-full rounded-xl border-[#CFD9EA] bg-[#FAF5E4] text-[#262A27] focus:ring-[#385393]">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent className="bg-[#FCF9F0] border-[#CFD9EA]">
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <MetricField
          label="Body Weight"
          value={formValues.bodyWeight}
          onChange={(v) => { handleBodyWeightChange(v); if (errors.bodyWeight) setErrors((p) => ({ ...p, bodyWeight: undefined })); }}
          min={40}
          max={200}
          step={0.1}
          unit="kg"
          decimals={1}
          categoryId="lifestyle"
          error={errors.bodyWeight}
          inputRef={bwRef}
        />

        <div className="space-y-2">
          <Label className="text-sm font-medium text-[#262A27]">
            Calculation Method
          </Label>
          <RadioGroup
            value={watchCalculationMethod}
            onValueChange={(value: "separate" | "combined") => {
              setValue("calculationMethod", value);
              setFormValues((prev) => ({ ...prev, calculationMethod: value }));
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <label
              htmlFor="wilks-combined"
              className={cn(
                "flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer min-h-[44px] transition-colors",
                watchCalculationMethod === "combined"
                  ? "bg-[#E2EAF7] border-[#4967AC] text-[#223564]"
                  : "bg-[#FAF5E4] border-[#CFD9EA] text-[#4F554D] hover:border-[#5D7EC4]"
              )}
            >
              <RadioGroupItem value="combined" id="wilks-combined" />
              <span className="text-sm font-medium">Enter Total Weight</span>
            </label>

            <label
              htmlFor="wilks-separate"
              className={cn(
                "flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer min-h-[44px] transition-colors",
                watchCalculationMethod === "separate"
                  ? "bg-[#E2EAF7] border-[#4967AC] text-[#223564]"
                  : "bg-[#FAF5E4] border-[#CFD9EA] text-[#4F554D] hover:border-[#5D7EC4]"
              )}
            >
              <RadioGroupItem value="separate" id="wilks-separate" />
              <span className="text-sm font-medium">Enter Lifts Separately</span>
            </label>
          </RadioGroup>
        </div>

        {watchCalculationMethod === "separate" ? (
          <div className="space-y-4 pt-1">
            <p className="text-xs sm:text-sm text-[#5E645A]">
              Enter your best bench press, squat, and deadlift in kilograms.
            </p>

            <MetricField
              label="Bench Press"
              value={formValues.benchPress || 0}
              onChange={handleBenchPressChange}
              min={0}
              max={500}
              step={0.5}
              decimals={1}
              unit="kg"
              categoryId="lifestyle"
            />

            <MetricField
              label="Squat"
              value={formValues.squat || 0}
              onChange={handleSquatChange}
              min={0}
              max={500}
              step={0.5}
              decimals={1}
              unit="kg"
              categoryId="lifestyle"
            />

            <MetricField
              label="Deadlift"
              value={formValues.deadlift || 0}
              onChange={handleDeadliftChange}
              min={0}
              max={500}
              step={0.5}
              decimals={1}
              unit="kg"
              categoryId="lifestyle"
            />

            <div className="rounded-xl border border-[#D5DEEC] bg-[#FAF5E4]/80 px-3.5 py-2.5 flex justify-between items-center text-sm">
              <span className="text-[#5E645A]">Combined Total</span>
              <span className="font-bold tabular-nums text-[#223564]">
                {formValues.liftedWeight} kg
              </span>
            </div>
          </div>
        ) : (
          <MetricField
            label="Total Weight Lifted (Squat + Bench + Deadlift)"
            value={formValues.liftedWeight}
            onChange={(v) => { handleLiftedWeightChange(v); if (errors.liftedWeight) setErrors((p) => ({ ...p, liftedWeight: undefined })); }}
            min={0}
            max={1000}
            step={0.5}
            decimals={1}
            unit="kg"
            categoryId="lifestyle"
            error={errors.liftedWeight}
            inputRef={totalRef}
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
          <Dumbbell className="mr-2 h-4 w-4" aria-hidden="true" />
          Calculate Wilks Coefficient
        </Button>
      </form>

      <div ref={resultsContainerRef} className="scroll-mt-24 space-y-4">
        <StaleResultBanner visible={isStale} />
        <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
        {wilksScore === null ? (
          <div
            className="rounded-2xl border border-dashed border-[#CFD9EA] bg-[#FAF5E4]/75 p-7 text-center space-y-3.5"
            aria-live="polite"
          >
            <div className="mx-auto max-w-xs space-y-2.5 opacity-65" aria-hidden="true">
              <div className="mx-auto h-8 w-24 rounded-full bg-[#DDE6F5]" />
              <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                <div className="absolute inset-y-0 left-[65%] w-[30%] rounded-full bg-[#C8DCA4]" />
                <div className="absolute top-1/2 -translate-y-1/2 left-[45%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#4967AC]" />
              </div>
            </div>
            <p className="text-sm font-medium text-[#5E645A]">
              Your result will appear here.
            </p>
          </div>
        ) : (
          <WilksResults
            wilksScore={wilksScore}
            status={status}
            description={description}
            liftedWeight={watch("liftedWeight")}
            bodyWeight={watch("bodyWeight")}
            benchPress={watch("benchPress")}
            squat={watch("squat")}
            deadlift={watch("deadlift")}
            calculationMethod={watch("calculationMethod")}
            isSaved={isSaved}
            resultHeadingRef={resultHeadingRef}
          />
        )}
        </div>
      </div>
    </div>
  );
};

export default WilksForm;
