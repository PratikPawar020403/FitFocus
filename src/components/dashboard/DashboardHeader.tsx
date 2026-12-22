import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calculator } from "lucide-react";
import { UserMetrics, UserProfile } from "@/utils/storage";
import { CALCULATORS, type CalculatorCategoryId } from "@/data/calculators";
import { CLINICAL_STATUS_META } from "@/utils/calculators/clinicalConfig";
import {
  getBMIStatus,
  getRHRStatus,
  getStepsStatus,
  getSleepEfficiencyStatus,
} from "@/utils/calculators";
import { getHeroPipLine } from "@/utils/calculators/pipCopy";
import { formatWater, UnitSystem } from "@/utils/calculators/units";
import {
  isPlainNumericDisplay,
  useCountUpNumber,
} from "@/hooks/useCountUp";
import { cn } from "@/lib/utils";

interface DashboardHeaderProps {
  metrics?: UserMetrics;
  profile?: UserProfile;
  hasMetrics?: boolean;
  isExploring?: boolean;
  unitSystem?: UnitSystem;
  celebrating?: boolean;
}

const PEBBLE_COLORS: Record<
  Exclude<CalculatorCategoryId, "all">,
  { filled: string; empty: string }
> = {
  "body-composition": {
    filled: "bg-[#4E6B24] border-[#3B5719]",
    empty: "bg-[#FFFDF5]/60 border-[#1F2B1C]/25",
  },
  metabolism: {
    filled: "bg-[#9A6A09] border-[#684505]",
    empty: "bg-[#FFFDF5]/60 border-[#1F2B1C]/25",
  },
  cardiovascular: {
    filled: "bg-[#B14E2F] border-[#7A3018]",
    empty: "bg-[#FFFDF5]/60 border-[#1F2B1C]/25",
  },
  lifestyle: {
    filled: "bg-[#3F63A8] border-[#223564]",
    empty: "bg-[#FFFDF5]/60 border-[#1F2B1C]/25",
  },
};

const PEBBLE_RADII = [
  "46% 54% 52% 48% / 50% 44% 56% 50%",
  "54% 46% 44% 56% / 48% 54% 46% 52%",
  "48% 52% 58% 42% / 54% 46% 54% 46%",
  "52% 48% 46% 54% / 44% 56% 44% 56%",
];

export const DashboardPebbles: React.FC<{
  metrics: UserMetrics;
  glow?: boolean;
}> = ({ metrics, glow = false }) => {
  const triedCount = CALCULATORS.filter((c) => c.hasMetric(metrics)).length;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
      <div
        className="flex flex-wrap items-center gap-1.5 max-w-[210px] sm:max-w-none"
        aria-hidden="true"
      >
        {CALCULATORS.map((calc, idx) => {
          const filled = calc.hasMetric(metrics);
          const palette = PEBBLE_COLORS[calc.categoryId];
          return (
            <span
              key={calc.id}
              title={calc.title}
              style={{ borderRadius: PEBBLE_RADII[idx % PEBBLE_RADII.length] }}
              className={cn(
                "inline-block h-3.5 w-4 border transition-all duration-700 motion-reduce:transition-none",
                filled ? palette.filled : palette.empty,
                glow && filled && "ring-2 ring-[#F2B83E]/70 shadow-[0_0_8px_rgba(242,184,62,0.55)]"
              )}
            />
          );
        })}
      </div>
      <span className="text-xs font-semibold text-[#1F2B1C] tabular-nums">
        {triedCount} of {CALCULATORS.length} tools tried
      </span>
    </div>
  );
};

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const clamp01 = (v: number) => Math.max(0.15, Math.min(0.95, v));

type RadarAxis = {
  label: string;
  norm: number;
  display: string;
};

