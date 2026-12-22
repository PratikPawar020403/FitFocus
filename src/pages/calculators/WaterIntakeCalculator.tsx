import React, { useState, useEffect, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Button } from "@/components/ui/button";
import { Droplet } from "lucide-react";
import { INPUT_LIMITS } from "@/utils/calculators/inputLimits";
import { storage } from "@/utils/storage";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { calculateWaterIntake } from "@/utils/calculators/hydration";
import WaterIntakeInfoSection from "./water-intake/WaterIntakeInfoSection";
import WaterIntakeResults from "./water-intake/WaterIntakeResults";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  weight: z
    .number({ invalid_type_error: "Please enter a valid weight" })
    .min(20, "Weight must be at least 20 kg")
    .max(300, "Weight must be at most 300 kg"),
});

type FormValues = z.infer<typeof formSchema>;

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const WaterIntakeCalculator = () => {
  const [waterIntake, setWaterIntake] = useState<number | null>(null);
  const [calculatedWeight, setCalculatedWeight] = useState<number>(70);
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.lifestyle;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      weight: 70,
    },
  });

  const watchedWeight = form.watch("weight");
  const isStale = waterIntake !== null && lastCalculatedKey !== `${watchedWeight}`;

  const onSubmit = (values: FormValues) => {
    try {
      const water = calculateWaterIntake(values.weight);
      setWaterIntake(water);
      setCalculatedWeight(values.weight);
      setLastCalculatedKey(`${values.weight}`);

      storage.saveMetric("waterIntake", water);
      storage.saveProfile({ weight: values.weight });
      setIsSaved(true);

      scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
    } catch (error) {
      toast.error("Failed to calculate water intake. Please check your inputs.");
      console.error(error);
    }
  };

  useEffect(() => {
    const savedProfile = storage.getProfile();
    if (savedProfile.weight) {
      form.setValue("weight", savedProfile.weight);
    }
  }, [form]);

  return (
    <CalculatorLayout
      title="Water Intake Calculator"
      description="Estimate your daily hydration target in liters, cups, and ounces based on your body weight."
      category="Sleep & Lifestyle"
      categoryId="lifestyle"
      calculatorId="water-intake"
      icon={Droplet}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left">
        <div className="lg:col-span-5 space-y-6">
          <NeoNatureCard categoryId="lifestyle">
            <div className="p-5 sm:p-6 space-y-5">
              <div>
                <h2
                  style={serifFont}
                  className="text-lg sm:text-xl font-bold text-[#262A27]"
                >
                  Your Weight
                </h2>
                <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                  Enter your current body weight in kilograms
                </p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="weight"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center gap-3">
                          <FormLabel className="text-sm font-medium text-[#262A27]">
                            Body Weight
                          </FormLabel>
                          <div
                            className={cn(
                              "flex items-center rounded-xl border px-3 h-10 focus-within:ring-2 focus-within:ring-offset-1",
                              theme.inputRing
                            )}
                          >
                            <FormControl>
                              <Input
                                type="number"
                                step="0.5"
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(raw === "" ? NaN : parseFloat(raw));
                                }}
                                className="w-16 h-7 border-0 bg-transparent p-0 text-right text-sm font-semibold tabular-nums text-[#262A27] focus-visible:ring-0 focus-visible:ring-offset-0"
                              />
                            </FormControl>
                            <span className="ml-1.5 text-xs font-medium text-[#5E645A]">
                              kg
                            </span>
                          </div>
                        </div>
                        <Slider
                          aria-label="Weight (kg)"
                          value={[
                            Number.isFinite(field.value)
                              ? Math.max(
                                  INPUT_LIMITS.waterIntake.weight.min,
                                  Math.min(INPUT_LIMITS.waterIntake.weight.max, field.value)
                                )
                              : 70,
                          ]}
                          min={INPUT_LIMITS.waterIntake.weight.min}
                          max={INPUT_LIMITS.waterIntake.weight.max}
                          step={0.5}
                          onValueChange={(value) => field.onChange(value[0])}
                          className="py-2"
                          trackClassName={cn("h-2.5", theme.sliderTrack)}
                          rangeClassName={theme.sliderRange}
                          thumbClassName={cn("h-5 w-5 shadow-sm", theme.sliderThumb)}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    size="lg"
                    className={cn(
                      "w-full min-h-[48px] rounded-full text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCF9F0]",
                      theme.buttonBg,
                      theme.buttonHover,
                      theme.focusRing
                    )}
                  >
                    Calculate Water Intake
                  </Button>
                </form>
              </Form>
            </div>
          </NeoNatureCard>

          <div ref={resultsContainerRef} className="scroll-mt-24 space-y-4">
            <StaleResultBanner visible={isStale} />
            <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
              <WaterIntakeResults
                waterIntake={waterIntake}
                weight={calculatedWeight}
                isSaved={isSaved}
                resultHeadingRef={resultHeadingRef}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <WaterIntakeInfoSection />
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default WaterIntakeCalculator;
