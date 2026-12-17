import React, { useEffect, useState } from "react";
import { UserMetrics } from "@/utils/storage";
import DashboardMetrics from "./DashboardMetrics";
import HealthSummary from "./HealthSummary";
import HealthTips from "./HealthTips";
import PicturesSection from "./charts/PicturesSection";
import PipNote from "./PipNote";
import { getHeroPipLine } from "@/utils/calculators/pipCopy";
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
  onMetricClick: (calculator: string) => void;
}

const MetricsSection = ({
  metrics,
  profile,
  onMetricClick,
}: MetricsSectionProps) => {
  const heroPip = getHeroPipLine(metrics, profile);

  return (
    <div className="space-y-10">
      {heroPip && (
        <PipNote lead={heroPip.lead} body={heroPip.body} tone="olive" />
      )}

      <DashboardMetrics
        metrics={metrics}
        profile={profile}
        onMetricClick={onMetricClick}
      />

      <PicturesSection metrics={metrics} profile={profile} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <HealthSummary metrics={metrics} profile={profile} />
        <HealthTips metrics={metrics} profile={profile} />
      </div>
    </div>
  );
};

export default MetricsSection;
