import React, { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { HealthStatus, formatTime } from "@/lib/utils";
import { getTotalSleepAssessment } from "@/utils/calculators/sleep";
import { storage } from "@/utils/storage";
import {
  NeoNatureCard,
  SavedToDashboardBadge,
  ScaleRangeBar,
  StatusPill,
} from "@/components/calculators/NeoNatureResultPrimitives";

interface SleepEfficiencyResultsProps {
  efficiency: number | null;
  status: string;
  description: string;
  timeInBed: number;
  timeSleeping: number;
  isSaved?: boolean;
  resultHeadingRef?: React.RefObject<HTMLHeadingElement>;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const SleepEfficiencyResults: React.FC<SleepEfficiencyResultsProps> = ({
  efficiency,
  status,
  description,
  timeInBed,
  timeSleeping,
  isSaved = false,
  resultHeadingRef,
}) => {
  const storedAge = storage.getProfile().age;
  const [customAge, setCustomAge] = useState<number>(storedAge ?? 30);
  const [editingAge, setEditingAge] = useState(false);
  const [hasCustomAge, setHasCustomAge] = useState(Boolean(storedAge));

  if (efficiency === null) {
    return (
      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-5">
          <h2
            ref={resultHeadingRef}
            tabIndex={-1}
            style={serifFont}
            className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
          >
            Your Sleep Efficiency
          </h2>
          <div
            className="rounded-2xl border border-dashed border-[#CFD9EA] bg-[#FAF5E4]/75 p-7 text-center space-y-3.5"
            aria-live="polite"
          >
            <div className="mx-auto max-w-xs space-y-2.5 opacity-65" aria-hidden="true">
              <div className="mx-auto h-8 w-24 rounded-full bg-[#DDE6F5]" />
              <div className="relative h-2.5 rounded-full bg-[#EAE3CF]">
                <div className="absolute inset-y-0 left-[70%] w-[30%] rounded-full bg-[#C8DCA4]" />
                <div className="absolute top-1/2 -translate-y-1/2 left-[76%] h-4 w-4 rounded-full border-2 border-[#FCF9F0] bg-[#4967AC]" />
              </div>
            </div>
            <p className="text-sm font-medium text-[#5E645A]">
              Your result will appear here.
            </p>
          </div>
        </div>
      </NeoNatureCard>
    );
  }

  const timeAwake = Math.max(0, timeInBed - timeSleeping);
  const totalSleep = getTotalSleepAssessment(timeSleeping, customAge);
  const resolvedStatus = (
    status === "optimal" || status === "warning" || status === "risk"
      ? status
      : "neutral"
  ) as HealthStatus;

  return (
    <NeoNatureCard categoryId="lifestyle">
      <div className="p-5 sm:p-6 space-y-5 animate-in fade-in duration-500 motion-reduce:animate-none">
        <div className="flex items-center justify-between gap-2">
          <h2
            ref={resultHeadingRef}
            tabIndex={-1}
            style={serifFont}
            className="text-lg sm:text-xl font-bold text-[#262A27] focus:outline-none"
          >
            Your Sleep Efficiency
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <StatusPill status={resolvedStatus} />
            <span className="text-xs font-medium text-[#5E645A]">
              {description}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#D5DEEC] bg-[#FAF5E4]/75 p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <p
                style={serifFont}
                className="text-4xl sm:text-5xl font-bold leading-none tabular-nums text-[#223564]"
              >
                {efficiency.toFixed(1)}%
              </p>
              <p className="text-xs text-[#5E645A] mt-1">sleep efficiency</p>
            </div>
            <span className="text-xs font-medium text-[#5E645A]">
              {efficiency >= 85
                ? "Your sleep is efficient"
                : efficiency >= 75
                  ? "Room to improve"
                  : "Worth a closer look"}
            </span>
          </div>

          <ScaleRangeBar
            value={efficiency}
            min={50}
            max={100}
            optimalStart={85}
            optimalEnd={100}
            status={resolvedStatus}
            unit="%"
            segments={[
              { label: "Poor", range: "<75%" },
              { label: "Fair", range: "75–84%" },
              { label: "Good", range: "85%+" },
            ]}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#D5DEEC] bg-[#F1F5FB]">
            <div className="flex items-center gap-2">
              <Moon className="h-4 w-4 text-[#385393]" aria-hidden="true" />
              <span className="text-xs font-medium text-[#5E645A]">
                Time Asleep
              </span>
            </div>
            <p className="font-bold tabular-nums text-sm text-[#223564]">
              {formatTime(timeSleeping)}
            </p>
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl border border-[#EAE0C8] bg-[#FDF6E4]">
            <div className="flex items-center gap-2">
              <Sun className="h-4 w-4 text-[#B87D0B]" aria-hidden="true" />
              <span className="text-xs font-medium text-[#5E645A]">
                Awake in Bed
              </span>
            </div>
            <p className="font-bold tabular-nums text-sm text-[#684505]">
              {formatTime(timeAwake)}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {!hasCustomAge && !editingAge && (
            <button
              type="button"
              onClick={() => setEditingAge(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D5DEEC] bg-[#F1F5FB] px-3 py-1 text-xs font-medium text-[#223564] hover:bg-[#E4ECF8]"
            >
              Using age 30, change
            </button>
          )}
          {editingAge && (
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="sleep-age-inline" className="font-medium text-[#262A27]">
                Age:
              </label>
              <input
                id="sleep-age-inline"
                type="number"
                min={18}
                max={100}
                value={customAge}
                onChange={(e) => {
                  const val = Math.max(18, Math.min(100, Number(e.target.value) || 30));
                  setCustomAge(val);
                  setHasCustomAge(true);
                  storage.saveProfile({ age: val });
                }}
                className="w-20 rounded-lg border border-[#D5DEEC] bg-[#FAF5E4] px-2 py-1 text-xs text-[#262A27]"
              />
              <button
                type="button"
                onClick={() => setEditingAge(false)}
                className="rounded-full bg-[#385393] px-2.5 py-1 text-xs font-semibold text-white"
              >
                Done
              </button>
            </div>
          )}
          <p className="text-xs sm:text-sm text-[#4F554D] leading-relaxed">
            Total sleep time is{" "}
            <span className="font-semibold text-[#262A27] tabular-nums">
              {totalSleep.hours} h
            </span>{" "}
            ({totalSleep.targetText}). Efficiency of 85%+ is in the usual range, though efficiency alone can mislead if total sleep is very short.
          </p>
        </div>

        <SavedToDashboardBadge visible={isSaved} />
      </div>
    </NeoNatureCard>
  );
};

export default SleepEfficiencyResults;
