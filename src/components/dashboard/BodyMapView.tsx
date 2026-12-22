import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { DashboardMetricItem } from "@/utils/calculators/dashboardViews";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import {
  formatHeightValue,
  formatLength,
  UnitSystem,
} from "@/utils/calculators/units";
import { cn } from "@/lib/utils";

interface BodyMapViewProps {
  heightCm?: number;
  waistWhoCm?: number;
  hipCm?: number;
  items: DashboardMetricItem[];
  unitSystem?: UnitSystem;
}

type MarkerKey = "height" | "waist" | "hip";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const MARKER_EXPLANATIONS: Record<MarkerKey, string> = {
  height:
    "Full standing height — paired with weight for BMI and with waist for WHtR and body shape.",
  waist:
    "Measured midway between your lowest rib and hip bone (WHO spot) — feeds WHR, WHtR, ABSI, and BRI.",
  hip:
    "Measured around the widest part of your hips — paired with waist for Waist-to-Hip Ratio and Navy body fat.",
};

export const BodyMapView: React.FC<BodyMapViewProps> = ({
  heightCm,
  waistWhoCm,
  hipCm,
  items,
  unitSystem = "metric",
}) => {
  const [selectedMarker, setSelectedMarker] = useState<MarkerKey | null>("waist");

  const hasRequired =
    typeof heightCm === "number" &&
    heightCm > 0 &&
    typeof waistWhoCm === "number" &&
    waistWhoCm > 0;

  if (!hasRequired) {
    const missingLabel =
      typeof heightCm !== "number" || heightCm <= 0
        ? "height"
        : "waist (WHO)";
    return (
      <div className="rounded-2xl border border-dashed border-[#D3CCB8] bg-[#FCF9F0] p-8 text-center space-y-3">
        <h2 style={serifFont} className="text-xl font-bold text-[#262A27]">
          Body Map
        </h2>
        <p className="text-sm text-[#4F554D] max-w-md mx-auto">
          Add your {missingLabel} in Waist Ratios to see how your measurements map onto your silhouette.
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

  const hasHip = typeof hipCm === "number" && hipCm > 0;
  const heightText = formatHeightValue(heightCm, unitSystem, 1);
  const waistText = formatLength(waistWhoCm, unitSystem, 1).full;
  const hipText = hasHip ? formatLength(hipCm, unitSystem, 1).full : "Not added";

  const bodyMapItems = items.filter((item) => item.bodyMapMarkers.length > 0);
  const markers: Array<{ key: MarkerKey; label: string; value: string; available: boolean }> = [
    { key: "height", label: "Height", value: heightText, available: true },
    { key: "waist", label: "Waist (WHO)", value: waistText, available: true },
    {
      key: "hip",
      label: "Hip",
      value: hipText,
      available: hasHip,
    },
  ];

  return (
    <section
      aria-label="Interactive Body Map"
      className="rounded-2xl border border-[#DFD6BA] bg-[#FCF9F0] p-5 sm:p-6 shadow-[0_6px_22px_rgba(45,42,30,0.05)] text-left"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Soft Blob Silhouette + Interactive Marker Buttons */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <h2 style={serifFont} className="text-xl font-bold text-[#262A27]">
              Body Shape Map
            </h2>
            <p className="text-xs sm:text-sm text-[#4F554D]">
              Select or hover a marker to highlight the metrics it feeds.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4DEC9] bg-[#FAF5E4]/85 p-4">
            <svg
              viewBox="0 0 360 300"
              className="w-full max-w-[340px] mx-auto h-auto block"
              role="img"
              aria-label={`Body silhouette with Height ${heightText}, Waist ${waistText}${
                hasHip ? `, Hip ${hipText}` : ""
              }`}
            >
              {/* Soft background nature pebble */}
              <path
                d="M95 72 C130 22, 235 20, 265 78 C295 135, 275 235, 215 268 C150 295, 85 255, 78 185 C72 135, 75 100, 95 72 Z"
                fill="#E9F1D8"
                opacity="0.7"
              />

              {/* Height vertical bracket — kept clear of head */}
              <line
                x1="34"
                y1="26"
                x2="34"
                y2="278"
                stroke={selectedMarker === "height" ? "#3F63A8" : "#7D8576"}
                strokeWidth={selectedMarker === "height" ? "3" : "2"}
                strokeDasharray="5 4"
              />
              <line x1="26" y1="26" x2="42" y2="26" stroke={selectedMarker === "height" ? "#3F63A8" : "#7D8576"} strokeWidth="2" />
              <line x1="26" y1="278" x2="42" y2="278" stroke={selectedMarker === "height" ? "#3F63A8" : "#7D8576"} strokeWidth="2" />
              <text
                x="10"
                y="18"
                fontSize="17"
                fontWeight="700"
                fill={selectedMarker === "height" ? "#223564" : "#353B34"}
              >
                Height {heightText}
              </text>

              {/* Friendlier soft blob-like silhouette in app palette */}
              {/* Head */}
              <path
                d="M164 46 C164 31, 196 31, 196 46 C196 62, 164 62, 164 46 Z"
                fill="#8BA85A"
              />
              {/* Soft organic torso + arms + legs */}
              <path
                d="M144 82
                   C144 68, 216 68, 216 82
                   C228 102, 232 132, 224 148
                   C220 156, 212 156, 209 144
                   L205 118
                   C203 136, 205 154, 211 174
                   C215 188, 208 214, 204 268
                   C203 277, 187 277, 186 268
                   L182 200
                   C181 196, 179 196, 178 200
                   L174 268
                   C173 277, 157 277, 156 268
                   C152 214, 145 188, 149 174
                   C155 154, 157 136, 155 118
                   L151 144
                   C148 156, 140 156, 136 148
                   C128 132, 132 102, 144 82 Z"
                fill="#A9C172"
              />

              {/* Waist line */}
              <line
                x1="126"
                y1="142"
                x2="234"
                y2="142"
                stroke={selectedMarker === "waist" ? "#3F63A8" : "#25472F"}
                strokeWidth={selectedMarker === "waist" ? "3.5" : "2"}
                strokeDasharray="6 4"
              />
              <circle
                cx="234"
                cy="142"
                r="4.5"
                fill={selectedMarker === "waist" ? "#3F63A8" : "#25472F"}
              />
              <text
                x="240"
                y="147"
                fontSize="17"
                fontWeight="700"
                fill={selectedMarker === "waist" ? "#223564" : "#25472F"}
              >
                Waist {waistText}
              </text>

              {/* Hip line */}
              {hasHip && (
                <>
                  <line
                    x1="124"
                    y1="176"
                    x2="236"
                    y2="176"
                    stroke={selectedMarker === "hip" ? "#3F63A8" : "#9A6A09"}
                    strokeWidth={selectedMarker === "hip" ? "3.5" : "2"}
                    strokeDasharray="6 4"
                  />
                  <circle
                    cx="236"
                    cy="176"
                    r="4.5"
                    fill={selectedMarker === "hip" ? "#3F63A8" : "#9A6A09"}
                  />
                  <text
                    x="240"
                    y="181"
                    fontSize="17"
                    fontWeight="700"
                    fill={selectedMarker === "hip" ? "#223564" : "#684505"}
                  >
                    Hip {hipText}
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

            <p className="mt-3 text-xs text-[#353B34] text-center leading-relaxed">
              {selectedMarker
                ? MARKER_EXPLANATIONS[selectedMarker]
                : "Select a marker above to see what it measures and which metrics it feeds."}
            </p>
            {!hasHip && (
              <p className="mt-1.5 text-xs text-[#4F554D] text-center">
                Hip not added yet —{" "}
                <Link
                  to="/calculators/waist-ratios"
                  className="font-semibold text-[#223564] underline hover:text-[#1A294E]"
                >
                  add it in Waist Ratios
                </Link>{" "}
                to show the hip marker.
              </p>
            )}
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
