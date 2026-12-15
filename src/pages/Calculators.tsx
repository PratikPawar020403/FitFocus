import React, { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CalculatorsHeaderBlobs } from "@/components/calculators/CalculatorsHeaderBlobs";
import { SproutPebbleIllustration } from "@/components/ui-custom/SproutPebbleIllustration";
import { ArrowRight } from "lucide-react";
import {
  CALCULATORS,
  CALCULATOR_CATEGORIES,
  resolveCalculatorCategoryParam,
  type CalculatorCategoryId,
} from "@/data/calculators";
import { cn } from "@/lib/utils";

const CATEGORY_ACCENTS: Record<
  Exclude<CalculatorCategoryId, "all">,
  {
    blobBg: string;
    iconColor: string;
    pillBg: string;
    cardBorder: string;
    topBar: string;
    hoverBorder: string;
    hoverShadow: string;
    accentText: string;
    arrowColor: string;
  }
> = {
  "body-composition": {
    blobBg: "bg-[#DCE9C2]",
    iconColor: "text-[#3B5719]",
    pillBg: "bg-[#E5EED1] text-[#3B5719]",
    cardBorder: "border-[#CBDAA9]",
    topBar: "border-t-[3px] border-t-[#7B9949]",
    hoverBorder: "hover:border-[#6A8839] focus-visible:border-[#6A8839]",
    hoverShadow: "hover:shadow-[0_12px_28px_-10px_rgba(92,120,52,0.28)]",
    accentText: "group-hover:text-[#3B5719]",
    arrowColor: "text-[#7B9949] group-hover:text-[#3B5719]",
  },
  metabolism: {
    blobBg: "bg-[#FAE29C]",
    iconColor: "text-[#784E08]",
    pillBg: "bg-[#FBEAC0] text-[#784E08]",
    cardBorder: "border-[#EAD18A]",
    topBar: "border-t-[3px] border-t-[#E2A829]",
    hoverBorder: "hover:border-[#D4971B] focus-visible:border-[#D4971B]",
    hoverShadow: "hover:shadow-[0_12px_28px_-10px_rgba(226,168,41,0.3)]",
    accentText: "group-hover:text-[#784E08]",
    arrowColor: "text-[#C68B17] group-hover:text-[#784E08]",
  },
  cardiovascular: {
    blobBg: "bg-[#F4CFC2]",
    iconColor: "text-[#8B351D]",
    pillBg: "bg-[#F7DFD6] text-[#8B351D]",
    cardBorder: "border-[#E6BEB0]",
    topBar: "border-t-[3px] border-t-[#C96D4B]",
    hoverBorder: "hover:border-[#B85B39] focus-visible:border-[#B85B39]",
    hoverShadow: "hover:shadow-[0_12px_28px_-10px_rgba(201,109,75,0.28)]",
    accentText: "group-hover:text-[#8B351D]",
    arrowColor: "text-[#C96D4B] group-hover:text-[#8B351D]",
  },
  lifestyle: {
    blobBg: "bg-[#CEDCF3]",
    iconColor: "text-[#294880]",
    pillBg: "bg-[#DDE6F5] text-[#294880]",
    cardBorder: "border-[#BACBE8]",
    topBar: "border-t-[3px] border-t-[#4967AC]",
    hoverBorder: "hover:border-[#3A5698] focus-visible:border-[#3A5698]",
    hoverShadow: "hover:shadow-[0_12px_28px_-10px_rgba(73,103,172,0.28)]",
    accentText: "group-hover:text-[#294880]",
    arrowColor: "text-[#4967AC] group-hover:text-[#294880]",
  },
};

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const grainStyle: React.CSSProperties = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23g)' opacity='0.035'/%3E%3C/svg%3E")`,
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
      viewBox="0 0 1440 44"
      preserveAspectRatio="none"
      className={cn("block w-full h-5 sm:h-7 md:h-9", flip && "scale-x-[-1]")}
    >
      <path
        d="M0,20 C240,42 480,4 740,22 C1000,40 1240,8 1440,24 L1440,44 L0,44 Z"
        fill={bottomColor}
      />
    </svg>
  </div>
);

