import React from "react";
import {
  NeoNatureCard,
  NeoNatureNote,
} from "@/components/calculators/NeoNatureResultPrimitives";

const DailyStepsInfoSection: React.FC = () => {
  return (
    <div className="space-y-5 text-left">
      <NeoNatureNote
        title="About Daily Steps Tracking"
        tone="category"
        categoryId="lifestyle"
      >
        Daily step count is a simple but effective measure of physical activity. Steps can be tracked using pedometers, smartphones, fitness trackers, or smartwatches. This metric provides an accessible way to monitor and increase daily movement, which is essential for maintaining good health.
      </NeoNatureNote>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-4">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Step Count Recommendations
          </h3>
          <div className="text-xs sm:text-sm text-[#4F554D] space-y-4 leading-relaxed">
            <div>
              <p className="font-semibold text-[#262A27]">For Adults Under 60:</p>
              <ul className="list-disc list-inside space-y-1 ml-1 mt-1">
                <li><span className="font-semibold text-[#3B5719]">8,000-10,000+ steps/day:</span> Optimal for health benefits</li>
                <li><span className="font-semibold text-[#9A6A09]">5,000-7,999 steps/day:</span> Moderate activity level</li>
                <li><span className="font-semibold text-[#B14E2F]">Below 5,000 steps/day:</span> Sedentary lifestyle</li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-[#262A27]">For Adults 60 and Older:</p>
              <ul className="list-disc list-inside space-y-1 ml-1 mt-1">
                <li><span className="font-semibold text-[#3B5719]">6,000-8,000+ steps/day:</span> Optimal for health benefits</li>
                <li><span className="font-semibold text-[#9A6A09]">3,000-5,999 steps/day:</span> Moderate activity level</li>
                <li><span className="font-semibold text-[#B14E2F]">Below 3,000 steps/day:</span> Low activity level</li>
              </ul>
            </div>
          </div>
        </div>
      </NeoNatureCard>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Health Benefits of Increased Steps
          </h3>
          <ul className="text-xs sm:text-sm text-[#4F554D] list-disc list-inside space-y-1.5 ml-1">
            <li>Reduced risk of heart disease, stroke, and type 2 diabetes</li>
            <li>Improved cardiovascular fitness and endurance</li>
            <li>Better weight management and reduced body fat</li>
            <li>Enhanced mood and reduced symptoms of depression</li>
            <li>Improved sleep quality</li>
            <li>Stronger bones and muscles</li>
            <li>Reduced risk of all-cause mortality</li>
          </ul>
        </div>
      </NeoNatureCard>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Tips to Increase Daily Steps
          </h3>
          <ul className="text-xs sm:text-sm text-[#4F554D] list-disc list-inside space-y-1.5 ml-1">
            <li>Take the stairs instead of elevators or escalators</li>
            <li>Park farther away from entrances</li>
            <li>Walk during lunch breaks</li>
            <li>Schedule walking meetings</li>
            <li>Set hourly reminders to walk for a few minutes</li>
            <li>Walk or pace while talking on the phone</li>
            <li>Get off public transit one stop early and walk the rest</li>
            <li>Take the long route when walking to destinations</li>
          </ul>
        </div>
      </NeoNatureCard>

      <NeoNatureNote title="Limitations" tone="category" categoryId="lifestyle">
        While step counting is valuable, it doesn't account for exercise intensity, strength training, swimming, cycling, or other non-stepping activities. It's best used as one component of a comprehensive physical activity assessment.
      </NeoNatureNote>
    </div>
  );
};

export default DailyStepsInfoSection;
