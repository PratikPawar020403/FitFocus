import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { UserMetrics, UserProfile } from "@/utils/storage";
import TipCard from "./tips/TipCard";
import { useTips } from "@/hooks/useTips";

interface HealthTipsProps {
  metrics: UserMetrics;
  profile?: UserProfile;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const HealthTips = ({ metrics, profile }: HealthTipsProps) => {
  const relevantTips = useTips(metrics, profile);

  return (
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
      <CardHeader className="relative pb-3">
        <CardTitle
          style={serifFont}
          className="text-lg sm:text-xl font-bold text-[#262A27]"
        >
          Actionable Tips
        </CardTitle>
        <CardDescription className="text-[#5E645A]">
          Small, practical steps for your current numbers
        </CardDescription>
      </CardHeader>
      <CardContent className="relative space-y-3">
        {relevantTips.length > 0 ? (
          relevantTips.map((tip) => (
            <TipCard
              key={tip.id}
              title={tip.title}
              content={tip.content}
              type={tip.type}
            />
          ))
        ) : (
          <TipCard
            title="Add More Metrics"
            content="Complete additional health calculations to receive tailored tips and guidance."
            type="primary"
          />
        )}
      </CardContent>
    </Card>
  );
};

export default HealthTips;
