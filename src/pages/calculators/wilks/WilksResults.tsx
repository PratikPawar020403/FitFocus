import React from "react";
import { Dumbbell, Weight, Scale, Award, TrendingUp } from "lucide-react";
import { HealthStatus } from "@/lib/utils";
import {
  SavedToDashboardBadge,
  ScaleRangeBar,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface WilksResultsProps {
  wilksScore: number;
  status: string;
  description: string;
  liftedWeight: number;
  bodyWeight: number;
  benchPress?: number;
  squat?: number;
  deadlift?: number;
  calculationMethod?: "separate" | "combined";
  isSaved?: boolean;
  resultHeadingRef?: React.RefObject<HTMLHeadingElement>;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WilksResults: React.FC<WilksResultsProps> = ({
  wilksScore,
  status,
  description,
  liftedWeight,
  bodyWeight,
  benchPress,
  squat,
  deadlift,
  calculationMethod,
  isSaved = false,
  resultHeadingRef,
}) => {
  const resolvedStatus = (
    status === "optimal" || status === "warning" || status === "risk"
      ? status
      : "neutral"
  ) as HealthStatus;

  const getClassification = () => {
    if (wilksScore >= 500)
      return { text: "Elite", badge: "bg-[#DDE6F5] text-[#223564]" };
    if (wilksScore >= 400)
      return { text: "Advanced", badge: "bg-[#E5EFD5] text-[#2B4612]" };
    if (wilksScore >= 300)
      return { text: "Intermediate", badge: "bg-[#FBEAC0] text-[#664405]" };
    if (wilksScore >= 200)
      return { text: "Novice", badge: "bg-[#FBEAC0] text-[#664405]" };
    return { text: "Beginner", badge: "bg-[#EFEAD8] text-[#4C5248]" };
  };

  const classification = getClassification();
  const ratio =
    bodyWeight > 0 ? (liftedWeight / bodyWeight).toFixed(2) : "0.00";

  return (
    <div className="rounded-2xl border border-[#D5DEEC] bg-[#FAF5E4]/75 p-5 sm:p-6 space-y-5 text-left animate-in fade-in duration-500 motion-reduce:animate-none">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h2
          ref={resultHeadingRef}
          tabIndex={-1}
          style={serifFont}
          className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
        >
          Wilks Coefficient Results
        </h2>
        <div className="flex items-center gap-2 shrink-0">
          <StatusPill
            status={resolvedStatus}
            labelOverride={resolvedStatus === "warning" ? "Building" : undefined}
          />
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${classification.badge}`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{classification.text}</span>
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-[#D5DEEC] bg-[#FCF9F0] p-5 text-center space-y-1">
        <p
          style={serifFont}
          className="text-4xl sm:text-5xl font-bold leading-none tabular-nums text-[#223564]"
        >
          {wilksScore.toFixed(2)}
        </p>
        <p className="text-xs text-[#5E645A]">Wilks Score</p>
        <p className="text-sm font-medium text-[#4F554D] pt-1">{description}</p>
      </div>

      <ScaleRangeBar
        value={wilksScore}
        min={100}
        max={550}
        optimalStart={400}
        optimalEnd={550}
        status={resolvedStatus}
        segments={[
          { label: "Novice", range: "200" },
          { label: "Intermediate", range: "300" },
          { label: "Advanced", range: "400" },
          { label: "Elite", range: "500+" },
        ]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#FCF9F0]">
          <div className="flex items-center gap-2">
            <Weight className="h-4 w-4 text-[#385393]" aria-hidden="true" />
            <span className="text-xs text-[#5E645A]">Total Weight</span>
          </div>
          <p className="font-bold tabular-nums text-sm text-[#223564]">
            {liftedWeight} kg
          </p>
        </div>

        <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#FCF9F0]">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#385393]" aria-hidden="true" />
            <span className="text-xs text-[#5E645A]">Body Weight</span>
          </div>
          <p className="font-bold tabular-nums text-sm text-[#223564]">
            {bodyWeight} kg
          </p>
        </div>

        {calculationMethod === "separate" && (
          <>
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#FCF9F0]">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-[#385393]" aria-hidden="true" />
                <span className="text-xs text-[#5E645A]">Bench Press</span>
              </div>
              <p className="font-bold tabular-nums text-sm text-[#223564]">
                {benchPress} kg
              </p>
            </div>
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#FCF9F0]">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-[#385393]" aria-hidden="true" />
                <span className="text-xs text-[#5E645A]">Squat</span>
              </div>
              <p className="font-bold tabular-nums text-sm text-[#223564]">
                {squat} kg
              </p>
            </div>
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#FCF9F0]">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-[#385393]" aria-hidden="true" />
                <span className="text-xs text-[#5E645A]">Deadlift</span>
              </div>
              <p className="font-bold tabular-nums text-sm text-[#223564]">
                {deadlift} kg
              </p>
            </div>
          </>
        )}

        <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#FCF9F0]">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-[#385393]" aria-hidden="true" />
            <span className="text-xs text-[#5E645A]">Strength / BW</span>
          </div>
          <p className="font-bold tabular-nums text-sm text-[#223564]">
            {ratio}×
          </p>
        </div>
      </div>

      <SavedToDashboardBadge visible={isSaved} />
    </div>
  );
};

export default WilksResults;
