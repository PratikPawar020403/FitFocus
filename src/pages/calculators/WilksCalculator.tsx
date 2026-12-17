import React from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dumbbell } from "lucide-react";
import WilksInfoSection from "./wilks/WilksInfoSection";
import WilksForm from "./wilks/WilksForm";
import {
  NeoNatureCard,
  NeoNatureNote,
} from "@/components/calculators/NeoNatureResultPrimitives";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WilksCalculator = () => {
  return (
    <CalculatorLayout
      title="IPF GL & Strength Score"
      description="Powerlifting sport score (not a health metric) — compare Squat + Bench + Deadlift totals across body weights."
      category="Sleep & Lifestyle"
      categoryId="lifestyle"
      calculatorId="wilks"
      icon={Dumbbell}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <NeoNatureCard categoryId="lifestyle" className="lg:col-span-8">
          <Tabs defaultValue="calculator" className="w-full">
            <div className="border-b border-[#D5DEEC] px-4 sm:px-6 pt-4 pb-3">
              <TabsList className="grid w-full max-w-sm grid-cols-2 bg-[#EAE3CF] p-1 rounded-full">
                <TabsTrigger
                  value="calculator"
                  className="rounded-full text-[#454A42] data-[state=active]:bg-[#FCF9F0] data-[state=active]:text-[#223564] data-[state=active]:shadow-sm"
                >
                  Calculator
                </TabsTrigger>
                <TabsTrigger
                  value="info"
                  className="rounded-full text-[#454A42] data-[state=active]:bg-[#FCF9F0] data-[state=active]:text-[#223564] data-[state=active]:shadow-sm"
                >
                  Information
                </TabsTrigger>
              </TabsList>
            </div>

            <div className="p-5 sm:p-6">
              <TabsContent value="calculator" className="mt-0">
                <WilksForm />
              </TabsContent>

              <TabsContent value="info" className="mt-0">
                <WilksInfoSection />
              </TabsContent>
            </div>
          </Tabs>
        </NeoNatureCard>

        <div className="lg:col-span-4 space-y-4">
          <NeoNatureCard categoryId="lifestyle">
            <div className="p-5 space-y-4">
              <h2
                style={serifFont}
                className="font-bold text-lg text-[#262A27]"
              >
                Sport Score, Not a Health Metric
              </h2>
              <p className="text-sm text-[#4F554D] leading-relaxed">
                IPF GL Points normalize your Squat + Bench + Deadlift total across body weights (clamped 40–200 kg) for powerlifting comparison. It is purely a sport score, not a medical or health indicator.
              </p>
              <NeoNatureNote
                title="Score Benchmarks"
                tone="category"
                categoryId="lifestyle"
              >
                <span className="block tabular-nums">• 200+: Novice competitive level</span>
                <span className="block tabular-nums">• 300+: Intermediate</span>
                <span className="block tabular-nums">• 400+: Advanced</span>
                <span className="block tabular-nums">• 500+: Elite powerlifter</span>
              </NeoNatureNote>
            </div>
          </NeoNatureCard>
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default WilksCalculator;
