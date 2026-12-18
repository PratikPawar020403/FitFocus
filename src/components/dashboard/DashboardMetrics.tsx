import React from "react";
import { UserMetrics } from "@/utils/storage";
import BodyCompositionMetrics from "./metrics/BodyCompositionMetrics";
import CardiovascularMetrics from "./metrics/CardiovascularMetrics";
import MetabolicMetrics from "./metrics/MetabolicMetrics";
import LifestyleMetrics from "./metrics/LifestyleMetrics";
import { MetricCategory } from "../ui-custom/MetricCard";
import {
  Activity,
  ArrowRight,
  Flame,
  HeartPulse,
  Scale,
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import PipNote from "./PipNote";
import {
  getCardioPipLine,
  getLifestylePipLine,
  getMetabolicPipLine,
} from "@/utils/calculators/pipCopy";

import type { EthnicityBackground } from "@/utils/calculators/clinicalConfig";

interface DashboardMetricsProps {
  metrics: UserMetrics;
  profile: {
    gender?: "male" | "female";
    age?: number;
    ethnicityBackground?: EthnicityBackground;
  };
  onMetricClick: (calculator: string) => void;
}

interface GhostCalculator {
  label: string;
  hint: string;
  to: string;
}

const SECTION_THEMES: Record<
  MetricCategory,
  {
    blobBg: string;
    iconColor: string;
    linkColor: string;
    ghostHover: string;
    ghostAccent: string;
  }
> = {
  "body-composition": {
    blobBg: "bg-[#E9F1D8]",
    iconColor: "text-[#4A6623]",
    linkColor: "text-[#3B5719]",
    ghostHover: "hover:border-[#8BA85A] hover:bg-[#FCF9F0]",
    ghostAccent: "text-[#3B5719]",
  },
  cardiovascular: {
    blobBg: "bg-[#F8E2DA]",
    iconColor: "text-[#B14E2F]",
    linkColor: "text-[#9F4428]",
    ghostHover: "hover:border-[#C96D4B] hover:bg-[#FCF9F0]",
    ghostAccent: "text-[#9F4428]",
  },
  metabolism: {
    blobBg: "bg-[#FCEEC8]",
    iconColor: "text-[#9A6A09]",
    linkColor: "text-[#855A06]",
    ghostHover: "hover:border-[#E2A92C] hover:bg-[#FCF9F0]",
    ghostAccent: "text-[#855A06]",
  },
  lifestyle: {
    blobBg: "bg-[#E2EAF7]",
    iconColor: "text-[#385393]",
    linkColor: "text-[#2F4884]",
    ghostHover: "hover:border-[#5D7EC4] hover:bg-[#FCF9F0]",
    ghostAccent: "text-[#2F4884]",
  },
};

const CategoryMotif: React.FC<{ category: MetricCategory }> = ({ category }) => {
  if (category === "body-composition") {
    // Stacked stones
    return (
      <svg
        width="32"
        height="24"
        viewBox="0 0 32 24"
        fill="none"
        aria-hidden="true"
        className="opacity-45 shrink-0"
      >
        <ellipse cx="16" cy="18.5" rx="11" ry="4" fill="#A6BC7B" />
        <ellipse cx="16" cy="12" rx="7.5" ry="3.2" fill="#8EA85E" />
        <ellipse cx="16" cy="6.5" rx="4.5" ry="2.4" fill="#72903D" />
      </svg>
    );
  }
  if (category === "cardiovascular") {
    // Round terracotta pebble
    return (
      <svg
        width="26"
        height="22"
        viewBox="0 0 26 22"
        fill="none"
        aria-hidden="true"
        className="opacity-45 shrink-0"
      >
        <path
          d="M6 5 C11 1.5, 20 2.5, 22.5 8.5 C24.5 13.5, 20.5 19.5, 13.5 19.5 C6.5 19.5, 2 14.5, 3 9 C3.5 7, 4.5 5.8, 6 5 Z"
          fill="#C96D4B"
        />
      </svg>
    );
  }
  if (category === "metabolism") {
    // Leaf
    return (
      <svg
        width="26"
        height="24"
        viewBox="0 0 26 24"
        fill="none"
        aria-hidden="true"
        className="opacity-45 shrink-0"
      >
        <path
          d="M4 19 C4 10, 11 4, 22 4 C22 14, 16 20, 7 20 C5.8 20, 4.8 19.6, 4 19 Z"
          fill="#E5A92A"
        />
        <path
          d="M6 18 C10 14, 15 10, 20 6"
          stroke="#9A6A09"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  // Soft cobalt drop
  return (
    <svg
      width="22"
      height="24"
      viewBox="0 0 22 24"
      fill="none"
      aria-hidden="true"
      className="opacity-45 shrink-0"
    >
      <path
        d="M11 2.5 C15.5 8.5, 18.5 12, 18.5 15.5 C18.5 19.5, 15.2 22, 11 22 C6.8 22, 3.5 19.5, 3.5 15.5 C3.5 12, 6.5 8.5, 11 2.5 Z"
        fill="#4967AC"
      />
    </svg>
  );
};

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const CategorySection = ({
  title,
  subtitle,
  icon: Icon,
  category,
  emptyPrompt,
  emptyTo,
  hasContent,
  ghostCards = [],
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  category: MetricCategory;
  emptyPrompt: string;
  emptyTo: string;
  hasContent: boolean;
  ghostCards?: GhostCalculator[];
  children: React.ReactNode;
}) => {
  const theme = SECTION_THEMES[category];

  return (
    <section className="space-y-4 text-left">
      <div className="flex flex-wrap items-start sm:items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <span
            style={{ borderRadius: "46% 54% 50% 50% / 52% 46% 54% 48%" }}
            className={cn(
              "h-9 w-9 flex items-center justify-center shrink-0",
              theme.blobBg,
              theme.iconColor
            )}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              style={serifFont}
              className="text-lg sm:text-xl font-bold tracking-[-0.01em] text-[#262A27] leading-snug"
            >
              {title}
            </h2>
            <p className="text-xs text-[#5E645A] leading-snug">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <CategoryMotif category={category} />
          {hasContent && (
            <Link
              to={emptyTo}
              className={cn(
                "text-xs font-semibold hover:underline inline-flex items-center gap-1 min-h-[36px] px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] rounded-md",
                theme.linkColor
              )}
            >
              <span>Update</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {hasContent ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 items-start">
          {children}
          {ghostCards.map((ghost, idx) => (
            <Link
              key={ghost.to}
              to={ghost.to}
              className={cn(
                "group flex flex-col justify-between rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FAF5E4]/65 p-4 sm:p-5 transition-all duration-300 ease-out motion-reduce:transition-none no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                theme.ghostHover,
                idx > 0 && "hidden sm:flex"
              )}
            >
              <div className="space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#565B50]">
                  Next step
                </span>
                <p className="text-xs text-[#5E645A] leading-relaxed">
                  {ghost.hint}
                </p>
              </div>
              <span
                className={cn(
                  "mt-3 inline-flex items-center gap-1.5 text-sm font-semibold",
                  theme.ghostAccent
                )}
              >
                <span>Try {ghost.label}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <Link
          to={emptyTo}
          className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FCF9F0]/75 px-5 py-4 text-sm text-[#5E645A] hover:border-[#8BA85A] hover:text-[#262A27] transition-colors no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
        >
          <span>{emptyPrompt}</span>
          <span
            className={cn(
              "inline-flex items-center gap-1 text-xs font-semibold shrink-0",
              theme.linkColor
            )}
          >
            <span>Calculate</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
      )}
    </section>
  );
};

const DashboardMetrics = ({
  metrics,
  profile,
  onMetricClick,
}: DashboardMetricsProps) => {
  const hasBody = Boolean(
    metrics.bmi ||
      (metrics.bodyFatPercentage && profile.gender) ||
      metrics.rfm ||
      (metrics.whr && profile.gender) ||
      metrics.whtr ||
      metrics.absi ||
      metrics.bri
  );

  const hasCardio = Boolean(
    metrics.restingHeartRate ||
      metrics.mhr ||
      metrics.targetHeartRate ||
      metrics.bloodPressure ||
      metrics.vo2max
  );

  const hasMetabolic = Boolean(
    metrics.bmr || metrics.tdee || metrics.lbm || metrics.proteinRange
  );

  const hasLifestyle = Boolean(
    metrics.waterIntake ||
      (metrics.dailySteps && profile.age) ||
      metrics.sleepEfficiency ||
      metrics.ipfGlScore ||
      metrics.wilksScore
  );

  // Per-category missing "next step" ghost cards (to fill sparse rows)
  const bodyGhosts: GhostCalculator[] = [];
  if (!metrics.bmi) {
    bodyGhosts.push({
      label: "BMI",
      hint: "Quick weight-to-height check in under a minute.",
      to: "/calculators/bmi",
    });
  }
  if (!metrics.bodyFatPercentage) {
    bodyGhosts.push({
      label: "Body Fat",
      hint: "Estimate body fat and lean mass with a tape measure.",
      to: "/calculators/body-fat",
    });
  }
  if (!metrics.whr && !metrics.whtr && !metrics.bri) {
    bodyGhosts.push({
      label: "Waist Ratios",
      hint: "Check WHR, WHtR, and Body Roundness Index.",
      to: "/calculators/waist-ratios",
    });
  }

  const cardioGhosts: GhostCalculator[] = [];
  if (hasCardio && (!metrics.restingHeartRate || !metrics.targetHeartRate)) {
    cardioGhosts.push({
      label: "Heart Rate Zones",
      hint: "Complete your resting and target training zones.",
      to: "/calculators/heart-rate",
    });
  }

  const metabolicGhosts: GhostCalculator[] = [];
  if (!metrics.bmr) {
    metabolicGhosts.push({
      label: "BMR",
      hint: "See how many calories your body uses at rest.",
      to: "/calculators/bmr",
    });
  }
  if (!metrics.tdee) {
    metabolicGhosts.push({
      label: "TDEE",
      hint: "Estimate your total daily energy burn.",
      to: "/calculators/tdee",
    });
  }

  const lifestyleGhosts: GhostCalculator[] = [];
  if (!metrics.waterIntake) {
    lifestyleGhosts.push({
      label: "Water Intake",
      hint: "Find a simple daily hydration target.",
      to: "/calculators/water-intake",
    });
  }
  if (!metrics.dailySteps) {
    lifestyleGhosts.push({
      label: "Daily Steps",
      hint: "See how your daily movement compares.",
      to: "/calculators/daily-steps",
    });
  }
  if (!metrics.sleepEfficiency) {
    lifestyleGhosts.push({
      label: "Sleep Efficiency",
      hint: "Check how much of your time in bed is restful sleep.",
      to: "/calculators/sleep-efficiency",
    });
  }
  if (!metrics.ipfGlScore && !metrics.wilksScore) {
    lifestyleGhosts.push({
      label: "IPF GL & Strength Score",
      hint: "Powerlifting sport score (not a health metric).",
      to: "/calculators/wilks",
    });
  }

  const cardioPip = getCardioPipLine(metrics);
  const metabolicPip = getMetabolicPipLine(metrics, profile);
  const lifestylePip = getLifestylePipLine(metrics, profile);

  return (
    <div className="space-y-9">
      <CategorySection
        title="Body Composition"
        subtitle="Weight balance, body fat estimates, and shape distribution"
        icon={Scale}
        category="body-composition"
        hasContent={hasBody}
        ghostCards={bodyGhosts.slice(0, 2)}
        emptyPrompt="No body composition metrics logged yet. Start with BMI or Body Fat."
        emptyTo="/calculators/bmi"
      >
        <BodyCompositionMetrics
          metrics={metrics}
          profile={profile}
          onMetricClick={onMetricClick}
        />
      </CategorySection>

      {hasCardio && cardioPip && (
        <PipNote body={cardioPip.body} tone="terracotta" />
      )}

      <CategorySection
        title="Cardiovascular Health"
        subtitle="Resting heart rate and target training zones"
        icon={HeartPulse}
        category="cardiovascular"
        hasContent={hasCardio}
        ghostCards={cardioGhosts.slice(0, 1)}
        emptyPrompt="No heart rate metrics logged yet. Calculate your resting and training zones."
        emptyTo="/calculators/heart-rate"
      >
        <CardiovascularMetrics
          metrics={metrics}
          onMetricClick={onMetricClick}
        />
      </CategorySection>

      {hasMetabolic && metabolicPip && (
        <PipNote body={metabolicPip.body} tone="mustard" />
      )}

      <CategorySection
        title="Metabolism & Energy"
        subtitle="Resting metabolic burn and total daily energy needs"
        icon={Flame}
        category="metabolism"
        hasContent={hasMetabolic}
        ghostCards={metabolicGhosts.slice(0, 2)}
        emptyPrompt="No metabolic metrics logged yet. Estimate your BMR or TDEE."
        emptyTo="/calculators/tdee"
      >
        <MetabolicMetrics metrics={metrics} onMetricClick={onMetricClick} />
      </CategorySection>

      {hasLifestyle && lifestylePip && (
        <PipNote body={lifestylePip.body} tone="cobalt" />
      )}

      <CategorySection
        title="Lifestyle & Strength"
        subtitle="Hydration, daily movement, sleep recovery, and IPF GL (sport score)"
        icon={Activity}
        category="lifestyle"
        hasContent={hasLifestyle}
        ghostCards={lifestyleGhosts.slice(0, 2)}
        emptyPrompt="No lifestyle metrics logged yet. Track hydration, steps, sleep, or IPF GL (sport score)."
        emptyTo="/calculators/sleep-efficiency"
      >
        <LifestyleMetrics
          metrics={metrics}
          profile={profile}
          onMetricClick={onMetricClick}
        />
      </CategorySection>
    </div>
  );
};

export default DashboardMetrics;
