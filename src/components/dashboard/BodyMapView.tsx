import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DashboardMetricItem } from "@/utils/calculators/dashboardViews";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import { cn } from "@/lib/utils";

interface BodyMapViewProps {
  heightCm?: number;
  waistWhoCm?: number;
  hipCm?: number;
  items: DashboardMetricItem[];
}

type MarkerKey = "height" | "waist" | "hip";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

export const BodyMapView: React.FC<BodyMapViewProps> = ({
  heightCm,
  waistWhoCm,
  hipCm,
  items,
}) => {
  const [selectedMarker, setSelectedMarker] = useState<MarkerKey | null>("waist");

  const hasRequired =
    typeof heightCm === "number" &&
    heightCm > 0 &&
    typeof waistWhoCm === "number" &&
    waistWhoCm > 0;

  if (!hasRequired) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FCF9F0] p-8 text-center space-y-3">
        <h2 style={serifFont} className="text-xl font-bold text-[#262A27]">
          Body Map
        </h2>
        <p className="text-sm text-[#4F554D] max-w-md mx-auto">
          Add your height and waist in Waist Ratios to see how your measurements map onto your silhouette.
        </p>
        <Link
          to="/calculators/waist-ratios"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#4E6B24] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3F571C] no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
        >
          <span>Open Waist Ratios</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  const bodyMapItems = items.filter((item) => item.bodyMapMarkers.length > 0);
  const markers: Array<{ key: MarkerKey; label: string; value: string; available: boolean }> = [
    { key: "height", label: "Height", value: `${heightCm.toFixed(1)} cm`, available: true },
    { key: "waist", label: "Waist (WHO)", value: `${waistWhoCm.toFixed(1)} cm`, available: true },
    {
      key: "hip",
      label: "Hip",
      value: typeof hipCm === "number" && hipCm > 0 ? `${hipCm.toFixed(1)} cm` : "Not added",
      available: typeof hipCm === "number" && hipCm > 0,
    },
  ];

  return (
    <section
      aria-label="Interactive Body Map"
      className="rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] p-5 sm:p-6 shadow-[0_6px_22px_rgba(45,42,30,0.05)] text-left"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: SVG Silhouette + Interactive Marker Buttons */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 style={serifFont} className="text-xl font-bold text-[#262A27]">
              Body Shape Map
            </h2>
            <p className="text-xs sm:text-sm text-[#5E645A]">
              Select or hover a marker to highlight the metrics it feeds.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/80 p-4">
            <svg
              viewBox="0 0 360 270"
              className="w-full max-w-[320px] mx-auto h-auto block"
              role="img"
              aria-label={`Body silhouette with Height ${heightCm.toFixed(1)} cm, Waist ${waistWhoCm.toFixed(1)} cm${
                typeof hipCm === "number" && hipCm > 0 ? `, Hip ${hipCm.toFixed(1)} cm` : ""
              }`}
            >
              {/* Height vertical bracket */}
              <line
                x1="44"
                y1="14"
                x2="44"
                y2="254"
                stroke={selectedMarker === "height" ? "#3F63A8" : "#8E9388"}
                strokeWidth={selectedMarker === "height" ? "3" : "1.5"}
                strokeDasharray="4 3"
              />
              <text
                x="52"
                y="28"
                fontSize="12"
                fontWeight="700"
                fill={selectedMarker === "height" ? "#223564" : "#4F554D"}
              >
                Height {heightCm.toFixed(1)} cm
              </text>

              {/* Silhouette */}
              <circle cx="185" cy="36" r="22" fill="#A9C172" />
              <path
                d="M155 64Q185 54 215 64L224 134L210 158L206 254H190L185 168L180 254H164L160 158L146 134Z"
                fill="#A9C172"
              />

              {/* Waist line */}
              <line
                x1="120"
                y1="124"
                x2="250"
                y2="124"
                stroke={selectedMarker === "waist" ? "#3F63A8" : "#1F2B1C"}
                strokeWidth={selectedMarker === "waist" ? "3" : "2"}
                strokeDasharray="6 4"
              />
              <text
                x="258"
                y="128"
                fontSize="12"
                fontWeight="700"
                fill={selectedMarker === "waist" ? "#223564" : "#1F2B1C"}
              >
                Waist {waistWhoCm.toFixed(1)} cm
              </text>

              {/* Hip line */}
              {typeof hipCm === "number" && hipCm > 0 && (
                <>
                  <line
                    x1="120"
                    y1="154"
                    x2="250"
                    y2="154"
                    stroke={selectedMarker === "hip" ? "#3F63A8" : "#1F2B1C"}
                    strokeWidth={selectedMarker === "hip" ? "3" : "2"}
                    strokeDasharray="6 4"
                  />
                  <text
                    x="258"
                    y="158"
                    fontSize="12"
                    fontWeight="700"
                    fill={selectedMarker === "hip" ? "#223564" : "#1F2B1C"}
                  >
                    Hip {hipCm.toFixed(1)} cm
                  </text>
                </>
              )}
            </svg>

            {/* Keyboard-accessible marker controls */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              {markers
                .filter((m) => m.available)
                .map((m) => {
                  const active = selectedMarker === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      aria-pressed={active}
                      onMouseEnter={() => setSelectedMarker(m.key)}
                      onFocus={() => setSelectedMarker(m.key)}
                      onClick={() =>
                        setSelectedMarker((prev) => (prev === m.key ? null : m.key))
                      }
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]",
                        active
                          ? "bg-[#3F63A8] border-[#3F63A8] text-white"
                          : "bg-[#FFFCF0] border-[#D8D1BE] text-[#262A27] hover:border-[#3F63A8]"
                      )}
                    >
                      {m.label}: {m.value}
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right: Linked Body Composition Cards */}
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#5E645A]">
            {selectedMarker
              ? `Metrics linked to ${selectedMarker}`
              : "Body shape metrics"}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bodyMapItems.map((item) => {
              const highlighted =
                selectedMarker !== null &&
                item.bodyMapMarkers.includes(selectedMarker);
              const meta = CLINICAL_STATUS_META[item.status];
              return (
                <Link
                  key={item.metricId}
                  to={`/calculators/${item.calculatorSlug}`}
                  className={cn(
                    "rounded-xl border p-3.5 transition-all no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4967AC]",
                    highlighted
                      ? "border-[#3F63A8] bg-[#E2EAF7]/45 ring-2 ring-[#3F63A8]/35"
                      : "border-[#E4DEC9] bg-[#FAF5E4]/85 hover:bg-[#FAF5E4]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-[#262A27]">
                      {item.title}
                    </span>
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                        meta.pillClass
                      )}
                    >
                      {item.statusLabel}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span style={serifFont} className="text-2xl font-bold text-[#25472F] tabular-nums">
                      {item.displayValue}
                    </span>
                    {item.unit && (
                      <span className="text-xs text-[#353B34]">{item.unit}</span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-[#353B34]">{item.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BodyMapView;
