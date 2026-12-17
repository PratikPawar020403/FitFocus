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
import { evaluateRawWaist } from "@/utils/calculators/waistRatios/whr";
import { storage } from "@/utils/storage";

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
  waist?: number;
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
  waist,
}) => {
  const profile = storage.getProfile();
  const waistCm = waist ?? profile.waistWho ?? 0;
  const rawWaistEval =
    waistCm > 0
      ? evaluateRawWaist(waistCm, gender, profile.ethnicityBackground ?? "general")
      : null;

  const getWHRInterpretation = () => {
    if (gender === "male") {
      if (whr <= 0.9) return "In the usual range (WHO ≤ 0.90)";
      return "Above WHO threshold (> 0.90)";
    } else {
      if (whr <= 0.85) return "In the usual range (WHO ≤ 0.85)";
      return "Above WHO threshold (> 0.85)";
    }
  };

  const getWHtRInterpretation = () => {
    if (whtr < 0.4) return "Low (worth checking if that's expected for you)";
    if (whtr >= 0.4 && whtr < 0.5) return "In the usual range (below 0.5)";
    if (whtr >= 0.5 && whtr < 0.6) return "Above the 0.5 boundary (0.5–0.59)";
    return "Well above 0.5 (≥ 0.6)";
  };

  const getABSIInterpretation = () =>
    "Informational only (requires age/sex population z-score for risk banding)";

  const getBRIInterpretation = () =>
    "Informational estimate (cutoffs vary across studies)";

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
      optEnd: gender === "male" ? 0.9 : 0.85,
      status: whrStatus,
      label: getWHRInterpretation(),
      formula: "WHR = Waist ÷ Hip",
      ref: "World Health Organization (WHO), 2008.",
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
      value: formatNumber(absi, 4),
      raw: absi,
      min: 0.055,
      max: 0.095,
      optStart: 0.065,
      optEnd: 0.082,
      status: absiStatus,
      label: getABSIInterpretation(),
      formula: "ABSI = Waist(m) ÷ [BMI^(2⁄3) × Height(m)^(1⁄2)]",
      ref: "Krakauer NY, Krakauer JC. PLoS One, 2012 (metres-based).",
    },
    {
      title: "Body Roundness Index (BRI)",
      value: formatNumber(bri, 2),
      raw: bri,
      min: 1,
      max: 9,
      optStart: 1.5,
      optEnd: 4.5,
      status: briStatus,
      label: getBRIInterpretation(),
      formula: "BRI = 364.2 − 365.5 × √[1 − (Waist/(2π))² / (Height/2)²]",
      ref: "Thomas DM, et al. Obesity, 2013 (informational).",
    },
  ];

  return (
    <div className="space-y-4 text-left">
      {rawWaistEval && (
        <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/75 p-4 sm:p-5 space-y-2.5">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <div>
              <h3 className="font-sans text-sm font-semibold text-[#262A27]">
                Raw Waist Circumference (IDF)
              </h3>
              <p className="text-xs text-[#5E645A]">
                Europid: ≥ 94 cm men / ≥ 80 cm women · South Asian: ≥ 90 cm / ≥ 80 cm
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <StatusPill status={rawWaistEval.status} />
              <span
                style={serifFont}
                className="text-2xl font-bold tabular-nums text-[#25472F]"
              >
                {waistCm} cm
              </span>
            </div>
          </div>
          <p className="text-xs font-semibold text-[#262A27]">
            {rawWaistEval.description}
          </p>
        </div>
      )}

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

          {item.status !== "neutral" && (
            <ScaleRangeBar
              value={item.raw}
              min={item.min}
              max={item.max}
              optimalStart={item.optStart}
              optimalEnd={item.optEnd}
              status={item.status}
              heroMarker={
                item.title.includes("WHtR")
                  ? { value: 0.5, label: "0.5" }
                  : undefined
              }
            />
          )}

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