function buildRecordedAxes(metrics: UserMetrics): RadarAxis[] {
  const axes: RadarAxis[] = [];
  if (typeof metrics.bmi === "number") {
    axes.push({
      label: "BMI",
      norm: clamp01((metrics.bmi - 14) / (36 - 14)),
      display: `${metrics.bmi.toFixed(1)}`,
    });
  }
  if (typeof metrics.bodyFatPercentage === "number") {
    axes.push({
      label: "Body fat",
      norm: clamp01((metrics.bodyFatPercentage - 5) / 40),
      display: `${metrics.bodyFatPercentage.toFixed(1)}%`,
    });
  }
  if (typeof metrics.rfm === "number") {
    axes.push({
      label: "RFM",
      norm: clamp01((metrics.rfm - 5) / 40),
      display: `${metrics.rfm.toFixed(1)}%`,
    });
  }
  if (typeof metrics.whr === "number") {
    axes.push({
      label: "WHR",
      norm: clamp01((metrics.whr - 0.65) / 0.45),
      display: `${metrics.whr.toFixed(2)}`,
    });
  }
  if (typeof metrics.whtr === "number") {
    axes.push({
      label: "WHtR",
      norm: clamp01((metrics.whtr - 0.35) / 0.35),
      display: `${metrics.whtr.toFixed(2)}`,
    });
  }
  if (typeof metrics.restingHeartRate === "number") {
    axes.push({
      label: "Heart",
      norm: clamp01((metrics.restingHeartRate - 45) / 65),
      display: `${Math.round(metrics.restingHeartRate)} bpm`,
    });
  }
  if (typeof metrics.dailySteps === "number") {
    axes.push({
      label: "Steps",
      norm: clamp01(metrics.dailySteps / 12000),
      display: `${metrics.dailySteps.toLocaleString()}`,
    });
  }
  if (typeof metrics.sleepEfficiency === "number") {
    axes.push({
      label: "Sleep",
      norm: clamp01(metrics.sleepEfficiency / 100),
      display: `${metrics.sleepEfficiency.toFixed(1)}%`,
    });
  }
  return axes;
}

