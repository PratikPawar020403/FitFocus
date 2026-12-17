import React from "react";
import {
  NeoNatureCard,
  NeoNatureNote,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { isLowWeightOrLowFat } from "@/utils/calculators/safetyGuards";
import { storage } from "@/utils/storage";

const TDEEInfoSection: React.FC = () => {
  const lowWeightOrFat = isLowWeightOrLowFat(
    storage.getMetrics(),
    storage.getProfile()
  );

  return (
    <div className="space-y-5 text-left">
      <NeoNatureNote
        title="About TDEE"
        tone="category"
        categoryId="metabolism"
      >
        Total Daily Energy Expenditure (TDEE) is the total number of calories you burn each day. It includes your Basal Metabolic Rate (BMR) plus additional calories burned through physical activity and the thermic effect of food (energy used to digest food).
      </NeoNatureNote>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <NeoNatureCard categoryId="metabolism">
          <div className="p-5 space-y-2.5">
            <h3 className="font-semibold text-sm text-[#262A27]">
              Using TDEE as an Energy Guide
            </h3>
            <div className="text-xs sm:text-sm text-[#4F554D] space-y-2 leading-relaxed">
              <p>
                <strong className="text-[#262A27]">To stay steady:</strong> Eat roughly near your TDEE range
              </p>
              {!lowWeightOrFat && (
                <p>
                  <strong className="text-[#262A27]">Gentle weight change:</strong> Small, sustainable shifts (never below your BMR) work better than sharp restriction
                </p>
              )}
              <p>
                <strong className="text-[#262A27]">To build or nourish:</strong> Eat slightly above your TDEE range alongside resistance training
              </p>
            </div>
          </div>
        </NeoNatureCard>

        <NeoNatureCard categoryId="metabolism">
          <div className="p-5 space-y-2.5">
            <h3 className="font-semibold text-sm text-[#262A27]">
              Activity Level Definitions
            </h3>
            <div className="text-xs sm:text-sm text-[#4F554D] space-y-1.5 leading-relaxed">
              <p><strong className="text-[#262A27]">Sedentary (1.2):</strong> Desk job, mostly sitting</p>
              <p><strong className="text-[#262A27]">Light (1.375):</strong> Desk job + a walk or two (1–3 days/week)</p>
              <p><strong className="text-[#262A27]">Moderate (1.55):</strong> Seated work + 3–5 workouts/week</p>
              <p><strong className="text-[#262A27]">Active (1.725):</strong> On your feet often or 6–7 hard sessions/week</p>
              <p><strong className="text-[#262A27]">Very Active (1.9):</strong> Physical job + daily hard training</p>
            </div>
          </div>
        </NeoNatureCard>
      </div>
    </div>
  );
};

export default TDEEInfoSection;
