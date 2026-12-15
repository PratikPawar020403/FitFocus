import React from "react";
import { Link } from "react-router-dom";
import { Calculator } from "lucide-react";
import { UserMetrics } from "@/utils/storage";
import { CALCULATORS, type CalculatorCategoryId } from "@/data/calculators";
import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  metrics?: UserMetrics;
  hasMetrics?: boolean;
}

const PEBBLE_COLORS: Record<
  Exclude<CalculatorCategoryId, "all">,
  { filled: string; empty: string }
> = {
  "body-composition": {
    filled: "bg-[#7B9949] border-[#5C7834]",
    empty: "bg-[#E6EED4]/70 border-[#B7CAA0]",
  },
  metabolism: {
    filled: "bg-[#E5A92A] border-[#C48B14]",
    empty: "bg-[#FBEAC0]/70 border-[#E2CA89]",
  },
  cardiovascular: {
    filled: "bg-[#C96D4B] border-[#A85334]",
    empty: "bg-[#F7DFD6]/70 border-[#DFB5A7]",
  },
  lifestyle: {
    filled: "bg-[#4967AC] border-[#365191]",
    empty: "bg-[#DDE6F5]/70 border-[#B4C5E4]",
  },
};

const PEBBLE_RADII = [
  "46% 54% 52% 48% / 50% 44% 56% 50%",
  "54% 46% 44% 56% / 48% 54% 46% 52%",
  "48% 52% 58% 42% / 54% 46% 54% 46%",
  "52% 48% 46% 54% / 44% 56% 44% 56%",
];

export const DashboardPebbles: React.FC<{ metrics: UserMetrics }> = ({ metrics }) => {
  const triedCount = CALCULATORS.filter((c) => c.hasMetric(metrics)).length;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5">
      <div
        className="flex flex-wrap items-center gap-1.5 max-w-[210px] sm:max-w-none"
        aria-hidden="true"
      >
        {CALCULATORS.map((calc, idx) => {
          const filled = calc.hasMetric(metrics);
          const palette = PEBBLE_COLORS[calc.categoryId];
          return (
            <span
              key={calc.id}
              title={calc.title}
              style={{ borderRadius: PEBBLE_RADII[idx % PEBBLE_RADII.length] }}
              className={cn(
                "inline-block h-3.5 w-4 border transition-colors",
                filled ? palette.filled : palette.empty
              )}
            />
          );
        })}
      </div>
      <span className="text-xs font-medium text-[#4F554D] tabular-nums">
        {triedCount} of {CALCULATORS.length} tools tried
      </span>
    </div>
  );
};

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const getTimeGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning — here's where your numbers stand today.";
  if (hour < 17) return "Good afternoon — here's where your numbers stand today.";
  return "Good evening — here's where your numbers stand today.";
};

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  metrics = {},
  hasMetrics = false,
}) => {
  const greeting = getTimeGreeting();

  return (
    <header className="relative z-10 text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4 pr-20 sm:pr-32 md:pr-0">
      <div className="space-y-2.5 max-w-2xl">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#DCE9C2] text-[#3B5719]">
            Personal analytics
          </span>
        </div>
        <h1
          style={serifFont}
          className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.015em] text-[#262A27]"
        >
          Your Health Dashboard
        </h1>
        {hasMetrics ? (
          <div className="space-y-2.5">
            <p className="text-sm font-medium text-[#3B5719]">{greeting}</p>
            <p className="text-sm sm:text-base text-[#4F554D] leading-relaxed">
              Review your recorded measurements across body composition, heart health, metabolism, and daily habits.
            </p>
            <DashboardPebbles metrics={metrics} />
          </div>
        ) : null}
      </div>

      {hasMetrics && (
        <div className="shrink-0">
          <Link
            to="/calculators"
            className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 rounded-full border border-[#C9D6AE] bg-[#FCF9F0] px-4 py-2 text-sm font-medium text-[#353B34] hover:border-[#8BA85A] hover:bg-[#F3F6EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] transition-colors"
          >
            <Calculator className="h-4 w-4 text-[#4E6927]" />
            <span>All Calculators</span>
          </Link>
        </div>
      )}
    </header>
  );
};

export default DashboardHeader;
