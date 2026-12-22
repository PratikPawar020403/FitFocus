import React, { useState } from "react";
import { UserMetrics } from "@/utils/storage";
import DashboardMetrics from "./DashboardMetrics";
import HealthSummary from "./HealthSummary";
import HealthTips from "./HealthTips";
import PicturesSection from "./charts/PicturesSection";
import DashboardControlsBar from "./DashboardControlsBar";
import CompareMetricsPanel from "./CompareMetricsPanel";
import DashboardTableView from "./DashboardTableView";
import BodyMapView from "./BodyMapView";
import {
  buildDashboardMetricItems,
  DashboardFilterCategory,
  DashboardViewMode,
  filterDashboardMetricItems,
  toggleComparePin,
} from "@/utils/calculators/dashboardViews";
import { formatRecordedNumbersText } from "@/utils/calculators/exportNumbers";
import { downloadNumbersSummaryPng } from "@/utils/calculators/exportImage";
import type { UnitSystem } from "@/utils/calculators/units";
import type { CopyDepth } from "@/utils/calculators/copyDepth";
import { DashboardMetricId } from "@/data/metricExplainers";
import type { EthnicityBackground } from "@/utils/calculators/clinicalConfig";

interface MetricsSectionProps {
  metrics: UserMetrics;
  profile: {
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
  };
  recordedMetrics?: UserMetrics;
  recordedProfile?: MetricsSectionProps["profile"];
  changedKeys?: Set<keyof UserMetrics>;
  hasPlaygroundChanges?: boolean;
  unitSystem?: UnitSystem;
  onChangeUnitSystem?: (next: UnitSystem) => void;
  copyDepth?: CopyDepth;
  onChangeCopyDepth?: (next: CopyDepth) => void;
  onOpenPasteDialog?: () => void;
  onMetricClick: (calculator: string) => void;
}

