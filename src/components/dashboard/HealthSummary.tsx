import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { UserMetrics } from "@/utils/storage";
import { hasValidMetrics } from "@/utils/metricHelpers";
import SummaryContent from "./summary/SummaryContent";

interface HealthSummaryProps {
  metrics: UserMetrics;
  profile: { gender?: "male" | "female"; age?: number };
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const HealthSummary = ({ metrics, profile }: HealthSummaryProps) => {
  const hasMetrics = hasValidMetrics(metrics);

  return (
    <Card className="relative overflow-hidden col-span-1 lg:col-span-2 rounded-2xl border border-[#E4DEC9] bg-[#FCF9F0] shadow-[0_6px_22px_rgba(45,42,30,0.05)] text-left">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "radial-gradient(#2d2a1e 0.65px, transparent 0.65px)",
          backgroundSize: "10px 10px",
        }}
      />
      <CardHeader className="relative pb-3">
        <CardTitle
          style={serifFont}
          className="text-lg sm:text-xl font-bold text-[#262A27]"
        >
          Health Summary
        </CardTitle>
        <CardDescription className="text-[#5E645A]">
          Notes based on your recorded measurements
        </CardDescription>
      </CardHeader>
      <CardContent className="relative">
        <SummaryContent
          hasMetrics={hasMetrics}
          metrics={metrics}
          profile={profile}
        />
      </CardContent>
    </Card>
  );
};

export default HealthSummary;
