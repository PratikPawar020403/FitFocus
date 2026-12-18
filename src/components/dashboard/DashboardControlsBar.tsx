import React, { useEffect, useRef } from "react";
import {
  Activity,
  BarChart3,
  Eye,
  LayoutGrid,
  Table2,
  UserRound,
} from "lucide-react";
import {
  DashboardFilterCategory,
  DashboardViewMode,
} from "@/utils/calculators/dashboardViews";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface DashboardControlsBarProps {
  viewMode: DashboardViewMode;
  onChangeViewMode: (mode: DashboardViewMode) => void;
  categoryFilter: DashboardFilterCategory;
  onChangeCategoryFilter: (cat: DashboardFilterCategory) => void;
  peekOnly: boolean;
  onTogglePeekOnly: () => void;
  peekCount: number;
  isFiltered: boolean;
  filteredCount: number;
  totalCount: number;
}

const VIEW_TABS: Array<{
  id: DashboardViewMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "cards", label: "Cards", icon: LayoutGrid },
  { id: "charts", label: "Charts", icon: BarChart3 },
  { id: "table", label: "Table", icon: Table2 },
  { id: "body-map", label: "Body Map", icon: UserRound },
];

const CATEGORY_CHIPS: Array<{
  id: DashboardFilterCategory;
  label: string;
}> = [
  { id: "all", label: "All areas" },
  { id: "body-composition", label: "Body" },
  { id: "cardiovascular", label: "Heart" },
  { id: "metabolism", label: "Metabolism" },
  { id: "lifestyle", label: "Lifestyle" },
];

export const DashboardControlsBar: React.FC<DashboardControlsBarProps> = ({
  viewMode,
  onChangeViewMode,
  categoryFilter,
  onChangeCategoryFilter,
  peekOnly,
  onTogglePeekOnly,
  peekCount,
  isFiltered,
  filteredCount,
  totalCount,
}) => {
  const activeTabRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      behavior: "auto",
      block: "nearest",
      inline: "center",
    });
  }, [viewMode]);

  return (
    <div className="rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] px-3.5 py-3 sm:px-5 sm:py-3.5 shadow-[0_4px_16px_rgba(45,42,30,0.04)] space-y-3 text-left">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* View Switcher */}
        <div
          role="tablist"
          aria-label="Dashboard view"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 rounded-2xl sm:rounded-full bg-[#EFEAD8] p-1 max-w-full"
        >
          {VIEW_TABS.map((tab) => {
            const Icon = tab.icon;
            const selected = viewMode === tab.id;
            return (
              <button
                key={tab.id}
                ref={selected ? activeTabRef : undefined}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onChangeViewMode(tab.id)}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                  selected
                    ? "bg-[#4E6B24] text-white shadow-sm"
                    : "text-[#4F554D] hover:text-[#262A27]"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div
          role="group"
          aria-label="Filter metrics"
          className="flex flex-wrap items-center gap-1.5 max-w-full"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5E645A] mr-1 shrink-0">
            <Activity className="h-3 w-3" aria-hidden="true" />
            <span>Filter:</span>
          </span>

          {CATEGORY_CHIPS.map((chip) => {
            const active = categoryFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeCategoryFilter(chip.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                  active
                    ? "bg-[#25472F] border-[#25472F] text-[#FAF5E4]"
                    : "bg-[#FAF5E4] border-[#D8D1BE] text-[#4F554D] hover:border-[#8BA85A] hover:text-[#262A27]"
                )}
              >
                {chip.label}
              </button>
            );
          })}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-pressed={peekOnly}
                title="Includes clinician-chat items"
                onClick={onTogglePeekOnly}
                className={cn(
                  "shrink-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A6A09]",
                  peekOnly
                    ? "bg-[#FBEAC0] border-[#C48B14] text-[#664405]"
                    : "bg-[#FAF5E4] border-[#D8D1BE] text-[#4F554D] hover:border-[#C48B14] hover:text-[#664405]"
                )}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Worth a peek ({peekCount})</span>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Includes clinician-chat items</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {isFiltered && (
        <p
          aria-live="polite"
          className="text-xs font-medium text-[#4F554D]"
        >
          Showing {filteredCount} of {totalCount} metrics
        </p>
      )}
    </div>
  );
};

export default DashboardControlsBar;
