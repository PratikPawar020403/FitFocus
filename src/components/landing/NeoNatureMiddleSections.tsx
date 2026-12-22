import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { storage } from "@/utils/storage";
import {
  CALCULATORS,
  FEATURED_CALCULATORS,
  type CalculatorCategoryId,
} from "@/data/calculators";
import NeoNatureCornerBlobs from "./NeoNatureCornerBlobs";
import { cn } from "@/lib/utils";

const CATEGORY_ACCENTS: Record<
  Exclude<CalculatorCategoryId, "all">,
  {
    blobBg: string;
    iconColor: string;
    hoverBorder: string;
    hoverShadow: string;
    pillText: string;
    accentText: string;
  }
> = {
  "body-composition": {
    blobBg: "bg-[#E6EED4] text-[#4E6927]",
    iconColor: "text-[#4E6927]",
    hoverBorder: "hover:border-[#8BA85A]",
    hoverShadow: "hover:shadow-[0_10px_28px_-10px_rgba(123,153,73,0.28)]",
    pillText: "text-[#4E6927]",
    accentText: "group-hover:text-[#4E6927]",
  },
  metabolism: {
    blobBg: "bg-[#FBEAC0] text-[#8F6514]",
    iconColor: "text-[#8F6514]",
    hoverBorder: "hover:border-[#E2B23B]",
    hoverShadow: "hover:shadow-[0_10px_28px_-10px_rgba(232,189,70,0.3)]",
    pillText: "text-[#8F6514]",
    accentText: "group-hover:text-[#8F6514]",
  },
  cardiovascular: {
    blobBg: "bg-[#F7DFD6] text-[#9E472D]",
    iconColor: "text-[#9E472D]",
    hoverBorder: "hover:border-[#C96D4B]",
    hoverShadow: "hover:shadow-[0_10px_28px_-10px_rgba(201,109,75,0.28)]",
    pillText: "text-[#9E472D]",
    accentText: "group-hover:text-[#9E472D]",
  },
  lifestyle: {
    blobBg: "bg-[#DDE6F5] text-[#355691]",
    iconColor: "text-[#355691]",
    hoverBorder: "hover:border-[#5675BB]",
    hoverShadow: "hover:shadow-[0_10px_28px_-10px_rgba(75,116,184,0.28)]",
    pillText: "text-[#355691]",
    accentText: "group-hover:text-[#355691]",
  },
};

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

/** Subtle SVG paper grain overlay matching the hero background texture */
const grainStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)' opacity='0.04'/%3E%3C/svg%3E")`,
};

const WaveDivider = ({
  topColor,
  bottomColor,
  flip = false,
}: {
  topColor: string;
  bottomColor: string;
  flip?: boolean;
}) => (
  <div
    aria-hidden="true"
    className="w-full overflow-hidden leading-none select-none pointer-events-none"
    style={{ backgroundColor: topColor }}
  >
    <svg
      viewBox="0 0 1440 56"
      preserveAspectRatio="none"
      className={cn("block w-full h-7 sm:h-10 md:h-12", flip && "scale-x-[-1]")}
    >
      <path
        d="M0,26 C220,54 440,6 720,28 C1000,50 1240,10 1440,30 L1440,56 L0,56 Z"
        fill={bottomColor}
      />
    </svg>
  </div>
);

