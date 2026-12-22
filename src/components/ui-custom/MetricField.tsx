import React, { useState, useEffect } from "react";
import { Slider as SliderPrimitive } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn, clampValue } from "@/lib/utils";
import {
  ActiveCalculatorCategory,
  CALCULATOR_CATEGORY_THEMES,
} from "@/components/calculators/calculatorTheme";

interface MetricFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  className?: string;
  decimals?: number;
  showSlider?: boolean;
  icon?: React.ComponentType<{ className?: string }>;
  tooltip?: string;
  categoryId?: ActiveCalculatorCategory;
  error?: string;
  inputRef?: React.RefObject<HTMLInputElement>;
}

const MetricField: React.FC<MetricFieldProps> = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit = "",
  className = "",
  decimals = 0,
  showSlider = true,
  icon: Icon,
  tooltip,
  categoryId,
  error,
  inputRef,
}) => {
  const [inputValue, setInputValue] = useState<string>(
    decimals > 0 ? String(value) : value.toFixed(0)
  );
  const fieldId = React.useId();
  const theme = categoryId ? CALCULATOR_CATEGORY_THEMES[categoryId] : undefined;

  useEffect(() => {
    if (Number.isFinite(value)) {
      setInputValue((prev) => {
        const parsed = parseFloat(prev);
        if (!Number.isNaN(parsed) && parsed === value) return prev;
        return decimals > 0 ? String(value) : value.toFixed(0);
      });
    }
  }, [value, decimals]);

  const handleSliderChange = (newValue: number[]) => {
    const validValue = Math.max(min, Math.min(max, newValue[0]));
    onChange(validValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);

    if (newValue === "") {
      onChange(NaN);
      return;
    }

    if (!isNaN(parseFloat(newValue))) {
      const numericValue = parseFloat(newValue);
      onChange(numericValue);
    }
  };

  const handleInputBlur = () => {
    if (inputValue === "" || isNaN(parseFloat(inputValue))) {
      return;
    }

    const numericValue = parseFloat(inputValue);
    const clamped = clampValue(numericValue, min, max);
    const validValue = decimals === 0 ? Math.round(clamped) : clamped;
    setInputValue(decimals > 0 ? String(validValue) : validValue.toFixed(0));
    onChange(validValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleInputBlur();
    }
  };

  return (
    <div className={cn("space-y-2.5 text-left", className)}>
      <div className="flex justify-between items-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {Icon && (
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                theme ? theme.iconColor : "text-muted-foreground"
              )}
            />
          )}
          <Label
            htmlFor={fieldId}
            className={cn(
              "text-sm font-medium",
              theme ? "text-[#262A27]" : "text-foreground"
            )}
          >
            {label}
          </Label>
        </div>
        <div
          className={cn(
            "flex items-center rounded-xl border px-3 h-10 focus-within:ring-2 focus-within:ring-offset-1",
            error
              ? "border-[#B95232] bg-[#FBF0EB] focus-within:ring-[#B95232]"
              : theme
                ? theme.inputRing
                : "border-input bg-background focus-within:ring-ring"
          )}
        >
          <Input
            ref={inputRef}
            id={fieldId}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            onKeyDown={handleKeyDown}
            title={tooltip}
            className={cn(
              "w-16 h-7 border-0 bg-transparent p-0 text-right text-sm font-semibold tabular-nums focus-visible:ring-0 focus-visible:ring-offset-0",
              theme && "text-[#262A27]"
            )}
          />
          {unit && (
            <span
              className={cn(
                "ml-1.5 text-xs font-medium select-none",
                theme ? "text-[#5E645A]" : "text-muted-foreground"
              )}
            >
              {unit}
            </span>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-[#B14E2F]">
          {error}
        </p>
      )}

      {showSlider && (
        <div className="space-y-1">
          <SliderPrimitive
            value={[Math.max(min, Math.min(max, value || min))]}
            min={min}
            max={max}
            step={step}
            onValueChange={handleSliderChange}
            aria-label={label}
            className="py-2"
            trackClassName={theme ? cn("h-2.5", theme.sliderTrack) : undefined}
            rangeClassName={theme?.sliderRange}
            thumbClassName={theme ? cn("h-5 w-5 shadow-sm", theme.sliderThumb) : undefined}
          />
          <div
            className={cn(
              "flex justify-between text-[11px] tabular-nums",
              theme ? "text-[#6B7066]" : "text-muted-foreground"
            )}
          >
            <span>
              {min} {unit}
            </span>
            <span>
              {max} {unit}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MetricField;
