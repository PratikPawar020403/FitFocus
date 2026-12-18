import React, { useEffect, useState } from "react";
import { UserMetrics } from "@/utils/storage";
import DashboardMetrics from "./DashboardMetrics";
import HealthSummary from "./HealthSummary";
import HealthTips from "./HealthTips";
import PicturesSection from "./charts/PicturesSection";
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
  onMetricClick: (calculator: string) => void;
}

const MetricsSection = ({
  metrics,
  profile,
  recordedMetrics,
  recordedProfile,
  changedKeys,
  onMetricClick,
}: MetricsSectionProps) => {
  // HealthSummary and HealthTips ALWAYS use recorded numbers, never playground overrides
  const summaryMetrics = recordedMetrics ?? metrics;
  const summaryProfile = recordedProfile ?? profile;

  return (
    <div className="space-y-10">
      <DashboardMetrics
        metrics={metrics}
        profile={profile}
        changedKeys={changedKeys}
        onMetricClick={onMetricClick}
      />

      <PicturesSection metrics={metrics} profile={profile} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <HealthSummary metrics={summaryMetrics} profile={summaryProfile} />
        <HealthTips metrics={summaryMetrics} profile={summaryProfile} />
      </div>
    </div>
  );
};

export default MetricsSection;
