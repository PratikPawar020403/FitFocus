import React from "react";
import {
  NeoNatureCard,
  NeoNatureNote,
} from "@/components/calculators/NeoNatureResultPrimitives";

const TDEEInfoSection: React.FC = () => {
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
              Using TDEE for Weight Management
            </h3>
            <div className="text-xs sm:text-sm text-[#4F554D] space-y-2 leading-relaxed">
              <p>
                <strong className="text-[#262A27]">To maintain weight:</strong> Consume calories equal to your TDEE
              </p>
              <p>
                <strong className="text-[#262A27]">To lose weight:</strong> Consume fewer calories than your TDEE (typically 250-500 calories less per day for 0.5-1 lb weight loss per week)
              </p>
              <p>
                <strong className="text-[#262A27]">To gain weight:</strong> Consume more calories than your TDEE (typically 250-500 calories more per day for 0.5-1 lb weight gain per week)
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
              <p><strong className="text-[#262A27]">Sedentary (1.2):</strong> Little or no exercise, desk job</p>
              <p><strong className="text-[#262A27]">Light (1.375):</strong> Light exercise 1-3 days per week</p>
              <p><strong className="text-[#262A27]">Moderate (1.55):</strong> Moderate exercise 3-5 days per week</p>
              <p><strong className="text-[#262A27]">Active (1.725):</strong> Hard exercise 6-7 days per week</p>
              <p><strong className="text-[#262A27]">Very Active (1.9):</strong> Very hard exercise, physical job or 2x training</p>
              <p><strong className="text-[#262A27]">Extra Active (2.3):</strong> Professional athlete level</p>
            </div>
          </div>
        </NeoNatureCard>
      </div>
    </div>
  );
};

export default TDEEInfoSection;