const Calculators = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const selectedCategory = resolveCalculatorCategoryParam(
    searchParams.get("category")
  );

  const handleSelectCategory = (categoryId: CalculatorCategoryId) => {
    if (categoryId === "all") {
      searchParams.delete("category");
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: categoryId }, { replace: true });
    }
  };

  const activeCategoryMeta =
    CALCULATOR_CATEGORIES.find((c) => c.id === selectedCategory) ||
    CALCULATOR_CATEGORIES[0];

  const filteredCalculators = useMemo(() => {
    return CALCULATORS.filter(
      (item) => selectedCategory === "all" || item.categoryId === selectedCategory
    );
  }, [selectedCategory]);

  const countsByCategory = useMemo(() => {
    const counts: Record<CalculatorCategoryId, number> = {
      all: CALCULATORS.length,
      "body-composition": 0,
      metabolism: 0,
      cardiovascular: 0,
      lifestyle: 0,
    };
    CALCULATORS.forEach((c) => {
      counts[c.categoryId] += 1;
    });
    return counts;
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf5e4] text-[#262A27] overflow-x-clip">
      <Navbar variant="landing" />

      <main id="main-content" className="flex-grow">
        {/* Warm Ivory Header Band with Interactive Neo-Nature Blob Cluster */}
        <section
          className="relative overflow-x-clip bg-[#faf5e4] pt-24 sm:pt-28 pb-8 sm:pb-10"
          style={grainStyle}
        >
          <CalculatorsHeaderBlobs />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <header className="mb-7 text-left space-y-2.5 max-w-xl pr-24 sm:pr-36 md:pr-0">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#DCE9C2] text-[#3B5719]">
                10 Science-Backed Tools
              </span>
              <h1
                style={serifFont}
                className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.015em] text-[#262A27]"
              >
                Health &amp; Fitness Calculators
              </h1>
              <p className="text-sm sm:text-base text-[#4F554D] leading-relaxed">
                {activeCategoryMeta.description}
              </p>
            </header>

            {/* Category Filters */}
            <div
              role="tablist"
              aria-label="Calculator categories"
              className="flex flex-wrap gap-2"
            >
              {CALCULATOR_CATEGORIES.map((category) => {
                const isActive = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectCategory(category.id)}
                    className={cn(
                      "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] focus-visible:ring-offset-2 focus-visible:ring-offset-[#faf5e4]",
                      isActive
                        ? "bg-[#4E6B24] text-[#FAF6E9] border-[#4E6B24] shadow-sm"
                        : "bg-[#FCF9F0] text-[#353B34] border-[#C9D6AE] hover:border-[#8BA85A] hover:bg-[#F3F6EA]"
                    )}
                  >
                    <span>{category.label}</span>
                    <span
                      className={cn(
                        "text-[11px] px-1.5 py-0.5 rounded-full tabular-nums font-semibold",
                        isActive
                          ? "bg-[#3A5319] text-[#FAF6E9]"
                          : "bg-[#E6EED4] text-[#3B5719]"
                      )}
                    >
                      {countsByCategory[category.id]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <WaveDivider topColor="#faf5e4" bottomColor="#f5f0df" />

        {/* Calculators Directory Grid on clean light warm ivory */}
        <section
          className="bg-[#f5f0df] py-10 sm:py-12"
          style={grainStyle}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {filteredCalculators.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCalculators.map((calc, idx) => {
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
                        "group relative flex flex-col justify-between gap-3 border bg-[#FCF9F0] p-5 text-left shadow-[0_6px_20px_-10px_rgba(38,42,39,0.14)] no-underline min-h-[176px]",
                        "motion-safe:transition-all motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-1",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f5f0df]",
                        accent.cardBorder,
                        accent.topBar,
                        accent.hoverBorder,
                        accent.hoverShadow
                      )}
                    >
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            aria-hidden="true"
                            style={{ borderRadius: blobRadii }}
                            className={cn(
                              "inline-flex h-14 w-14 items-center justify-center transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105",
                              accent.blobBg
                            )}
                          >
                            <Icon className={cn("h-6 w-6", accent.iconColor)} />
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
                              accent.pillBg
                            )}
                          >
                            {calc.categoryLabel}
                          </span>
                        </div>

                        <div className="pr-6">
                          <h2
                            className={cn(
                              "font-sans text-base font-semibold text-[#262A27] transition-colors",
                              accent.accentText
                            )}
                          >
                            {calc.title}
                          </h2>
                          <p className="text-sm text-[#4F554D] mt-1 leading-relaxed">
                            {calc.description}
                          </p>
                        </div>
                      </div>

                      {/* Quiet hover/focus hint: hidden on touch-only screens so mobile cards stay compact */}
                      <p className="hidden [@media(hover:hover)]:block group-focus-visible:block text-xs font-medium text-[#60665D] pr-8 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300">
                        {calc.hoverHint}
                      </p>

                      <ArrowRight
                        aria-hidden="true"
                        className={cn(
                          "absolute bottom-4 right-4 h-4 w-4 transition-all motion-safe:duration-300 motion-safe:group-hover:translate-x-1",
                          accent.arrowColor
                        )}
                      />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div
                style={{ borderRadius: "24px" }}
                className="border border-[#DFD6BA] bg-[#FCF9F0] p-10 text-center space-y-4"
              >
                <SproutPebbleIllustration className="w-full max-w-[200px] h-auto mx-auto" />
                <div className="space-y-1">
                  <p className="text-base font-semibold text-[#262A27]">
                    Nothing here yet. Try a different category?
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectCategory("all")}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#4E6B24] px-5 text-sm font-medium text-[#FAF6E9] hover:bg-[#3F581B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4E6B24]"
                >
                  Show all calculators
                </button>
              </div>
            )}
          </div>
        </section>

        <WaveDivider topColor="#f5f0df" bottomColor="#faf5e4" flip />
      </main>

      <Footer />
    </div>
  );
};

export default Calculators;
