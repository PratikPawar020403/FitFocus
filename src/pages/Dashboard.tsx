import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { storage, UserMetrics } from "@/utils/storage";
import { CALCULATORS } from "@/data/calculators";
import {
  CELEBRATION_COPY,
  CopyDepth,
  shouldShowCelebration,
} from "@/utils/calculators/copyDepth";
import { prefersReducedMotion } from "@/hooks/useCountUp";
import DashboardLoading from "@/components/dashboard/DashboardLoading";
import EmptyDashboard from "@/components/dashboard/EmptyDashboard";
import MetricsSection from "@/components/dashboard/MetricsSection";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { DashboardHeaderBlobs } from "@/components/dashboard/DashboardHeaderBlobs";
import WhatIfPlayground from "@/components/dashboard/WhatIfPlayground";
import PasteNumbersDialog from "@/components/dashboard/PasteNumbersDialog";
import {
  computeEffectiveDashboardState,
  getPlaygroundSliderAvailability,
  getWhatMovedList,
  WhatIfOverrides,
} from "@/utils/calculators/whatIfPlayground";
import {
  computeMetricsFromImportedInputs,
  ParsedImportedInputs,
} from "@/utils/calculators/importNumbers";
import { cn } from "@/lib/utils";
import type { UnitSystem } from "@/utils/calculators/units";
import type { EthnicityBackground } from "@/utils/calculators/clinicalConfig";

interface DashboardProfile {
  gender?: "male" | "female";
  age?: number;
  isUnder18?: boolean;
  adultConfirmed?: boolean;
  ethnicityBackground?: EthnicityBackground;
  weight?: number;
  height?: number;
  waist?: number;
  waistNavy?: number;
  waistWho?: number;
  hip?: number;
  neck?: number;
  wrist?: number;
  restingHR?: number;
  activityLevel?:
    | "sedentary"
    | "light"
    | "moderate"
    | "active"
    | "very-active";
  timeInBedMinutes?: number;
  totalSleepMinutes?: number;
}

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

