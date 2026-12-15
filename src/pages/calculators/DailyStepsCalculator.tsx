import React, { useState, useEffect, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Button } from "@/components/ui/button";
import { Footprints } from "lucide-react";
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
import { getStepsWithStatus } from "@/utils/calculators/activity";
import DailyStepsInfoSection from "./daily-steps/DailyStepsInfoSection";
import DailyStepsResults from "./daily-steps/DailyStepsResults";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  steps: z
    .number({ invalid_type_error: "Please enter a valid step count" })
    .min(0, "Steps cannot be negative")
    .max(100000, "Steps must be at most 100,000"),
  age: z
    .number({ invalid_type_error: "Please enter a valid age" })
    .min(1, "Age must be at least 1")
    .max(120, "Age must be at most 120"),
});

type FormValues = z.infer<typeof formSchema>;

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const DailyStepsCalculator = () => {
  const [stepsResult, setStepsResult] = useState<{
    value: number;
    status: string;
    description: string;
    age: number;
  } | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.lifestyle;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      steps: 5000,
      age: 35,
    },
  });

  const watchedSteps = form.watch("steps");
  const watchedAge = form.watch("age");
  const isStale = stepsResult !== null && lastCalculatedKey !== `${watchedSteps}|${watchedAge}`;

  const onSubmit = (values: FormValues) => {
    try {
      const result = getStepsWithStatus(values.steps, values.age);

      const formattedResult = {
        value: result.value,
        status: result.status || "neutral",
        description: result.description || "",
        age: values.age,
      };

      setStepsResult(formattedResult);
      setLastCalculatedKey(`${values.steps}|${values.age}`);

      storage.saveMetric("dailySteps", values.steps);
      storage.saveProfile({ age: values.age });
      setIsSaved(true);

      scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
    } catch (error) {
      toast.error("Failed to assess steps. Please check your inputs.");
      console.error(error);
    }
  };

  useEffect(() => {
    const savedProfile = storage.getProfile();
    if (savedProfile.age && savedProfile.age > 0) {
      form.setValue("age", savedProfile.age);
    }
  }, [form]);

  return (
    <CalculatorLayout
      title="Daily Steps Calculator"
      description="Assess your daily step count, estimated distance covered, and age-adjusted activity tier."
      category="Sleep & Lifestyle"
      categoryId="lifestyle"
      calculatorId="daily-steps"
      icon={Footprints}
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
                  Activity Inputs
                </h2>
                <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                  Log your daily step count and age
                </p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="steps"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center gap-3">
                          <FormLabel className="text-sm font-medium text-[#262A27]">
                            Daily Steps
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
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(raw === "" ? NaN : parseInt(raw, 10));
                                }}
                                className="w-20 h-7 border-0 bg-transparent p-0 text-right text-sm font-semibold tabular-nums text-[#262A27] focus-visible:ring-0 focus-visible:ring-offset-0"
                              />
                            </FormControl>
                            <span className="ml-1.5 text-xs font-medium text-[#5E645A]">
                              steps
                            </span>
                          </div>
                        </div>
                        <Slider
                          aria-label="Daily Steps"
                          value={[
                            Number.isFinite(field.value)
                              ? Math.max(0, Math.min(20000, field.value))
                              : 5000,
                          ]}
                          min={0}
                          max={20000}
                          step={100}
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

                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex justify-between items-center gap-3">
                          <FormLabel className="text-sm font-medium text-[#262A27]">
                            Age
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
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(raw === "" ? NaN : parseInt(raw, 10));
                                }}
                                className="w-16 h-7 border-0 bg-transparent p-0 text-right text-sm font-semibold tabular-nums text-[#262A27] focus-visible:ring-0 focus-visible:ring-offset-0"
                              />
                            </FormControl>
                            <span className="ml-1.5 text-xs font-medium text-[#5E645A]">
                              years
                            </span>
                          </div>
                        </div>
                        <Slider
                          aria-label="Age (years)"
                          value={[
                            Number.isFinite(field.value)
                              ? Math.max(1, Math.min(100, field.value))
                              : 35,
                          ]}
                          min={1}
                          max={100}
                          step={1}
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
                    Calculate Daily Steps
                  </Button>
                </form>
              </Form>
            </div>
          </NeoNatureCard>

          <div ref={resultsContainerRef} className="scroll-mt-24 space-y-4">
            <StaleResultBanner visible={isStale} />
            <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
              <DailyStepsResults
                steps={stepsResult?.value ?? null}
                status={stepsResult?.status ?? "neutral"}
                description={stepsResult?.description ?? ""}
                age={stepsResult?.age ?? watchedAge}
                isSaved={isSaved}
                resultHeadingRef={resultHeadingRef}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <DailyStepsInfoSection />
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default DailyStepsCalculator;
