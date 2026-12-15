import React, { useEffect, useState } from "react";
import { UserMetrics } from "@/utils/storage";
import DashboardMetrics from "./DashboardMetrics";
import HealthSummary from "./HealthSummary";
import HealthTips from "./HealthTips";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface MetricsSectionProps {
  metrics: UserMetrics;
  profile: {
    gender?: "male" | "female";
    age?: number;
    weight?: number;
    height?: number;
    waist?: number;
    hip?: number;
    neck?: number;
    wrist?: number;
    restingHR?: number;
    activityLevel?:
      | "sedentary"
      | "light"
      | "moderate"
      | "active"
      | "very-active"
      | "extra-active";
  };
  onMetricClick: (calculator: string) => void;
}

const ENERGY_COLORS = ["#7B9949", "#E5A92A", "#4967AC"];

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const MetricsSection = ({
  metrics,
  profile,
  onMetricClick,
}: MetricsSectionProps) => {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqMobile = window.matchMedia("(max-width: 639px)");
    const sync = () => {
      setReducedMotion(mqMotion.matches);
      setIsMobile(mqMobile.matches);
    };
    sync();
    mqMotion.addEventListener("change", sync);
    mqMobile.addEventListener("change", sync);
    return () => {
      mqMotion.removeEventListener("change", sync);
      mqMobile.removeEventListener("change", sync);
    };
  }, []);

  // Real data visualization: only render energy breakdown when actual BMR and TDEE are recorded
  const hasEnergyComparison =
    typeof metrics.bmr === "number" &&
    metrics.bmr > 0 &&
    typeof metrics.tdee === "number" &&
    metrics.tdee > 0;

  const activeBurn = hasEnergyComparison
    ? Math.max(0, Math.round((metrics.tdee || 0) - (metrics.bmr || 0)))
    : 0;

  const energyData = hasEnergyComparison
    ? [
        {
          name: isMobile ? "Resting" : "Resting (BMR)",
          fullName: "Resting (BMR)",
          kcal: Math.round(metrics.bmr || 0),
        },
        {
          name: isMobile ? "Activity" : "Activity Burn",
          fullName: "Activity Burn",
          kcal: activeBurn,
        },
        {
          name: isMobile ? "Total" : "Total (TDEE)",
          fullName: "Total (TDEE)",
          kcal: Math.round(metrics.tdee || 0),
        },
      ]
    : [];

  return (
    <div className="space-y-10">
      <DashboardMetrics
        metrics={metrics}
        profile={profile}
        onMetricClick={onMetricClick}
      />

      {hasEnergyComparison && (
        <Card className="relative overflow-hidden rounded-2xl border border-[#E4DEC9] bg-[#FCF9F0] shadow-[0_6px_22px_rgba(45,42,30,0.05)] text-left">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "radial-gradient(#2d2a1e 0.65px, transparent 0.65px)",
              backgroundSize: "10px 10px",
            }}
          />
          <CardHeader className="relative pb-2">
            <CardTitle
              style={serifFont}
              className="text-lg sm:text-xl font-bold text-[#262A27]"
            >
              Daily Energy Breakdown
            </CardTitle>
            <CardDescription className="text-[#5E645A]">
              Comparing your calculated Basal Metabolic Rate against Total Daily Energy Expenditure
            </CardDescription>
          </CardHeader>
          <CardContent className="relative pt-2">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={energyData}
                  margin={{ top: 12, right: isMobile ? 8 : 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 4"
                    vertical={false}
                    stroke="#E3DCC8"
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#5E645A", fontSize: isMobile ? 11 : 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#5E645A", fontSize: isMobile ? 11 : 12 }}
                    axisLine={false}
                    tickLine={false}
                    unit=" kcal"
                    width={isMobile ? 58 : 72}
                    tickCount={isMobile ? 4 : 5}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(232, 224, 200, 0.35)" }}
                    contentStyle={{
                      backgroundColor: "#FCF9F0",
                      borderColor: "#D8D0B8",
                      borderRadius: "0.75rem",
                      color: "#262A27",
                      fontSize: "12px",
                      boxShadow: "0 8px 20px rgba(45, 42, 30, 0.08)",
                    }}
                    labelFormatter={(_, payload) =>
                      payload?.[0]?.payload?.fullName || ""
                    }
                    formatter={(value: number) => [`${value} kcal/day`, "Energy"]}
                  />
                  <Bar
                    dataKey="kcal"
                    radius={[10, 10, 0, 0]}
                    maxBarSize={58}
                    isAnimationActive={!reducedMotion}
                    animationDuration={650}
                    animationEasing="ease-out"
                  >
                    {energyData.map((entry, idx) => (
                      <Cell
                        key={entry.fullName}
                        fill={ENERGY_COLORS[idx % ENERGY_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <HealthSummary metrics={metrics} profile={profile} />
        <HealthTips metrics={metrics} />
      </div>
    </div>
  );
};

export default MetricsSection;