const Dashboard = () => {
  const [metrics, setMetrics] = useState<UserMetrics>({});
  const [profile, setProfile] = useState<DashboardProfile>({});
  const [loading, setLoading] = useState(true);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [whatIfOverrides, setWhatIfOverrides] = useState<WhatIfOverrides>({});
  const [unitSystem, setUnitSystem] = useState<UnitSystem>("metric");
  const [copyDepth, setCopyDepth] = useState<CopyDepth>("simple");
  const [celebrationDismissed, setCelebrationDismissed] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [importUndo, setImportUndo] = useState<{
    metrics: UserMetrics;
    profile: DashboardProfile;
  } | null>(null);
  const loadedBannerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedMetrics = storage.getMetrics();
    const storedProfile = storage.getProfile();

    const hasValidMetrics =
      Object.keys(storedMetrics).length > 0 &&
      Object.keys(storedMetrics).some((key) => key !== "lastUpdated");

    if (hasValidMetrics) {
      setMetrics(storedMetrics);

      const dashboardProfile: DashboardProfile = {};
      if (
        storedProfile.gender &&
        ["male", "female"].includes(storedProfile.gender)
      ) {
        dashboardProfile.gender = storedProfile.gender as "male" | "female";
      }
      if (storedProfile.age) dashboardProfile.age = storedProfile.age;
      if (storedProfile.isUnder18 !== undefined)
        dashboardProfile.isUnder18 = storedProfile.isUnder18;
      if (storedProfile.adultConfirmed !== undefined)
        dashboardProfile.adultConfirmed = storedProfile.adultConfirmed;
      if (storedProfile.ethnicityBackground)
        dashboardProfile.ethnicityBackground = storedProfile.ethnicityBackground;
      if (storedProfile.weight) dashboardProfile.weight = storedProfile.weight;
      if (storedProfile.height) dashboardProfile.height = storedProfile.height;
      if (storedProfile.waist) dashboardProfile.waist = storedProfile.waist;
      if (storedProfile.waistNavy) dashboardProfile.waistNavy = storedProfile.waistNavy;
      if (storedProfile.waistWho) dashboardProfile.waistWho = storedProfile.waistWho;
      if (storedProfile.hip) dashboardProfile.hip = storedProfile.hip;
      if (storedProfile.neck) dashboardProfile.neck = storedProfile.neck;
      if (storedProfile.wrist) dashboardProfile.wrist = storedProfile.wrist;
      if (storedProfile.restingHR)
        dashboardProfile.restingHR = storedProfile.restingHR;
      if (storedProfile.activityLevel)
        dashboardProfile.activityLevel = storedProfile.activityLevel;
      if (storedProfile.timeInBedMinutes !== undefined)
        dashboardProfile.timeInBedMinutes = storedProfile.timeInBedMinutes;
      if (storedProfile.totalSleepMinutes !== undefined)
        dashboardProfile.totalSleepMinutes = storedProfile.totalSleepMinutes;

      setProfile(dashboardProfile);
    }

    setLoading(false);
  }, []);

  const handleMetricClick = (calculator: string) => {
    navigate(`/calculators/${calculator}`);
  };

  const handleConfirmStartOver = () => {
    storage.clearAll();
    setMetrics({});
    setProfile({});
    setWhatIfOverrides({});
    setImportUndo(null);
    setCelebrationDismissed(false);
    setUnitSystem("metric");
    setCopyDepth("simple");
    setConfirmingReset(false);
  };

  const handleApplyImported = (inputs: ParsedImportedInputs) => {
    const prevSnapshot = {
      metrics: { ...metrics },
      profile: { ...profile },
    };
    const { metrics: nextMetrics, profile: nextProfile } =
      computeMetricsFromImportedInputs(inputs);
    storage.setMetricsFromPaste(nextMetrics, nextProfile);
    setProfile(nextProfile as DashboardProfile);
    setMetrics(nextMetrics);
    setWhatIfOverrides({});
    setImportUndo(prevSnapshot);
    window.setTimeout(() => {
      loadedBannerRef.current?.scrollIntoView({
        block: "center",
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      loadedBannerRef.current?.focus({ preventScroll: true });
    }, 50);
  };

  const handleUndoImport = () => {
    if (!importUndo) return;
    storage.clearAll();
    if (Object.keys(importUndo.profile).length > 0) {
      storage.saveProfile(importUndo.profile);
    }
    if (Object.keys(importUndo.metrics).length > 0) {
      storage.saveMetrics(importUndo.metrics);
    }
    setProfile(importUndo.profile);
    setMetrics(importUndo.metrics);
    setWhatIfOverrides({});
    setImportUndo(null);
  };

  const hasMetrics =
    Object.keys(metrics).length > 0 &&
    Object.keys(metrics).some((key) => key !== "lastUpdated");

  const triedCount = CALCULATORS.filter((c) => c.hasMetric(metrics)).length;
  const showCelebration = shouldShowCelebration({
    triedCount,
    totalCount: CALCULATORS.length,
    dismissed: celebrationDismissed,
    lastFilledByPaste: storage.wasLastFilledByPaste(),
  });

  const sliderAvailability = getPlaygroundSliderAvailability(metrics, profile);
  const {
    effectiveMetrics,
    effectiveProfile,
    changedKeys,
    hasAnyChange,
    exploredLowWeightGuard,
  } = computeEffectiveDashboardState(metrics, profile, whatIfOverrides);
  const whatMoved = getWhatMovedList(
    metrics,
    effectiveMetrics,
    changedKeys,
    unitSystem
  );

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#faf5e4] text-[#262A27] overflow-x-clip">
        <Navbar variant="landing" />
        <main id="main-content" className="flex-grow pt-24 pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <DashboardLoading />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf5e4] text-[#262A27] overflow-x-clip">
      <Navbar variant="landing" />

      <main id="main-content" className="flex-grow">
        {/* Warm Ivory Header Band with Static Neo-Nature Corner Blobs */}
        <section
          className="relative overflow-x-clip bg-[#faf5e4] pt-24 sm:pt-28 pb-7 sm:pb-9"
          style={grainStyle}
        >
          {!hasMetrics && <DashboardHeaderBlobs />}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <DashboardHeader
              metrics={effectiveMetrics}
              profile={effectiveProfile}
              hasMetrics={hasMetrics}
              isExploring={hasAnyChange}
              unitSystem={unitSystem}
              celebrating={showCelebration}
            />
          </div>
        </section>

        <WaveDivider topColor="#faf5e4" bottomColor="#f5f0df" />

        {/* Dashboard Body on Clean Light Warm Ivory */}
        <section
          className={cn(
            "bg-[#f5f0df] py-8 sm:py-12",
            hasMetrics && sliderAvailability.hasAnySlider && "pb-24 lg:pb-12"
          )}
          style={grainStyle}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            {hasMetrics ? (
              <>
                {showCelebration && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2A92C]/60 bg-[#FFFCF0] px-4 py-3 shadow-[0_6px_22px_rgba(242,184,62,0.14)] animate-in fade-in duration-700 motion-reduce:animate-none"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <svg
                        viewBox="0 0 80 80"
                        className="h-9 w-9 shrink-0 select-none"
                        aria-hidden="true"
                      >
                        <path
                          d="M40 4C62 3 77 20 75 42S62 78 39 76 3 62 5 39 18 5 40 4Z"
                          fill="#A9C172"
                        />
                        <circle cx="29" cy="35" r="4" fill="#1F2B1C" />
                        <circle cx="51" cy="35" r="4" fill="#1F2B1C" />
                        <path
                          d="M26 49Q40 64 54 49"
                          stroke="#1F2B1C"
                          strokeWidth="3.5"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </svg>
                      <p className="text-sm font-semibold text-[#25472F]">
                        {CELEBRATION_COPY(CALCULATORS.length)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCelebrationDismissed(true)}
                      aria-label="Dismiss celebration banner"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#4F554D] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}

                {importUndo && (
                  <div
                    ref={loadedBannerRef}
                    tabIndex={-1}
                    role="status"
                    aria-live="polite"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#B7CCA0] bg-[#E9F1D8] px-4 py-2.5 text-xs font-semibold text-[#25472F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
                  >
                    <span>Loaded from pasted numbers</span>
                    <button
                      type="button"
                      onClick={handleUndoImport}
                      className="rounded-full border border-[#4E6B24] bg-[#FFFCF0] px-3 py-1 text-xs font-semibold text-[#25472F] hover:bg-[#FAF5E4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
                    >
                      Undo
                    </button>
                  </div>
                )}

                <WhatIfPlayground
                  availability={sliderAvailability}
                  overrides={whatIfOverrides}
                  onChangeOverrides={setWhatIfOverrides}
                  onReset={() => setWhatIfOverrides({})}
                  hasAnyChange={hasAnyChange}
                  exploredLowWeightGuard={exploredLowWeightGuard}
                  effectiveMetrics={effectiveMetrics}
                  whatMoved={whatMoved}
                  unitSystem={unitSystem}
                />

                <MetricsSection
                  metrics={effectiveMetrics}
                  profile={effectiveProfile}
                  recordedMetrics={metrics}
                  recordedProfile={profile}
                  changedKeys={changedKeys}
                  hasPlaygroundChanges={hasAnyChange}
                  unitSystem={unitSystem}
                  onChangeUnitSystem={setUnitSystem}
                  copyDepth={copyDepth}
                  onChangeCopyDepth={setCopyDepth}
                  onOpenPasteDialog={() => setPasteOpen(true)}
                  onMetricClick={handleMetricClick}
                />

                {/* Populated Dashboard Footer Note + Start Over */}
                <div className="pt-4 border-t border-[#E2DAC2] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                  <p className="text-xs sm:text-sm text-[#5E645A]">
                    No health data is saved. Your results stay on this page only and clear when you refresh.
                  </p>

                  {!confirmingReset ? (
                    <button
                      type="button"
                      onClick={() => setConfirmingReset(true)}
                      className="self-start sm:self-auto inline-flex min-h-[44px] sm:min-h-[36px] items-center rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#782E16] hover:bg-[#F7DFD6]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B14E2F]"
                    >
                      Start over
                    </button>
                  ) : (
                    <div
                      role="alertdialog"
                      aria-label="Confirm start over"
                      className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#E8C8BC] bg-[#FCF9F0] px-3.5 py-2.5 shadow-sm"
                    >
                      <span className="text-xs font-medium text-[#262A27]">
                        This clears your results from this page. Continue?
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleConfirmStartOver}
                          className="min-h-[36px] rounded-full bg-[#B14E2F] px-3.5 py-1 text-xs font-semibold text-[#FAF5E4] hover:bg-[#963F24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B14E2F]"
                        >
                          Yes, clear
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmingReset(false)}
                          className="min-h-[36px] rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1 text-xs font-medium text-[#4F554D] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C7834]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <EmptyDashboard
                metrics={metrics}
                onOpenPasteDialog={() => setPasteOpen(true)}
              />
            )}
          </div>
        </section>

        <WaveDivider topColor="#f5f0df" bottomColor="#faf5e4" flip />
      </main>

      <PasteNumbersDialog
        open={pasteOpen}
        onClose={() => setPasteOpen(false)}
        unitSystem={unitSystem}
        hasExistingMetrics={hasMetrics}
        onApply={handleApplyImported}
      />

      <Footer />
    </div>
  );
};

export default Dashboard;
