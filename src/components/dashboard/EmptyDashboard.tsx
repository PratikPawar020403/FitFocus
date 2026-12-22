import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, HeartPulse, Moon, Scale } from "lucide-react";
import { DashboardPebbles } from "./DashboardHeader";
import { CALCULATORS } from "@/data/calculators";
import { UserMetrics } from "@/utils/storage";
import { cn } from "@/lib/utils";

const starterTools = [
  {
    title: "Body Mass Index",
    subtitle: "Weight-to-height baseline",
    to: "/calculators/bmi",
    icon: Scale,
    blobBg: "bg-[#DCE9C2]",
    iconColor: "text-[#3B5719]",
    borderTint: "border-[#CBDAA9] hover:border-[#6A8839]",
    topBar: "border-t-[3px] border-t-[#7B9949]",
    hoverText: "group-hover:text-[#3B5719]",
  },
  {
    title: "Daily Energy (TDEE)",
    subtitle: "Calorie & activity target",
    to: "/calculators/tdee",
    icon: Flame,
    blobBg: "bg-[#FAE29C]",
    iconColor: "text-[#784E08]",
    borderTint: "border-[#EAD18A] hover:border-[#D4971B]",
    topBar: "border-t-[3px] border-t-[#E2A829]",
    hoverText: "group-hover:text-[#784E08]",
  },
  {
    title: "Heart Rate Zones",
    subtitle: "Resting & training BPM",
    to: "/calculators/heart-rate",
    icon: HeartPulse,
    blobBg: "bg-[#F4CFC2]",
    iconColor: "text-[#8B351D]",
    borderTint: "border-[#E6BEB0] hover:border-[#B85B39]",
    topBar: "border-t-[3px] border-t-[#C96D4B]",
    hoverText: "group-hover:text-[#8B351D]",
  },
  {
    title: "Sleep Efficiency",
    subtitle: "Restorative sleep ratio",
    to: "/calculators/sleep-efficiency",
    icon: Moon,
    blobBg: "bg-[#CEDCF3]",
    iconColor: "text-[#294880]",
    borderTint: "border-[#BACBE8] hover:border-[#3A5698]",
    topBar: "border-t-[3px] border-t-[#4967AC]",
    hoverText: "group-hover:text-[#294880]",
  },
];

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const grainStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)' opacity='0.035'/%3E%3C/svg%3E")`,
};

