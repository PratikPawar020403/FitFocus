import React from "react";
import {
  NeoNatureCard,
  NeoNatureNote,
} from "@/components/calculators/NeoNatureResultPrimitives";

const SleepEfficiencyInfoSection: React.FC = () => {
  return (
    <div className="space-y-5 text-left">
      <NeoNatureNote
        title="About Sleep Efficiency"
        tone="category"
        categoryId="lifestyle"
      >
        Sleep efficiency measures the percentage of time you spend actually sleeping while in bed. It's a valuable metric for assessing sleep quality and can help identify issues like insomnia or other sleep disturbances. A higher sleep efficiency indicates better sleep quality.
      </NeoNatureNote>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-4">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Sleep Efficiency Formula
          </h3>
          <div className="text-xs sm:text-sm text-[#4F554D] space-y-3 leading-relaxed">
            <div className="p-4 rounded-xl border border-[#D5DEEC] bg-[#FAF5E4]/80 font-mono text-center text-[#223564]">
              Sleep Efficiency (%) = (Total Sleep Time ÷ Total Time in Bed) × 100
            </div>

            <div className="space-y-1.5">
              <p className="font-semibold text-[#262A27]">Example Calculation:</p>
              <p>If you spend 8 hours (480 minutes) in bed but sleep for 6.5 hours (390 minutes):</p>
              <p className="tabular-nums">Sleep Efficiency = (390 ÷ 480) × 100 = 81.25%</p>
            </div>
          </div>
        </div>
      </NeoNatureCard>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-3">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Sleep Efficiency Interpretation
          </h3>
          <div className="text-xs sm:text-sm text-[#4F554D] space-y-3">
            <ul className="space-y-2.5">
              <li className="p-3 rounded-xl border border-[#D8E5C0] bg-[#F4F8EC]">
                <span className="font-semibold text-[#2B4612]">≥ 85%:</span> Good sleep efficiency, indicative of high-quality sleep
              </li>
              <li className="p-3 rounded-xl border border-[#ECDAA8] bg-[#FDF6E4]">
                <span className="font-semibold text-[#664405]">75-84%:</span> Fair sleep efficiency, some room for improvement
              </li>
              <li className="p-3 rounded-xl border border-[#E8C8BC] bg-[#FBF0EB]">
                <span className="font-semibold text-[#782E16]">&lt; 75%:</span> Poor sleep efficiency, may indicate sleep problems
              </li>
            </ul>

            <p className="leading-relaxed">
              Sleep specialists often consider sleep efficiency of 85% or higher as indicative of healthy sleep. Lower percentages may suggest underlying sleep issues that could benefit from further evaluation.
            </p>
          </div>
        </div>
      </NeoNatureCard>

      <NeoNatureCard categoryId="lifestyle">
        <div className="p-5 sm:p-6 space-y-2.5">
          <h3 className="font-semibold text-sm text-[#262A27]">
            Tips to Improve Sleep Efficiency
          </h3>
          <ul className="text-xs sm:text-sm text-[#4F554D] list-disc list-inside space-y-1.5 ml-1">
            <li>Maintain a consistent sleep schedule, even on weekends</li>
            <li>Create a relaxing bedtime routine</li>
            <li>Avoid using electronic devices for 1-2 hours before bedtime</li>
            <li>Ensure your bedroom is dark, quiet, and at a comfortable temperature</li>
            <li>Avoid caffeine, large meals, and alcohol close to bedtime</li>
            <li>Only use your bed for sleep and intimacy, not for work or watching TV</li>
            <li>If you can't sleep after 20 minutes, get up and do something relaxing until you feel sleepy</li>
            <li>Exercise regularly, but not too close to bedtime</li>
          </ul>
        </div>
      </NeoNatureCard>

      <NeoNatureNote title="Limitations" tone="category" categoryId="lifestyle">
        Self-reported sleep time may be inaccurate as most people are unaware of brief awakenings during the night. For more precise measurements, sleep studies or wearable sleep trackers can provide more detailed data. Additionally, sleep quality involves more factors than just efficiency, including sleep stages and continuity.
      </NeoNatureNote>
    </div>
  );
};

export default SleepEfficiencyInfoSection;
