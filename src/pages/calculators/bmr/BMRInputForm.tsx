import React from "react";
import MetricField from "@/components/ui-custom/MetricField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";

export type BMRFormula =
  | "mifflin-st-jeor"
  | "revised-harris-benedict"
  | "original-harris-benedict";

interface BMRInputFormProps {
  weight: number;
  setWeight: (value: number) => void;
  height: number;
  setHeight: (value: number) => void;
  age: number;
  setAge: (value: number) => void;
  gender: "male" | "female";
  setGender: (value: "male" | "female") => void;
  formula: BMRFormula;
  setFormula: (value: BMRFormula) => void;
  onCalculate: () => void;
}

const BMRInputForm: React.FC<BMRInputFormProps> = ({
  weight,
  setWeight,
  height,
  setHeight,
  age,
  setAge,
  gender,
  setGender,
  formula,
  setFormula,
  onCalculate,
}) => {
  const theme = CALCULATOR_CATEGORY_THEMES.metabolism;
  const [errors, setErrors] = React.useState<Record<string, string | undefined>>({});
  const weightRef = React.useRef<HTMLInputElement>(null);
  const heightRef = React.useRef<HTMLInputElement>(null);
  const ageRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!Number.isFinite(weight) || weight < 30 || weight > 250) next.weight = "Enter weight between 30 and 250 kg.";
    if (!Number.isFinite(height) || height < 100 || height > 250) next.height = "Enter height between 100 and 250 cm.";
    if (!Number.isFinite(age) || age < 10 || age > 100) next.age = "Enter age between 10 and 100 years.";
    setErrors(next);
    if (next.weight) { weightRef.current?.focus(); return; }
    if (next.height) { heightRef.current?.focus(); return; }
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
            htmlFor="bmr-male"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              gender === "male"
                ? "border-[#D99B1C] bg-[#FDF6E4] text-[#684505]"
                : "border-[#E3D8BC] bg-[#FAF5E4] text-[#4F554D] hover:border-[#E2A92C]"
            )}
          >
            <RadioGroupItem value="male" id="bmr-male" />
            <span className="text-sm font-medium">Male</span>
          </label>
          <label
            htmlFor="bmr-female"
            className={cn(
              "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 min-h-[44px] cursor-pointer transition-colors",
              gender === "female"
                ? "border-[#D99B1C] bg-[#FDF6E4] text-[#684505]"
                : "border-[#E3D8BC] bg-[#FAF5E4] text-[#4F554D] hover:border-[#E2A92C]"
            )}
          >
            <RadioGroupItem value="female" id="bmr-female" />
            <span className="text-sm font-medium">Female</span>
          </label>
        </RadioGroup>
      </div>

      <MetricField
        label="Weight"
        value={weight}
        onChange={(v) => { setWeight(v); if (errors.weight) setErrors((p) => ({ ...p, weight: undefined })); }}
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
        onChange={(v) => { setHeight(v); if (errors.height) setErrors((p) => ({ ...p, height: undefined })); }}
        min={100}
        max={250}
        step={0.1}
        decimals={1}
        unit="cm"
        categoryId="metabolism"
        error={errors.height}
        inputRef={heightRef}
      />

      <MetricField
        label="Age"
        value={age}
        onChange={(v) => { setAge(v); if (errors.age) setErrors((p) => ({ ...p, age: undefined })); }}
        min={10}
        max={100}
        unit="years"
        categoryId="metabolism"
        error={errors.age}
        inputRef={ageRef}
      />

      <div className="space-y-2">
        <Label className="text-sm font-medium text-[#262A27]">Formula</Label>
        <Select
          value={formula}
          onValueChange={(value) => setFormula(value as BMRFormula)}
        >
          <SelectTrigger aria-label="BMR Formula" className="rounded-xl border-[#E3D8BC] bg-[#FAF5E4] text-[#262A27] focus:ring-[#B87D0B]">
            <SelectValue placeholder="Select formula" />
          </SelectTrigger>
          <SelectContent className="bg-[#FCF9F0] border-[#E3D8BC]">
            <SelectItem value="mifflin-st-jeor">Mifflin-St Jeor (Recommended)</SelectItem>
            <SelectItem value="revised-harris-benedict">Revised Harris-Benedict</SelectItem>
            <SelectItem value="original-harris-benedict">Original Harris-Benedict</SelectItem>
          </SelectContent>
        </Select>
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
        Calculate BMR
      </Button>
    </form>
  );
};

export default BMRInputForm;
