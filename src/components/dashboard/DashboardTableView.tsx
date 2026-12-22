import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DashboardMetricItem } from "@/utils/calculators/dashboardViews";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import { cn } from "@/lib/utils";

interface DashboardTableViewProps {
  items: DashboardMetricItem[];
}

const CATEGORY_NAMES: Record<DashboardMetricItem["category"], string> = {
  "body-composition": "Body Composition",
  cardiovascular: "Cardiovascular",
  metabolism: "Metabolism",
  lifestyle: "Lifestyle",
};

export const DashboardTableView: React.FC<DashboardTableViewProps> = ({
  items,
}) => {
  return (
    <div className="space-y-2 text-left">
      <p className="text-xs text-[#4F554D] sm:hidden">
        Scroll sideways to see all columns →
      </p>
      <div
        role="region"
        tabIndex={0}
        aria-label="Recorded metrics table"
        className="overflow-x-auto rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] shadow-[0_6px_22px_rgba(45,42,30,0.05)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
      >
        <table className="w-full text-left text-xs sm:text-sm min-w-[600px]">
        <thead className="border-b border-[#E4DEC9] bg-[#F3EEDB] text-[#4F554D]">
          <tr>
            <th className="px-4 py-3 font-semibold">Metric</th>
            <th className="px-4 py-3 font-semibold">Area</th>
            <th className="px-4 py-3 font-semibold">Value</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Usual range</th>
            <th className="px-4 py-3 font-semibold text-right">Calculator</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#ECE6D4]">
          {items.map((item) => {
            const meta = CLINICAL_STATUS_META[item.status];
            return (
              <tr key={item.metricId} className="hover:bg-[#FAF5E4]/65">
                <td className="px-4 py-3 font-semibold text-[#262A27]">
                  <div>{item.title}</div>
                  <div className="text-[11px] font-normal text-[#5E645A]">
                    {item.description}
                  </div>
                </td>
                <td className="px-4 py-3 text-[#4F554D]">
                  {CATEGORY_NAMES[item.category]}
                </td>
                <td className="px-4 py-3 font-bold tabular-nums text-[#25472F]">
                  {item.displayValue}
                  {item.unit ? ` ${item.unit}` : ""}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      meta.pillClass
                    )}
                  >
                    {item.statusLabel}
                  </span>
                </td>
                <td className="px-4 py-3 tabular-nums text-[#4F554D]">
                  {item.range
                    ? `${item.range.optimalStart}–${item.range.optimalEnd}${item.unit ? ` ${item.unit}` : ""}`
                    : "Informational / estimate"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    to={`/calculators/${item.calculatorSlug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#223564] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC] rounded px-1"
                  >
                    <span>Open</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
};

export default DashboardTableView;