const EmptyDashboard: React.FC<{
  metrics?: UserMetrics;
  onOpenPasteDialog?: () => void;
}> = ({ metrics = {}, onOpenPasteDialog }) => {
  return (
    <div className="space-y-8 sm:space-y-10">
      {/* 1. Intro Block + 2. Ghost Preview */}
      <div
        style={{
          ...grainStyle,
          borderRadius: "24px 28px 24px 26px",
        }}
        className="border border-[#DFD6BA] bg-[#FCF9F0] p-6 sm:p-8 lg:p-10 shadow-[0_8px_28px_-12px_rgba(38,42,39,0.12)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy & Single Clear CTA */}
          <div className="lg:col-span-6 text-left space-y-5">
            <div className="space-y-2.5">
              <h2
                style={serifFont}
                className="text-2xl sm:text-3xl font-bold tracking-[-0.015em] text-[#262A27]"
              >
                Your first number starts it all
              </h2>
              <p className="text-sm sm:text-base text-[#4F554D] leading-relaxed max-w-lg">
                Complete any calculator and your results appear here automatically. No health data is saved, and refreshing clears your results.
              </p>
            </div>

            {/* Progress Pebbles */}
            <DashboardPebbles metrics={metrics} />

            {/* Single Primary Action + Quiet Secondary Link */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
              <Link
                to="/calculators/bmi"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#5C7834] px-6 py-2.5 text-sm font-semibold text-[#FAF5E4] shadow-sm hover:bg-[#4D662A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F0] transition-colors"
              >
                <span>Start with BMI</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/calculators"
                className="inline-flex min-h-[44px] items-center justify-center sm:justify-start gap-1.5 text-sm font-semibold text-[#355691] hover:text-[#264173] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] rounded-md px-1"
              >
                <span>Browse all {CALCULATORS.length} calculators</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {onOpenPasteDialog && (
              <div>
                <button
                  type="button"
                  onClick={onOpenPasteDialog}
                  className="text-xs font-semibold text-[#4F554D] hover:text-[#25472F] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] rounded px-1 py-0.5"
                >
                  Have numbers from last time? Paste them
                </button>
              </div>
            )}
          </div>

          {/* Right: Soft Ghost Preview (clearly decorative, non-interactive) */}
          <div
            aria-hidden="true"
            className="lg:col-span-6 pointer-events-none select-none"
          >
            <div className="rounded-[22px] border border-dashed border-[#D8CEB0] bg-[#F5F0DF]/75 p-4 sm:p-5 space-y-3">
              <div className="grid grid-cols-3 gap-3 opacity-60">
                {/* Placeholder 1: Semicircular Gauge */}
                <div className="rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] p-3 flex flex-col items-center justify-center gap-1.5">
                  <svg viewBox="0 0 80 48" className="w-16 h-10" fill="none">
                    <path
                      d="M10,42 A30,30 0 0,1 70,42"
                      stroke="#DCE9C2"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10,42 A30,30 0 0,1 46,13"
                      stroke="#7B9949"
                      strokeWidth="8"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="h-2 w-10 rounded-full bg-[#D8D1BA]" />
                </div>

                {/* Placeholder 2: Trend Sparkline */}
                <div className="rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] p-3 flex flex-col justify-between gap-2">
                  <span className="h-2 w-12 rounded-full bg-[#EAD18A]" />
                  <svg viewBox="0 0 80 32" className="w-full h-8" fill="none">
                    <path
                      d="M4,24 C18,22 26,10 40,14 C54,18 64,6 76,8"
                      stroke="#E2A829"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Placeholder 3: Number Tile */}
                <div className="rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] p-3 flex flex-col justify-between gap-2">
                  <span className="h-2 w-10 rounded-full bg-[#CEDCF3]" />
                  <div className="space-y-1.5">
                    <span className="block h-4 w-12 rounded-md bg-[#4967AC]/35" />
                    <span className="block h-2 w-14 rounded-full bg-[#F4CFC2]" />
                  </div>
                </div>
              </div>

              <p className="text-center text-xs font-medium text-[#60665D]">
                Your results will appear here.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Colourful Starting Points (4 whole-card links) */}
      <div className="space-y-4 text-left">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5C7834]">
          Recommended starting points
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {starterTools.map((tool, idx) => {
            const Icon = tool.icon;
            const blobRadii = [
              "46% 54% 52% 48% / 50% 44% 56% 50%",
              "54% 46% 44% 56% / 48% 54% 46% 52%",
              "48% 52% 58% 42% / 54% 46% 54% 46%",
              "52% 48% 46% 54% / 44% 56% 44% 56%",
            ][idx % 4];
            return (
              <Link
                key={tool.to}
                to={tool.to}
                style={{
                  ...grainStyle,
                  borderRadius: "20px 24px 20px 22px",
                }}
                className={cn(
                  "group relative flex min-h-[84px] items-center gap-3.5 border bg-[#FCF9F0] p-4 shadow-[0_4px_16px_-8px_rgba(38,42,39,0.12)] no-underline",
                  "motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-0.5",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f0df]",
                  tool.borderTint,
                  tool.topBar
                )}
              >
                <span
                  aria-hidden="true"
                  style={{ borderRadius: blobRadii }}
                  className={cn(
                    "h-12 w-12 flex items-center justify-center shrink-0 transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105",
                    tool.blobBg,
                    tool.iconColor
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 pr-5">
                  <p
                    className={cn(
                      "text-sm font-semibold text-[#262A27] truncate transition-colors",
                      tool.hoverText
                    )}
                  >
                    {tool.title}
                  </p>
                  <p className="text-xs text-[#4F554D] truncate mt-0.5">
                    {tool.subtitle}
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="absolute right-3.5 bottom-3.5 h-3.5 w-3.5 text-[#5C7834]/60 group-hover:text-[#5C7834] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default EmptyDashboard;
