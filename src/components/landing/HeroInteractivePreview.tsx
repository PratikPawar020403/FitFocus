import React, { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { calculateBMI, getBMIDescription } from "@/utils/calculators";

const MIN_BMI = 15;
const MAX_BMI = 35;

// Single source of truth mapping any BMI to [0, 1] and [180deg, 0deg]
function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function bmiToNormalized(bmi: number): number {
  return clamp01((bmi - MIN_BMI) / (MAX_BMI - MIN_BMI));
}

function bmiToAngleDeg(bmi: number): number {
  return 180 - bmiToNormalized(bmi) * 180;
}

// Compute SVG semicircular arc path centered at (cx, cy) with radius r
function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startDeg));
  const y1 = cy - r * Math.sin(rad(startDeg));
  const x2 = cx + r * Math.cos(rad(endDeg));
  const y2 = cy - r * Math.sin(rad(endDeg));
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function getIndicatorColor(bmi: number): string {
  if (bmi < 18.5) return "#74A5D8";
  if (bmi < 25) return "#7B9949";
  if (bmi < 30) return "#E6B43C";
  return "#DF7464";
}

const HeroInteractivePreview: React.FC = () => {
  const [weight, setWeight] = useState<number>(72);
  const [height, setHeight] = useState<number>(176);
  const [weightText, setWeightText] = useState<string>("72");
  const [heightText, setHeightText] = useState<string>("176");

  const bmi = calculateBMI({ weight, height });
  const bmiLabel = getBMIDescription(bmi);

  // SVG gauge geometry (all coordinates derived from same cx, cy, r)
  const cx = 95;
  const cy = 88;
  const r = 64;

  // Segment boundaries derived from exact clinical BMI cutoffs on [MIN_BMI, MAX_BMI]
  const deg18_5 = bmiToAngleDeg(18.5); // 148.5 deg
  const deg25 = bmiToAngleDeg(25.0); // 90.0 deg
  const deg30 = bmiToAngleDeg(30.0); // 45.0 deg
  const gap = 1.5;

  const indicatorDeg = bmiToAngleDeg(bmi);
  const indicatorRad = (indicatorDeg * Math.PI) / 180;
  const indX = cx + r * Math.cos(indicatorRad);
  const indY = cy - r * Math.sin(indicatorRad);
  const indicatorColor = getIndicatorColor(bmi);

  const handleWeightInput = (val: string) => {
    setWeightText(val);
    const num = parseFloat(val);
    if (!Number.isNaN(num) && num >= 40 && num <= 180) {
      setWeight(num);
    }
  };

  const commitWeightBlur = () => {
    const num = parseFloat(weightText);
    const clamped = Number.isNaN(num)
      ? weight
      : Math.max(40, Math.min(180, num));
    setWeight(clamped);
    setWeightText(String(clamped));
  };

  const handleHeightInput = (val: string) => {
    setHeightText(val);
    const num = parseFloat(val);
    if (!Number.isNaN(num) && num >= 140 && num <= 210) {
      setHeight(num);
    }
  };

  const commitHeightBlur = () => {
    const num = parseFloat(heightText);
    const clamped = Number.isNaN(num)
      ? height
      : Math.max(140, Math.min(210, num));
    setHeight(clamped);
    setHeightText(String(clamped));
  };

  const oliveSliderClass =
    "py-2 touch-none [&>span:first-child]:h-2 [&>span:first-child]:bg-[#DDE0C6] dark:[&>span:first-child]:bg-muted [&>span:first-child>span]:bg-[#7B9949] [&_[role=slider]]:h-5 [&_[role=slider]]:w-5 [&_[role=slider]]:bg-[#7B9949] [&_[role=slider]]:border-2 [&_[role=slider]]:border-[#FBF9F1] [&_[role=slider]]:shadow-sm";

  return (
    <div className="mx-auto w-full max-w-[580px]">
      {/* Main Contained Dashboard Window */}
      <div className="rounded-2xl border border-[#E5E0CE] dark:border-border bg-[#F7F4E8]/95 dark:bg-card/95 backdrop-blur-sm shadow-[0_22px_55px_-14px_rgba(38,42,39,0.15)] overflow-hidden">
        {/* Window Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#E8E3D3] dark:border-border/70 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DF7464]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#F3C859]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#7B9949]" />
          </div>
          <span className="text-xs font-medium text-[#262A27]/75 dark:text-muted-foreground">
            Live Metric Preview
          </span>
        </div>

        {/* Responsive Grid: Stacked on Mobile & Narrow Tablet (<768px), Side-by-Side on 768px+ */}
        <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-6 items-center">
          {/* Measurement Controls (Left / Top) */}
          <div className="md:col-span-7 space-y-5 text-left min-w-0">
            {/* Weight */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="hero-preview-weight"
                  className="text-sm font-medium text-[#262A27] dark:text-foreground"
                >
                  Weight (kg)
                </label>
                <div className="flex items-center rounded-lg border border-[#D8D3C0] dark:border-border bg-[#FBF9F1] dark:bg-background px-2.5 h-8 shrink-0">
                  <input
                    id="hero-preview-weight"
                    type="text"
                    inputMode="decimal"
                    value={weightText}
                    onChange={(e) => handleWeightInput(e.target.value)}
                    onBlur={commitWeightBlur}
                    className="w-10 bg-transparent text-right text-sm font-semibold tabular-nums text-[#262A27] dark:text-foreground focus:outline-none"
                  />
                  <span className="ml-1 text-xs text-[#262A27]/75 dark:text-muted-foreground">
                    kg
                  </span>
                </div>
              </div>

              <Slider
                value={[weight]}
                min={40}
                max={180}
                step={1}
                onValueChange={(v) => {
                  setWeight(v[0]);
                  setWeightText(String(v[0]));
                }}
                aria-label="Weight in kilograms"
                className={oliveSliderClass}
              />

              <div className="flex justify-between text-[11px] text-[#262A27]/75 dark:text-muted-foreground tabular-nums">
                <span>40</span>
                <span>110</span>
                <span>180</span>
              </div>
            </div>

            {/* Height */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="hero-preview-height"
                  className="text-sm font-medium text-[#262A27] dark:text-foreground"
                >
                  Height (cm)
                </label>
                <div className="flex items-center rounded-lg border border-[#D8D3C0] dark:border-border bg-[#FBF9F1] dark:bg-background px-2.5 h-8 shrink-0">
                  <input
                    id="hero-preview-height"
                    type="text"
                    inputMode="decimal"
                    value={heightText}
                    onChange={(e) => handleHeightInput(e.target.value)}
                    onBlur={commitHeightBlur}
                    className="w-10 bg-transparent text-right text-sm font-semibold tabular-nums text-[#262A27] dark:text-foreground focus:outline-none"
                  />
                  <span className="ml-1 text-xs text-[#262A27]/75 dark:text-muted-foreground">
                    cm
                  </span>
                </div>
              </div>

              <Slider
                value={[height]}
                min={140}
                max={210}
                step={1}
                onValueChange={(v) => {
                  setHeight(v[0]);
                  setHeightText(String(v[0]));
                }}
                aria-label="Height in centimeters"
                className={oliveSliderClass}
              />

              <div className="flex justify-between text-[11px] text-[#262A27]/75 dark:text-muted-foreground tabular-nums">
                <span>140</span>
                <span>175</span>
                <span>210</span>
              </div>
            </div>
          </div>

          {/* Dedicated Contained BMI Result Card (Right / Bottom) */}
          <div className="md:col-span-5 rounded-2xl border border-[#EAE6D7] dark:border-border bg-white dark:bg-card p-4 sm:p-5 shadow-[0_8px_24px_rgba(38,42,39,0.08)] flex flex-col items-center justify-center text-center min-w-0">
            <div className="relative w-full max-w-[190px] aspect-[190/106] flex items-end justify-center">
              <svg
                viewBox="0 0 190 106"
                className="w-full h-full overflow-visible"
                aria-hidden="true"
              >
                {/* Segment 1: Blue (Underweight < 18.5) */}
                <path
                  d={describeArc(cx, cy, r, 180, deg18_5 + gap)}
                  fill="none"
                  stroke="#74A5D8"
                  strokeWidth="12"
                  strokeLinecap="butt"
                />
                {/* Segment 2: Green (Healthy Weight 18.5 - 25.0) */}
                <path
                  d={describeArc(cx, cy, r, deg18_5 - gap, deg25 + gap)}
                  fill="none"
                  stroke="#87B365"
                  strokeWidth="12"
                  strokeLinecap="butt"
                />
                {/* Segment 3: Yellow (Overweight 25.0 - 30.0) */}
                <path
                  d={describeArc(cx, cy, r, deg25 - gap, deg30 + gap)}
                  fill="none"
                  stroke="#F3C859"
                  strokeWidth="12"
                  strokeLinecap="butt"
                />
                {/* Segment 4: Muted Coral (Obese 30.0+) */}
                <path
                  d={describeArc(cx, cy, r, deg30 - gap, 0)}
                  fill="none"
                  stroke="#DF7464"
                  strokeWidth="12"
                  strokeLinecap="butt"
                />

                {/* Current-value indicator dot (strictly on arc via SVG geometry) */}
                <circle
                  cx={indX}
                  cy={indY}
                  r="7"
                  fill={indicatorColor}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  data-testid="bmi-gauge-indicator"
                />
              </svg>

              {/* Center BMI Text */}
              <div className="absolute inset-x-0 bottom-0.5 flex flex-col items-center pointer-events-none">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#262A27]/65 dark:text-muted-foreground">
                  BMI
                </span>
                <span
                  data-testid="hero-bmi-value"
                  className="text-3xl font-bold tabular-nums text-[#262A27] dark:text-foreground leading-none mt-0.5"
                >
                  {bmi.toFixed(1)}
                </span>
              </div>
            </div>

            <span
              data-testid="hero-bmi-category"
              className="mt-2 text-xs font-medium text-[#262A27]/70 dark:text-muted-foreground"
            >
              ({bmiLabel})
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroInteractivePreview;