const NeoNatureMiddleSections: React.FC = () => {
  const savedMetrics = useMemo(() => storage.getMetrics(), []);
  const recentCalculators = useMemo(
    () => CALCULATORS.filter((c) => c.hasMetric(savedMetrics)).slice(0, 4),
    [savedMetrics]
  );

  return (
    <>
      {/* Hero (#faf5e4) -> Tools Section (#efe7cc) */}
      <WaveDivider topColor="#faf5e4" bottomColor="#efe7cc" />

      {/* 1. EXPLORE YOUR HEALTH TOOLS (6 FEATURED CALCULATORS) */}
      <section
        id="tools-section"
        aria-labelledby="tools-heading"
        className="relative overflow-hidden bg-[#efe7cc] py-12 sm:py-16 lg:py-20"
        style={grainStyle}
      >
        <NeoNatureCornerBlobs variant="tools" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 sm:mb-10 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C7834] mb-1.5">
              Featured Tools
            </p>
            <h2
              id="tools-heading"
              style={serifFont}
              className="text-3xl sm:text-4xl font-bold tracking-[-0.015em] text-[#262A27]"
            >
              Explore your health tools
            </h2>
          </div>

          {/* 3-column desktop, 2-column tablet, 1-column mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURED_CALCULATORS.map((calc, idx) => {
              const Icon = calc.icon;
              const accent = CATEGORY_ACCENTS[calc.categoryId];
              const blobRadii = [
                "46% 54% 52% 48% / 50% 44% 56% 50%",
                "54% 46% 44% 56% / 48% 54% 46% 52%",
                "48% 52% 58% 42% / 54% 46% 54% 46%",
              ][idx % 3];

              return (
                <Link
                  key={calc.id}
                  to={calc.to}
                  style={{
                    ...grainStyle,
                    borderRadius: "20px 26px 22px 24px",
                  }}
                  className={cn(
                    "group relative flex flex-col justify-between gap-3 border border-[#E4DCC3] bg-[#FBF7EA] p-5 text-left shadow-[0_4px_16px_-8px_rgba(38,42,39,0.12)] no-underline",
                    "motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efe7cc]",
                    accent.hoverBorder,
                    accent.hoverShadow
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        aria-hidden="true"
                        style={{ borderRadius: blobRadii }}
                        className={cn(
                          "inline-flex h-11 w-11 items-center justify-center transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105",
                          accent.blobBg
                        )}
                      >
                        <Icon className={cn("h-5 w-5", accent.iconColor)} />
                      </span>
                      <span
                        className={cn(
                          "text-[11px] font-semibold uppercase tracking-wider",
                          accent.pillText
                        )}
                      >
                        {calc.categoryLabel}
                      </span>
                    </div>

                    <div className="pr-6">
                      <h3
                        className={cn(
                          "font-sans text-base font-semibold text-[#262A27] transition-colors",
                          accent.accentText
                        )}
                      >
                        {calc.title}
                      </h3>
                      <p className="text-sm text-[#4F554D] mt-1 leading-snug line-clamp-2">
                        {calc.shortDescription}
                      </p>
                    </div>
                  </div>

                  <ArrowRight
                    aria-hidden="true"
                    className="absolute bottom-4 right-4 h-4 w-4 text-[#5C7834]/65 transition-all motion-safe:duration-300 group-hover:text-[#5C7834] motion-safe:group-hover:translate-x-0.5"
                  />
                </Link>
              );
            })}
          </div>

          {/* Prominent secondary button under the grid */}
          <div className="mt-8 sm:mt-10 flex justify-center">
            <Link
              to="/calculators"
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#5C7834] bg-[#FBF7EA] px-6 py-2.5 text-sm font-semibold text-[#3C521E] shadow-sm hover:bg-[#E7EED7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] focus-visible:ring-offset-2 focus-visible:ring-offset-[#efe7cc] transition-colors"
            >
              <span>View all {CALCULATORS.length} calculators</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tools (#efe7cc) -> Recent / Starter CTA (#faf5e4) */}
      <WaveDivider topColor="#efe7cc" bottomColor="#faf5e4" flip />

      {/* 2. COMPACT RECENT CALCULATORS OR STARTER GOALS BLOCK */}
      <section
        aria-labelledby="next-step-heading"
        className="relative overflow-hidden bg-[#faf5e4] pt-8 pb-4 sm:pt-10 sm:pb-6"
        style={grainStyle}
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            data-neo-ui="true"
            style={{
              ...grainStyle,
              borderRadius: "26px 22px 28px 20px",
            }}
            className="relative overflow-hidden border border-[#E2D9BE] bg-[#FBF7EA] px-5 py-7 sm:px-8 sm:py-8 shadow-[0_6px_24px_-12px_rgba(38,42,39,0.12)]"
          >
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              {recentCalculators.length > 0 ? (
                <>
                  <div className="space-y-1 text-left">
                    <h2
                      id="next-step-heading"
                      style={serifFont}
                      className="text-2xl sm:text-3xl font-bold tracking-[-0.015em] text-[#262A27]"
                    >
                      Pick up where you left off
                    </h2>
                    <p className="text-sm text-[#4F554D]">
                      Jump back into your saved calculators or review your full summary.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {recentCalculators.map((calc) => (
                      <Link
                        key={calc.id}
                        to={calc.to}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFD6BA] bg-[#F5EFD8] px-4 py-2 text-sm font-medium text-[#262A27] hover:border-[#7B9949] hover:bg-[#ECE4C7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] transition-colors"
                      >
                        <span>{calc.title.replace(" Calculator", "")}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#5C7834]" />
                      </Link>
                    ))}
                    <Link
                      to="/dashboard"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#5C7834] px-5 py-2 text-sm font-medium text-[#FAF6E9] hover:bg-[#4D662A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] transition-colors"
                    >
                      <span>Open Dashboard</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-1 text-left">
                    <h2
                      id="next-step-heading"
                      style={serifFont}
                      className="text-2xl sm:text-3xl font-bold tracking-[-0.015em] text-[#262A27]"
                    >
                      Not sure where to start?
                    </h2>
                    <p className="text-sm text-[#4F554D]">
                      Pick a goal below — each tool takes less than a minute.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      to="/calculators?category=body-composition"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#D4DFBE] bg-[#ECF3DC] px-4 py-2 text-sm font-medium text-[#2E3F18] hover:border-[#7B9949] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] transition-colors"
                    >
                      <span>Check my weight</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/calculators?category=metabolism"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F0D99B] bg-[#FBF0D1] px-4 py-2 text-sm font-medium text-[#5D420C] hover:border-[#D9A732] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F6514] transition-colors"
                    >
                      <span>Calories I burn</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/calculators?category=heart"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#EBCBC0] bg-[#F9E6DF] px-4 py-2 text-sm font-medium text-[#6B2D1B] hover:border-[#C96D4B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9E472D] transition-colors"
                    >
                      <span>Heart health</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default NeoNatureMiddleSections;