const MetricsSection = ({
  metrics,
  profile,
  recordedMetrics,
  recordedProfile,
  changedKeys,
  hasPlaygroundChanges = false,
  unitSystem = "metric",
  onChangeUnitSystem = () => {},
  copyDepth = "simple",
  onChangeCopyDepth = () => {},
  onOpenPasteDialog = () => {},
  onMetricClick,
}: MetricsSectionProps) => {
  const [viewMode, setViewMode] = useState<DashboardViewMode>("cards");
  const [categoryFilter, setCategoryFilter] =
    useState<DashboardFilterCategory>("all");
  const [peekOnly, setPeekOnly] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<DashboardMetricId[]>([]);
  const [compareAnnouncement, setCompareAnnouncement] = useState("");

  // HealthSummary and HealthTips ALWAYS use recorded numbers, never playground overrides
  const summaryMetrics = recordedMetrics ?? metrics;
  const summaryProfile = recordedProfile ?? profile;

  const allItems = buildDashboardMetricItems(metrics, profile, unitSystem);
  const recordedItems = buildDashboardMetricItems(
    summaryMetrics,
    summaryProfile,
    unitSystem
  );
  const peekCount = allItems.filter(
    (i) => i.status === "warning" || i.status === "risk"
  ).length;
  const isFiltered = categoryFilter !== "all" || peekOnly;
  const filteredItems = filterDashboardMetricItems(
    allItems,
    categoryFilter,
    peekOnly
  );
  const allowedMetricIds = isFiltered
    ? new Set(filteredItems.map((i) => i.metricId))
    : undefined;

  const pinnedItems = pinnedIds
    .map((id) => allItems.find((i) => i.metricId === id))
    .filter((i): i is NonNullable<typeof i> => Boolean(i));

  const handleTogglePin = (metricId: DashboardMetricId) => {
    const res = toggleComparePin(pinnedIds, metricId);
    setPinnedIds(res.nextPins);
    const targetTitle =
      allItems.find((i) => i.metricId === metricId)?.title ?? metricId;
    if (res.replacedId) {
      const oldTitle =
        allItems.find((i) => i.metricId === res.replacedId)?.title ??
        res.replacedId;
      setCompareAnnouncement(
        `Replaced ${oldTitle} with ${targetTitle}`
      );
    } else if (res.nextPins.includes(metricId)) {
      setCompareAnnouncement(`Pinned ${targetTitle} for comparison.`);
    } else {
      setCompareAnnouncement(`Unpinned ${targetTitle}.`);
    }
  };

  const clearFilters = () => {
    setCategoryFilter("all");
    setPeekOnly(false);
  };

  const handleCopyRecordedNumbers = async (): Promise<boolean> => {
    const text = formatRecordedNumbersText(
      summaryMetrics,
      summaryProfile,
      unitSystem
    );
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to textarea fallback
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  };

  const handleDownloadRecordedImage = async (): Promise<void> => {
    await downloadNumbersSummaryPng(recordedItems, unitSystem);
  };

  return (
    <div className="space-y-8">
      <DashboardControlsBar
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        categoryFilter={categoryFilter}
        onChangeCategoryFilter={setCategoryFilter}
        peekOnly={peekOnly}
        onTogglePeekOnly={() => setPeekOnly((v) => !v)}
        peekCount={peekCount}
        isFiltered={isFiltered}
        filteredCount={filteredItems.length}
        totalCount={allItems.length}
        unitSystem={unitSystem}
        onChangeUnitSystem={onChangeUnitSystem}
        copyDepth={copyDepth}
        onChangeCopyDepth={onChangeCopyDepth}
        hasPlaygroundChanges={hasPlaygroundChanges}
        onCopyNumbers={handleCopyRecordedNumbers}
        onDownloadImage={handleDownloadRecordedImage}
        onOpenPasteDialog={onOpenPasteDialog}
      />

      <CompareMetricsPanel
        pinnedItems={pinnedItems}
        onUnpin={(id) => handleTogglePin(id)}
        onClearAll={() => {
          setPinnedIds([]);
          setCompareAnnouncement("Cleared comparison.");
        }}
        announcement={compareAnnouncement}
      />

      {viewMode === "cards" && (
        <>
          <DashboardMetrics
            metrics={metrics}
            profile={profile}
            changedKeys={changedKeys}
            pinnedIds={pinnedIds}
            onTogglePin={handleTogglePin}
            allowedMetricIds={allowedMetricIds}
            isFiltered={isFiltered}
            onClearFilter={clearFilters}
            unitSystem={unitSystem}
            copyDepth={copyDepth}
            onMetricClick={onMetricClick}
          />
          <PicturesSection
            metrics={metrics}
            profile={profile}
            unitSystem={unitSystem}
            copyDepth={copyDepth}
          />
        </>
      )}

      {viewMode === "charts" && (
        <PicturesSection
          metrics={metrics}
          profile={profile}
          unitSystem={unitSystem}
          copyDepth={copyDepth}
        />
      )}

      {viewMode === "table" && (
        filteredItems.length > 0 ? (
          <DashboardTableView items={filteredItems} />
        ) : (
          <div className="rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FCF9F0] p-8 text-center space-y-3">
            <p className="text-sm font-medium text-[#4F554D]">
              No recorded metrics match this filter right now.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex min-h-[38px] items-center rounded-full bg-[#4E6B24] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#3F571C]"
            >
              Clear filter
            </button>
          </div>
        )
      )}

      {viewMode === "body-map" && (
        <BodyMapView
          heightCm={profile.height}
          waistWhoCm={profile.waistWho}
          hipCm={profile.hip}
          items={allItems}
          unitSystem={unitSystem}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <HealthSummary metrics={summaryMetrics} profile={summaryProfile} />
        <HealthTips metrics={summaryMetrics} profile={summaryProfile} />
      </div>
    </div>
  );
};

export default MetricsSection;
