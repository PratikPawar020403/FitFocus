import React from "react";
import {
  NeoNatureCard,
  NeoNatureNote,
} from "@/components/calculators/NeoNatureResultPrimitives";

const WaterIntakeInfoSection: React.FC = () => {
  return (
    <div className="space-y-5 text-left">
      <NeoNatureNote
        title="About Water Intake Calculation"
        tone="category"
        categoryId="lifestyle"
      >
        Daily water intake is essential for maintaining bodily functions, regulating temperature, and supporting overall health. This calculator provides an estimate based on your weight, but individual needs may vary depending on climate, activity level, and health status.
      </NeoNatureNote>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Water Intake Formula
          </h3>
          <div className="text-xs sm:text-sm text-[#4F554D] space-y-2 leading-relaxed">
            <p className="font-medium text-[#262A27]">Common Formulation:</p>
            <p>Approximately half your body weight (in pounds) in ounces of water per day</p>
            <p className="italic">Example: 150 lbs → ~75 ounces/day (≈ 2.2 liters)</p>

            <div className="pt-2">
              <p className="font-medium text-[#262A27]">Conversion Used:</p>
              <ol className="list-decimal list-inside space-y-1 ml-1 mt-1">
                <li>Convert weight from kg to lbs: Weight (lbs) = Weight (kg) × 2.20462</li>
                <li>Calculate ounces: Ounces = Weight (lbs) ÷ 2</li>
                <li>Convert ounces to liters: Liters = Ounces × 0.0295735</li>
              </ol>
            </div>
          </div>
        </div>
      </NeoNatureCard>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-3">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Hydration Guidelines
          </h3>
          <div className="text-xs sm:text-sm text-[#4F554D] space-y-3 leading-relaxed">
            <div>
              <p className="font-medium text-[#262A27]">General Recommendations:</p>
              <ul className="list-disc list-inside space-y-1 ml-1 mt-1">
                <li>Men: approximately 3.7 liters (125 oz) per day</li>
                <li>Women: approximately 2.7 liters (91 oz) per day</li>
                <li>This includes water from all beverages and foods</li>
              </ul>
            </div>

            <div>
              <p className="font-medium text-[#262A27]">Signs of Proper Hydration:</p>
              <ul className="list-disc list-inside space-y-1 ml-1 mt-1">
                <li>Light-colored or clear urine</li>
                <li>Urinating 4-6 times per day</li>
                <li>Feeling energetic and alert</li>
              </ul>
            </div>

            <div>
              <p className="font-medium text-[#262A27]">Factors That Increase Water Needs:</p>
              <ul className="list-disc list-inside space-y-1 ml-1 mt-1">
                <li>Hot climate or environment</li>
                <li>Physical activity and exercise</li>
                <li>Illness with fever, vomiting, or diarrhea</li>
                <li>Pregnancy or breastfeeding</li>
              </ul>
            </div>
          </div>
        </div>
      </NeoNatureCard>

      <NeoNatureNote
        title="Limitations"
        tone="category"
        categoryId="lifestyle"
      >
        Individual water needs can vary significantly. This calculation provides a general guideline, but personal requirements depend on many factors including climate, activity level, diet, and overall health. Consult with a healthcare provider for personalized recommendations.
      </NeoNatureNote>
    </div>
  );
};

export default WaterIntakeInfoSection;
