import React from "react";
import { HealthStatus, formatNumber } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import {
  ScaleRangeBar,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface WaistRatiosResultsProps {
  whr: number;
  whtr: number;
  absi: number;
  bri: number;
  whrStatus: HealthStatus;
  whtrStatus: HealthStatus;
  absiStatus: HealthStatus;
  briStatus: HealthStatus;
  gender: "male" | "female";
  age?: number;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WaistRatiosResults: React.FC<WaistRatiosResultsProps> = ({
  whr,
  whtr,
  absi,
  bri,
  whrStatus,
  whtrStatus,
  absiStatus,
  briStatus,
  gender,
  age,
}) => {
  const getWHRInterpretation = () => {
    if (gender === "male") {
      if (whr < 0.9) return "Low Risk";
      if (whr >= 0.9 && whr <= 0.95) return "Moderate Risk";
      return "High Risk";
    } else {
      if (whr < 0.8) return "Low Risk";
      if (whr >= 0.8 && whr <= 0.85) return "Moderate Risk";
      return "High Risk";
    }
  };

  const getWHtRInterpretation = () => {
    if (whtr < 0.4) return "Underweight";
    if (whtr >= 0.4 && whtr < 0.5) return "Healthy";
    if (whtr >= 0.5 && whtr < 0.6) return "Overweight";
    return "Obese";
  };

  const getABSIInterpretation = () => {
    if (gender === "male") {
      const lowThreshold = age && age >= 65 ? 0.081 : 0.079;
      const highThreshold = age && age >= 65 ? 0.085 : 0.083;
      if (absi < lowThreshold) return "Lower Risk";
      if (absi >= lowThreshold && absi < highThreshold) return "Moderate Risk";
      return "Higher Risk";
    } else {
      const lowThreshold = age && age >= 65 ? 0.079 : 0.077;
      const highThreshold = age && age >= 65 ? 0.083 : 0.081;
      if (absi < lowThreshold) return "Lower Risk";
      if (absi >= lowThreshold && absi < highThreshold) return "Moderate Risk";
      return "Higher Risk";
    }
  };

  const getBRIInterpretation = () => {
    if (bri < 3.5) return "Low Risk";
    if (bri >= 3.5 && bri < 7) return "Moderate Risk";
    return "High Risk";
  };

  const hasAny = whr > 0 || whtr > 0 || absi > 0 || bri > 0;

  if (!hasAny) {
    return (
      <div
        className="rounded-2xl border border-dashed border-[#D6CEB8] bg-[#FAF5E4]/75 p-8 text-center space-y-3.5"
        aria-live="polite"
      >
        <div className="mx-auto max-w-xs space-y-2.5 opacity-60" aria-hidden="true">
          <div className="mx-auto h-7 w-24 rounded-full bg-[#DCE9C2]" />
          <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
            <div className="absolute inset-y-0 left-[22%] w-[32%] rounded-full bg-[#C8DCA4]" />
            <div className="absolute top-1/2 -translate-y-1/2 left-[38%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#7B9949]" />
          </div>
        </div>
        <p className="text-sm font-medium text-[#5E645A]">
          Your result will appear here.
        </p>
      </div>
    );
  }

  const items = [
    {
      title: "Waist-to-Hip Ratio (WHR)",
      value: formatNumber(whr, 3),
      raw: whr,
      min: gender === "male" ? 0.7 : 0.65,
      max: gender === "male" ? 1.1 : 1.0,
      optStart: gender === "male" ? 0.75 : 0.7,
      optEnd: gender === "male" ? 0.9 : 0.8,
      status: whrStatus,
      label: getWHRInterpretation(),
      formula: "WHR = Waist ÷ Hip",
      ref: "World Health Organization (WHO) Technical Report Series, 2011.",
    },
    {
      title: "Waist-to-Height Ratio (WHtR)",
      value: formatNumber(whtr, 3),
      raw: whtr,
      min: 0.35,
      max: 0.7,
      optStart: 0.4,
      optEnd: 0.5,
      status: whtrStatus,
      label: getWHtRInterpretation(),
      formula: "WHtR = Waist ÷ Height",
      ref: "Ashwell M, et al. BMJ Open, 2012.",
    },
    {
      title: "A Body Shape Index (ABSI)",
      value: formatNumber(absi, 5),
      raw: absi,
      min: gender === "male" ? 0.068 : 0.066,
      max: gender === "male" ? 0.092 : 0.09,
      optStart: gender === "male" ? 0.07 : 0.068,
      optEnd: gender === "male" ? 0.079 : 0.077,
      status: absiStatus,
      label: getABSIInterpretation(),
      formula: "ABSI = Waist ÷ [BMI^(2⁄3) × Height^(1⁄2)]",
      ref: "Krakauer NY, Krakauer JC. PLoS One, 2012.",
    },
    {
      title: "Body Roundness Index (BRI)",
      value: formatNumber(bri, 2),
      raw: bri,
      min: 1,
      max: 9,
      optStart: 1,
      optEnd: 3.5,
      status: briStatus,
      label: getBRIInterpretation(),
      formula: "BRI = 364.2 − 365.5 × √[1 − (Waist/(2π))² / (Height/2)²]",
      ref: "Thomas DM, et al. JAMA Network Open, 2024.",
    },
  ];

  return (
    <div className="space-y-4 text-left">
      {items.map((item) => (
        <div
          key={item.title}
          className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 min-w-0">
              <h3 className="font-sans text-sm font-semibold text-[#262A27]">
                {item.title}
              </h3>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Reference for ${item.title}`}
                    className="text-[#6B7066] hover:text-[#262A27] inline-flex items-center shrink-0"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  <p className="text-xs">{item.ref}</p>
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusPill status={item.status} />
              <span
                style={serifFont}
                className="text-2xl font-bold tabular-nums text-[#25472F]"
              >
                {item.value}
              </span>
            </div>
          </div>

          <ScaleRangeBar
            value={item.raw}
            min={item.min}
            max={item.max}
            optimalStart={item.optStart}
            optimalEnd={item.optEnd}
            status={item.status}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
            <span className="font-semibold text-[#262A27]">{item.label}</span>
            <span className="text-[#6B7066]">{item.formula}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WaistRatiosResults;
