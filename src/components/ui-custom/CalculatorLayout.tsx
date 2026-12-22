import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowLeft, ArrowRight, LucideIcon } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { cn } from "@/lib/utils";
import { CALCULATORS, getRelatedCalculators } from "@/data/calculators";
import {
  ActiveCalculatorCategory,
  CALCULATOR_CATEGORY_THEMES,
  resolveCategoryId,
} from "@/components/calculators/calculatorTheme";
import { CalculatorHeaderBlobs } from "@/components/calculators/CalculatorHeaderBlobs";
import {
  AgeGateNotice,
  LowWeightSupportNote,
  SpecialSituationsNotice,
  SymptomBanner,
} from "@/components/safety/ClinicalSafetyLayer";
import { storage } from "@/utils/storage";
import {
  isLowWeightOrLowFat,
  isUnder18Age,
} from "@/utils/calculators/safetyGuards";

interface CalculatorLayoutProps {
  title: string;
  description: string;
  category: string;
  categoryId?: ActiveCalculatorCategory;
  calculatorId?: string;
  icon: LucideIcon;
  iconClassName?: string;
  children: React.ReactNode;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const CalculatorLayout: React.FC<CalculatorLayoutProps> = ({
  title,
  description,
  category,
  categoryId,
  calculatorId,
  icon: Icon,
  iconClassName,
  children,
}) => {
  const resolvedCategoryId = categoryId ?? resolveCategoryId(category);
  const theme = CALCULATOR_CATEGORY_THEMES[resolvedCategoryId];
  const relatedCalculators = calculatorId ? getRelatedCalculators(calculatorId) : [];
  const profile = storage.getProfile();
  const metrics = storage.getMetrics();
  const [under18, setUnder18] = useState<boolean>(
    Boolean(profile.isUnder18 || isUnder18Age(profile.age))
  );
  const showLowWeightSupport = isLowWeightOrLowFat(metrics, profile);

  const toggleUnder18 = () => {
    const next = !under18;
    setUnder18(next);
    storage.saveProfile({
      isUnder18: next,
      age: !next && isUnder18Age(profile.age) ? undefined : profile.age,
    });
  };
  const resetAgeGate = () => {
    setUnder18(false);
    storage.saveProfile({
      isUnder18: false,
      age: isUnder18Age(profile.age) ? undefined : profile.age,
    });
  };
  const isBlockedUnder18 = under18 || isUnder18Age(profile.age);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF5E4] text-[#262A27] overflow-x-clip">
      <Navbar variant="landing" />

      <main id="main-content" className="flex-grow">
        {/* Header Band with corner blobs */}
        <section className="relative overflow-x-clip pt-24 sm:pt-28 pb-8 sm:pb-10">
          <CalculatorHeaderBlobs categoryId={resolvedCategoryId} />

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-5">
              <NavLink
                to="/calculators"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B5719] hover:text-[#25472F] transition-colors py-1.5 px-1 -ml-1 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Calculators</span>
              </NavLink>
            </div>

            <header className="text-left max-w-2xl pr-20 sm:pr-32 md:pr-0">
              <div className="mb-3">
                <span
                  className={cn(
                    "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold",
                    theme.pillBg,
                    theme.pillText
                  )}
                >
                  {category}
                </span>
              </div>

              <div className="flex items-start sm:items-center gap-3.5">
                <div
                  style={{ borderRadius: "46% 54% 50% 50% / 52% 46% 54% 48%" }}
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center",
                    theme.blobBg,
                    theme.iconColor,
                    iconClassName
                  )}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h1
                    style={serifFont}
                    className="text-2xl sm:text-4xl font-bold tracking-[-0.015em] text-[#262A27]"
                  >
                    {title}
                  </h1>
                  <p className="text-sm sm:text-base text-[#4F554D] mt-1.5 leading-relaxed">
                    {description}
                  </p>
                </div>
              </div>
            </header>
          </div>
        </section>

        {/* Main Calculator Body */}
        <section className="pb-12 sm:pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <SymptomBanner className="flex-1" />
              <button
                type="button"
                onClick={toggleUnder18}
                aria-pressed={under18}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                  under18
                    ? "bg-[#FDF7E4] border-[#DFD2A6] text-[#5A420E]"
                    : "bg-[#FCF9F0] border-[#DCD6C4] text-[#4F554D] hover:bg-[#F3EDE0]"
                )}
              >
                {under18 ? "Showing 18+ notice (hide)" : "Checking for someone under 18?"}
              </button>
            </div>

            {isBlockedUnder18 ? (
              <AgeGateNotice onResetAge={resetAgeGate} />
            ) : (
              <>
                {children}
                {showLowWeightSupport && <LowWeightSupportNote />}
                <SpecialSituationsNotice />
              </>
            )}

            {/* Try Next Row */}
            {relatedCalculators.length > 0 && (
              <div className="pt-2 text-left space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2
                    style={serifFont}
                    className="text-xl sm:text-2xl font-bold text-[#262A27]"
                  >
                    Try next
                  </h2>
                  <Link
                    to="/calculators"
                    className="text-xs sm:text-sm font-semibold text-[#3B5719] hover:underline inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] rounded-md"
                  >
                    <span>All {CALCULATORS.length} tools</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedCalculators.map((rel) => {
                    const relTheme = CALCULATOR_CATEGORY_THEMES[rel.categoryId];
                    const RelIcon = rel.icon;
                    return (
                      <Link
                        key={rel.id}
                        to={rel.to}
                        className={cn(
                          "group relative overflow-hidden flex items-center justify-between gap-4 rounded-2xl border bg-[#FCF9F0] p-4 sm:p-5 shadow-[0_6px_22px_rgba(45,42,30,0.05)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(45,42,30,0.09)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF5E4]",
                          relTheme.border,
                          relTheme.hoverBorder,
                          relTheme.focusRing
                        )}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            style={{ borderRadius: "46% 54% 50% 50% / 52% 46% 54% 48%" }}
                            className={cn(
                              "flex h-12 w-12 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none",
                              relTheme.blobBg,
                              relTheme.iconColor
                            )}
                          >
                            <RelIcon className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <span
                              className={cn(
                                "inline-block text-[11px] font-semibold uppercase tracking-[0.06em]",
                                relTheme.iconColor
                              )}
                            >
                              {rel.categoryLabel}
                            </span>
                            <h3
                              style={serifFont}
                              className="text-base sm:text-lg font-bold text-[#262A27] truncate"
                            >
                              {rel.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-[#5E645A] truncate">
                              {rel.shortDescription}
                            </p>
                          </div>
                        </div>

                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-[#6B7066] transition-transform duration-300 group-hover:translate-x-1 group-hover:text-[#262A27] motion-reduce:transition-none"
                          aria-hidden="true"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Soft wavy divider into Footer */}
      <div className="w-full overflow-hidden leading-none bg-[#FAF5E4]" aria-hidden="true">
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="w-full h-9 sm:h-12 block"
        >
          <path
            d="M0,24 C320,56 620,4 960,28 C1180,44 1340,34 1440,18 L1440,56 L0,56 Z"
            fill="#F5EFD8"
            opacity="0.7"
          />
          <path
            d="M0,34 C280,8 560,52 920,30 C1180,14 1340,40 1440,26 L1440,56 L0,56 Z"
            fill="#FAF5E4"
          />
        </svg>
      </div>

      <Footer />
    </div>
  );
};

export default CalculatorLayout;