const ShapeOfYouBlock: React.FC<{
  metrics: UserMetrics;
}> = ({ metrics }) => {
  const axes = buildRecordedAxes(metrics);
  const hasPolygon = axes.length >= 3;

  const cx = 200;
  const cy = 155;
  const maxR = 112;

  const polygonPoints = (scale: number) =>
    axes
      .map((_, i) => {
        const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        const x = cx + Math.cos(angle) * maxR * scale;
        const y = cy + Math.sin(angle) * maxR * scale;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  const dataPoints = axes
    .map((axis, i) => {
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const x = cx + Math.cos(angle) * maxR * axis.norm;
      const y = cy + Math.sin(angle) * maxR * axis.norm;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="bg-[#3F63A8] text-white rounded-[32px_32px_84px_32px] sm:rounded-[36px_36px_110px_36px] p-6 sm:p-7 min-w-0 flex flex-col justify-between gap-4 h-full">
      <div className="flex items-baseline justify-between gap-3">
        <h2
          style={serifFont}
          className="text-2xl sm:text-[1.75rem] font-bold leading-tight text-white"
        >
          The shape of you
        </h2>
        <span className="text-xs font-medium text-[#E3EAF7]">
          {axes.length > 0 ? `${axes.length} recorded` : "Live snapshot"}
        </span>
      </div>

      {hasPolygon ? (
      <svg
          viewBox="0 0 400 320"
          className="w-full max-w-[360px] mx-auto h-auto"
          role="img"
          aria-label={`Shape overview across ${axes.length} recorded metrics (dark inner band shows the usual range): ${axes
            .map((a) => `${a.label} ${a.display}`)
            .join(", ")}`}
        >
          <polygon points={polygonPoints(1)} fill="#35548F" />
          <polygon points={polygonPoints(0.65)} fill="#5578BC" />
          <polygon
            points={dataPoints}
            fill="#F0B232"
            fillOpacity="0.78"
            stroke="#FFFFFF"
            strokeWidth="2.5"
          />
          {axes.map((axis, i) => {
            const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
            const lx = cx + Math.cos(angle) * (maxR + 24);
            const ly = cy + Math.sin(angle) * (maxR + 22) + 4;
            return (
              <text
                key={axis.label}
                x={lx.toFixed(1)}
                y={ly.toFixed(1)}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill="#FFFFFF"
              >
                {axis.label}
              </text>
            );
          })}
        </svg>
      ) : (
        <div className="space-y-3 py-2">
          <div className="flex flex-wrap items-center gap-2.5">
            {axes.length > 0 &&
              axes.map((a) => (
                <div
                  key={a.label}
                  className="rounded-2xl bg-[#35548F] border border-white/20 px-4 py-2.5"
                >
                  <div className="text-[11px] uppercase tracking-[0.08em] text-[#DCE6FA]">
                    {a.label}
                  </div>
                  <div style={serifFont} className="text-xl font-bold text-white">
                    {a.display}
                  </div>
                </div>
              ))}
          </div>
          <p className="text-sm text-[#E3EAF7] leading-relaxed">
            Add 2 more tools (like Waist Ratios, Heart Rate, or Sleep) to unlock your shape radar.
          </p>
        </div>
      )}
      {hasPolygon && (
        <p className="text-xs text-[#DCE6FA] flex items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-sm bg-[#5578BC] border border-white/40 shrink-0"
            aria-hidden="true"
          />
          <span>Dark band = usual range</span>
        </p>
      )}
    </div>
  );
};

interface FeaturedHeroTile {
  key: string;
  bgClass: string;
  textClass: string;
  radiusClass: string;
  bigValue: string;
  label: string;
  statusText?: string;
  moonPct?: number;
}

function buildFeaturedTiles(
  metrics: UserMetrics,
  profile: UserProfile = {},
  unitSystem: UnitSystem = "metric"
): FeaturedHeroTile[] {
  const tiles: FeaturedHeroTile[] = [];
  const bg = profile.ethnicityBackground ?? "general";

  if (typeof metrics.sleepEfficiency === "number") {
    const status = getSleepEfficiencyStatus(metrics.sleepEfficiency);
    tiles.push({
      key: "sleep",
      bgClass: "bg-[#2F4A2C]",
      textClass: "text-white",
      radiusClass: "rounded-[30px_30px_30px_68px]",
      bigValue: `${metrics.sleepEfficiency.toFixed(1)}%`,
      label: "Sleep efficiency",
      statusText: CLINICAL_STATUS_META[status].label,
      moonPct: metrics.sleepEfficiency,
    });
  }

  if (typeof metrics.tdee === "number") {
    const total = Math.round(metrics.tdee);
    const resting = typeof metrics.bmr === "number" ? Math.round(metrics.bmr) : null;
    const moving = resting !== null ? Math.max(0, total - resting) : null;
    tiles.push({
      key: "tdee",
      bgClass: "bg-[#88A84E]",
      textClass: "text-[#162014]",
      radiusClass: "rounded-[30px_68px_30px_30px]",
      bigValue: total.toLocaleString(),
      label:
        resting !== null && moving !== null
          ? `kcal a day: ${resting.toLocaleString()} resting + ${moving.toLocaleString()} moving`
          : "kcal estimated daily energy",
    });
  }

  if (typeof metrics.restingHeartRate === "number") {
    const status = getRHRStatus(metrics.restingHeartRate);
    tiles.push({
      key: "rhr",
      bgClass: "bg-[#E7DFBF]",
      textClass: "text-[#1F2B1C]",
      radiusClass: "rounded-[68px_30px_30px_30px]",
      bigValue: `${Math.round(metrics.restingHeartRate)}`,
      label: "resting beats per minute",
      statusText: CLINICAL_STATUS_META[status].label,
    });
  }

  // Fallback so the hero still looks complete with just 1 metric (e.g., BMI only)
  if (tiles.length === 0) {
    if (typeof metrics.bmi === "number") {
      const status = getBMIStatus(metrics.bmi, bg);
      tiles.push({
        key: "bmi",
        bgClass: "bg-[#2F4A2C]",
        textClass: "text-white",
        radiusClass: "rounded-[30px_30px_30px_68px]",
        bigValue: metrics.bmi.toFixed(1),
        label: "kg/m² Body Mass Index",
        statusText: CLINICAL_STATUS_META[status].label,
      });
    } else if (typeof metrics.dailySteps === "number") {
      const status =
        typeof profile.age === "number"
          ? getStepsStatus(metrics.dailySteps, profile.age)
          : "neutral";
      tiles.push({
        key: "steps",
        bgClass: "bg-[#88A84E]",
        textClass: "text-[#162014]",
        radiusClass: "rounded-[30px_68px_30px_30px]",
        bigValue: metrics.dailySteps.toLocaleString(),
        label: "recorded daily steps",
        statusText: CLINICAL_STATUS_META[status].label,
      });
    } else if (typeof metrics.waterIntake === "number") {
      tiles.push({
        key: "water",
        bgClass: "bg-[#E7DFBF]",
        textClass: "text-[#1F2B1C]",
        radiusClass: "rounded-[68px_30px_30px_30px]",
        bigValue: formatWater(metrics.waterIntake, unitSystem).full,
        label: "daily hydration guide",
      });
    } else if (typeof metrics.bmr === "number") {
      tiles.push({
        key: "bmr",
        bgClass: "bg-[#88A84E]",
        textClass: "text-[#162014]",
        radiusClass: "rounded-[30px_68px_30px_30px]",
        bigValue: Math.round(metrics.bmr).toLocaleString(),
        label: "kcal basal metabolic rate",
      });
    } else if (typeof metrics.whtr === "number") {
      tiles.push({
        key: "whtr",
        bgClass: "bg-[#2F4A2C]",
        textClass: "text-white",
        radiusClass: "rounded-[30px_30px_30px_68px]",
        bigValue: metrics.whtr.toFixed(2),
        label: "waist-to-height ratio",
      });
    } else if (metrics.bloodPressure) {
      tiles.push({
        key: "bp",
        bgClass: "bg-[#E7DFBF]",
        textClass: "text-[#1F2B1C]",
        radiusClass: "rounded-[68px_30px_30px_30px]",
        bigValue: `${metrics.bloodPressure.systolic}/${metrics.bloodPressure.diastolic}`,
        label: `mmHg · ${metrics.bloodPressure.category}`,
      });
    } else if (typeof metrics.bodyFatPercentage === "number") {
      tiles.push({
        key: "bf",
        bgClass: "bg-[#2F4A2C]",
        textClass: "text-white",
        radiusClass: "rounded-[30px_30px_30px_68px]",
        bigValue: `${metrics.bodyFatPercentage.toFixed(1)}%`,
        label: "U.S. Navy body fat estimate",
      });
    }
  }

  return tiles.slice(0, 3);
}

const HeroCountUpValue: React.FC<{ text: string }> = ({ text }) => {
  const plain = isPlainNumericDisplay(text);
  const hasComma = text.includes(",");
  const decimalMatch = text.match(/\.(\d+)/);
  const decimals = decimalMatch ? decimalMatch[1].length : 0;
  const numericTarget = plain ? Number(text.replace(/,/g, "")) : NaN;
  const { value, isAnimating } = useCountUpNumber(
    Number.isFinite(numericTarget) ? numericTarget : 0,
    { decimals, enabled: plain }
  );
  const display =
    plain && isAnimating
      ? hasComma || numericTarget >= 1000
        ? value.toLocaleString("en-US", {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
          })
        : value.toFixed(decimals)
      : text;

  return (
    <span className="relative inline-grid tabular-nums">
      <span className="invisible col-start-1 row-start-1" aria-hidden="true">
        {text}
      </span>
      <span className="sr-only">{text}</span>
      <span className="col-start-1 row-start-1" aria-hidden="true">
        {display}
      </span>
    </span>
  );
};

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  metrics = {},
  profile = {},
  hasMetrics = false,
  isExploring = false,
  unitSystem = "metric",
  celebrating = false,
}) => {
  if (!hasMetrics) {
    return (
      <header className="relative z-10 text-left flex flex-col sm:flex-row sm:items-end justify-between gap-4 pr-20 sm:pr-32 md:pr-0">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#DCE9C2] text-[#3B5719]">
              Personal analytics
            </span>
          </div>
          <h1
            style={serifFont}
            className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.015em] text-[#262A27]"
          >
            Your Health Dashboard
          </h1>
        </div>
      </header>
    );
  }

  const featuredTiles = buildFeaturedTiles(metrics, profile, unitSystem);
  const heroPip = getHeroPipLine(metrics, profile, isExploring);

  // Pick the most useful uncompleted calculator for the 1-metric hero's "Next tool" card
  const nextTool =
    !metrics.whtr && !metrics.whr
      ? {
          title: "Waist Ratios",
          description:
            "Compare your waist with your height — pairs naturally with BMI for fuller context.",
          to: "/calculators/waist-ratios",
          cta: "Try Waist Ratios",
        }
      : !metrics.restingHeartRate && !metrics.mhr
        ? {
            title: "Heart Rate Zones",
            description:
              "See your resting heart rate and five friendly effort zones.",
            to: "/calculators/heart-rate",
            cta: "Try Heart Rate Zones",
          }
        : {
            title: "Daily Energy (TDEE)",
            description:
              "See how much daily energy goes to rest versus everyday movement.",
            to: "/calculators/tdee",
            cta: "Try TDEE",
          };

  return (
    <header className="relative z-10 text-left space-y-4">
      {/* Row 1: Yellow headline block + Cobalt shape block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-6 bg-[#F0B232] text-[#1F2B1C] rounded-[30px_88px_30px_30px] sm:rounded-[36px_124px_36px_36px] p-6 sm:p-8 flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-2.5">
            <h1
              style={serifFont}
              className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.04] tracking-[-0.02em] text-[#1F2B1C]"
            >
              You,
              <br />
              by the numbers.
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#1F2B1C]/90">
              A curious look, not a verdict.
            </p>
          </div>

          {heroPip && (
            <div className="flex items-start gap-2.5 rounded-2xl bg-[#FFFCF0]/85 border border-[#1F2B1C]/10 px-3.5 py-2.5 text-xs sm:text-sm leading-snug text-[#1F2B1C]">
              <svg
                viewBox="0 0 80 80"
                className="h-8 w-8 shrink-0 mt-0.5 select-none"
                aria-hidden="true"
                focusable="false"
              >
                <path
                  d="M40 4C62 3 77 20 75 42S62 78 39 76 3 62 5 39 18 5 40 4Z"
                  fill="#A9C172"
                />
                <circle cx="29" cy="35" r="4" fill="#1F2B1C" />
                <circle cx="51" cy="35" r="4" fill="#1F2B1C" />
                <path
                  d="M28 50Q40 61 52 50"
                  stroke="#1F2B1C"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
              <p className="min-w-0">
                {heroPip.lead && <strong className="font-bold mr-1">{heroPip.lead}</strong>}
                <span>{heroPip.body}</span>
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <DashboardPebbles metrics={metrics} glow={celebrating} />
            <Link
              to="/calculators"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#1F2B1C]/20 bg-[#FFFCF0] px-4 py-2 text-sm font-semibold text-[#1F2B1C] hover:bg-[#FAF5E4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F2B1C] transition-colors"
            >
              <Calculator className="h-4 w-4 text-[#2F4A2C]" aria-hidden="true" />
              <span>All Calculators</span>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 min-w-0">
          <ShapeOfYouBlock metrics={metrics} />
        </div>
      </div>

      {/* Row 2: Featured metric blocks (with a friendly Next Tool card when only 1 block exists) */}
      {featuredTiles.length > 0 && (
        <div
          className={cn(
            "grid gap-4",
            featuredTiles.length === 1 && "grid-cols-1 md:grid-cols-2",
            featuredTiles.length === 2 && "grid-cols-1 sm:grid-cols-2",
            featuredTiles.length >= 3 && "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          )}
        >
          {featuredTiles.map((tile) => (
            <div
              key={tile.key}
              className={cn(
                "p-6 sm:p-7 min-w-0 flex flex-col justify-between gap-3",
                tile.bgClass,
                tile.textClass,
                tile.radiusClass
              )}
            >
              <div className="space-y-1.5">
                <div
                  style={serifFont}
                  className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.05] tabular-nums"
                >
                  <HeroCountUpValue text={tile.bigValue} />
                </div>
                <p className="text-sm sm:text-base font-medium opacity-95">
                  {tile.label}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3">
                {tile.statusText && (
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-[#FFFCF0] text-[#1F2B1C]">
                    ● {tile.statusText}
                  </span>
                )}
                {typeof tile.moonPct === "number" && (
                  <svg
                    viewBox="0 0 120 120"
                    className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 ml-auto"
                    role="img"
                    aria-label={`Moon illustration representing ${tile.moonPct.toFixed(1)} percent sleep efficiency`}
                  >
                    <circle cx="60" cy="60" r="52" fill="#F0B232" />
                    <path
                      d="M60 8A52 52 0 0 1 60 112A38 52 0 0 0 60 8Z"
                      fill="#41603B"
                    />
                  </svg>
                )}
              </div>
            </div>
          ))}

          {featuredTiles.length === 1 && (
            <div className="p-6 sm:p-7 min-w-0 rounded-[30px_68px_30px_30px] border border-[#D8CEB0] bg-[#E7DFBF] text-[#1F2B1C] flex flex-col justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4F554D]">
                  Next tool
                </span>
                <h2 style={serifFont} className="text-2xl font-bold text-[#1F2B1C]">
                  {nextTool.title}
                </h2>
                <p className="text-sm text-[#353B34] leading-relaxed">
                  {nextTool.description}
                </p>
              </div>
              <div>
                <Link
                  to={nextTool.to}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#2F4A2C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#253B22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F2B1C] transition-colors no-underline"
                >
                  <span>{nextTool.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default DashboardHeader;
