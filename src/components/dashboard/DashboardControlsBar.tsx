import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  BarChart3,
  Check,
  ClipboardPaste,
  Copy,
  Download,
  Eye,
  Image as ImageIcon,
  LayoutGrid,
  Table2,
  UserRound,
} from "lucide-react";
import {
  DashboardFilterCategory,
  DashboardViewMode,
} from "@/utils/calculators/dashboardViews";
import { UnitSystem } from "@/utils/calculators/units";
import { CopyDepth } from "@/utils/calculators/copyDepth";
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
  unitSystem: UnitSystem;
  onChangeUnitSystem: (next: UnitSystem) => void;
  copyDepth: CopyDepth;
  onChangeCopyDepth: (next: CopyDepth) => void;
  hasPlaygroundChanges?: boolean;
  onCopyNumbers: () => Promise<boolean>;
  onDownloadImage: () => Promise<void>;
  onOpenPasteDialog: () => void;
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
  unitSystem,
  onChangeUnitSystem,
  copyDepth,
  onChangeCopyDepth,
  hasPlaygroundChanges = false,
  onCopyNumbers,
  onDownloadImage,
  onOpenPasteDialog,
}) => {
  const activeTabRef = useRef<HTMLButtonElement | null>(null);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);
  const exportBtnRef = useRef<HTMLButtonElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportStatus, setExportStatus] = useState("");
  const [copiedRecently, setCopiedRecently] = useState(false);

  const showTransientStatus = (msg: string) => {
    setExportStatus(msg);
    if (statusTimerRef.current) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setExportStatus("");
      statusTimerRef.current = null;
    }, 4000);
  };

  useEffect(() => {
    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, []);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({
      behavior: "auto",
      block: "nearest",
      inline: "center",
    });
  }, [viewMode]);

  useEffect(() => {
    if (!exportOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setExportOpen(false);
        exportBtnRef.current?.focus();
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setExportOpen(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [exportOpen]);

  const handleCopy = async () => {
    const ok = await onCopyNumbers();
    if (ok) {
      setCopiedRecently(true);
      showTransientStatus("Copied recorded numbers to clipboard.");
      window.setTimeout(() => setCopiedRecently(false), 2500);
    } else {
      showTransientStatus(
        "Could not copy automatically — try Download as image instead."
      );
    }
    setExportOpen(false);
  };

  const handleDownload = async () => {
    try {
      await onDownloadImage();
      showTransientStatus("Downloaded fitfocus-numbers.png.");
    } catch {
      showTransientStatus("Could not create the summary image right now.");
    }
    setExportOpen(false);
  };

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

        {/* Right Controls: Unit Toggle + Copy Depth + Export */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Explanation depth"
            className="inline-flex items-center rounded-full bg-[#EFEAD8] p-0.5 border border-[#E4DEC9]"
          >
            {(
              [
                { id: "simple", label: "Explain it simply" },
                { id: "detail", label: "Show me the detail" },
              ] as const
            ).map((opt) => {
              const active = copyDepth === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeCopyDepth(opt.id)}
                  className={cn(
                    "rounded-full px-2.5 sm:px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                    active
                      ? "bg-[#25472F] text-[#FAF5E4]"
                      : "text-[#4F554D] hover:text-[#262A27]"
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Unit system"
            className="inline-flex items-center rounded-full bg-[#EFEAD8] p-0.5 border border-[#E4DEC9]"
          >
            {(["metric", "imperial"] as const).map((sys) => {
              const active = unitSystem === sys;
              return (
                <button
                  key={sys}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeUnitSystem(sys)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
                    active
                      ? "bg-[#25472F] text-[#FAF5E4]"
                      : "text-[#4F554D] hover:text-[#262A27]"
                  )}
                >
                  {sys === "metric" ? "Metric" : "Imperial"}
                </button>
              );
            })}
          </div>

          <div ref={exportMenuRef} className="relative">
            <button
              ref={exportBtnRef}
              type="button"
              aria-haspopup="menu"
              aria-expanded={exportOpen}
              onClick={() => setExportOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-3.5 py-1.5 text-xs font-semibold text-[#262A27] hover:border-[#4967AC] hover:bg-[#F3EEDB] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
            >
              {copiedRecently ? (
                <Check className="h-3.5 w-3.5 text-[#3B5719]" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5 text-[#223564]" aria-hidden="true" />
              )}
              <span>Export</span>
            </button>

            {exportOpen && (
              <div
                role="menu"
                aria-label="Export options"
                className="absolute right-0 mt-2 w-64 rounded-2xl border border-[#DFD6BA] bg-[#FFFCF0] p-2 shadow-[0_12px_30px_rgba(31,43,28,0.14)] z-40 space-y-1"
              >
                {hasPlaygroundChanges && (
                  <p className="px-2.5 py-1.5 text-[11px] text-[#684505] bg-[#FCEEC8]/70 rounded-xl">
                    Exports use your recorded numbers, not what-if values.
                  </p>
                )}

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleCopy}
                  className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
                >
                  <Copy className="h-3.5 w-3.5 text-[#223564]" aria-hidden="true" />
                  <span>Copy my numbers</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleDownload}
                  className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
                >
                  <ImageIcon className="h-3.5 w-3.5 text-[#3B5719]" aria-hidden="true" />
                  <span>Download as image</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setExportOpen(false);
                    onOpenPasteDialog();
                  }}
                  className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]"
                >
                  <ClipboardPaste className="h-3.5 w-3.5 text-[#684505]" aria-hidden="true" />
                  <span>Paste numbers</span>
                </button>
              </div>
            )}
          </div>
        </div>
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

      {(isFiltered || exportStatus) && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#4F554D]">
          {isFiltered ? (
            <p aria-live="polite">
              Showing {filteredCount} of {totalCount} metrics
            </p>
          ) : (
            <span />
          )}
          {exportStatus && (
            <p aria-live="polite" className="text-[#25472F] font-semibold">
              {exportStatus}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardControlsBar;
