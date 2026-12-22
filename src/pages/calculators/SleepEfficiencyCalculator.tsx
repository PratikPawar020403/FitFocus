import React, { useState, useRef } from "react";
import CalculatorLayout from "@/components/ui-custom/CalculatorLayout";
import { Button } from "@/components/ui/button";
import { Moon } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { calculateSleepEfficiencyWithStatus } from "@/utils/calculators/sleep";
import SleepEfficiencyInfoSection from "./sleep-efficiency/SleepEfficiencyInfoSection";
import SleepEfficiencyResults from "./sleep-efficiency/SleepEfficiencyResults";
import { CALCULATOR_CATEGORY_THEMES } from "@/components/calculators/calculatorTheme";
import {
  NeoNatureCard,
  StaleResultBanner,
  scrollAndFocusResults,
} from "@/components/calculators/NeoNatureResultPrimitives";
import { cn } from "@/lib/utils";

const formSchema = z
  .object({
    hoursInBed: z
      .number({ invalid_type_error: "Enter hours" })
      .min(1, "Hours in bed must be at least 1")
      .max(24, "Hours in bed must be at most 24"),
    minutesInBed: z
      .number({ invalid_type_error: "Enter minutes" })
      .min(0, "Minutes must be between 0 and 59")
      .max(59, "Minutes must be between 0 and 59"),
    hoursSleeping: z
      .number({ invalid_type_error: "Enter hours" })
      .min(0, "Hours sleeping must be at least 0")
      .max(24, "Hours sleeping must be at most 24"),
    minutesSleeping: z
      .number({ invalid_type_error: "Enter minutes" })
      .min(0, "Minutes must be between 0 and 59")
      .max(59, "Minutes must be between 0 and 59"),
  })
  .refine(
    (data) => {
      const totalInBed = data.hoursInBed * 60 + data.minutesInBed;
      const totalSleeping = data.hoursSleeping * 60 + data.minutesSleeping;
      return totalSleeping <= totalInBed;
    },
    {
      message: "Time sleeping cannot exceed time spent in bed",
      path: ["hoursSleeping"],
    }
  );

type FormValues = z.infer<typeof formSchema>;

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const SleepEfficiencyCalculator = () => {
  const [efficiencyResult, setEfficiencyResult] = useState<{
    value: number;
    status: string;
    description: string;
    timeInBed: number;
    timeSleeping: number;
  } | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [lastCalculatedKey, setLastCalculatedKey] = useState("");

  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES.lifestyle;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      hoursInBed: 8,
      minutesInBed: 0,
      hoursSleeping: 7,
      minutesSleeping: 0,
    },
  });

  const [hb, mb, hs, ms] = form.watch([
    "hoursInBed",
    "minutesInBed",
    "hoursSleeping",
    "minutesSleeping",
  ]);
  const isStale = efficiencyResult !== null && lastCalculatedKey !== `${hb}|${mb}|${hs}|${ms}`;

  const onSubmit = (values: FormValues) => {
    try {
      const totalTimeInBedMinutes = values.hoursInBed * 60 + values.minutesInBed;
      const totalSleepTimeMinutes =
        values.hoursSleeping * 60 + values.minutesSleeping;

      const result = calculateSleepEfficiencyWithStatus({
        totalTimeInBedMinutes,
        totalSleepTimeMinutes,
      });

      const formattedResult = {
        value: result.value,
        status: result.status || "neutral",
        description: result.description || "",
        timeInBed: totalTimeInBedMinutes,
        timeSleeping: totalSleepTimeMinutes,
      };

      setEfficiencyResult(formattedResult);
      setLastCalculatedKey(
        `${values.hoursInBed}|${values.minutesInBed}|${values.hoursSleeping}|${values.minutesSleeping}`
      );
      storage.saveMetric("sleepEfficiency", result.value);
      storage.saveMetric("totalSleepHours", Math.round((totalSleepTimeMinutes / 60) * 10) / 10);
      storage.saveProfile({
        timeInBedMinutes: totalTimeInBedMinutes,
        totalSleepMinutes: totalSleepTimeMinutes,
      });
      setIsSaved(true);

      scrollAndFocusResults(resultsContainerRef, resultHeadingRef);
    } catch (error) {
      toast.error(
        "Failed to calculate sleep efficiency. Please check your inputs."
      );
      console.error(error);
    }
  };

  return (
    <CalculatorLayout
      title="Sleep Efficiency Calculator"
      description="Calculate the percentage of total time in bed spent actually asleep to evaluate sleep quality."
      category="Sleep & Lifestyle"
      categoryId="lifestyle"
      calculatorId="sleep-efficiency"
      icon={Moon}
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
                  Sleep Schedule
                </h2>
                <p className="text-xs sm:text-sm text-[#5E645A] mt-0.5">
                  Enter total time in bed versus actual sleep duration
                </p>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#262A27]">
                      Time in Bed
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="hoursInBed"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs text-[#5E645A]">
                              Hours
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                className="tabular-nums rounded-xl border-[#CFD9EA] bg-[#FAF5E4] text-[#262A27] focus-visible:ring-[#385393]"
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(
                                    raw === "" ? NaN : parseInt(raw, 10)
                                  );
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="minutesInBed"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs text-[#5E645A]">
                              Minutes
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                className="tabular-nums rounded-xl border-[#CFD9EA] bg-[#FAF5E4] text-[#262A27] focus-visible:ring-[#385393]"
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(
                                    raw === "" ? NaN : parseInt(raw, 10)
                                  );
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#262A27]">
                      Time Sleeping
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField
                        control={form.control}
                        name="hoursSleeping"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs text-[#5E645A]">
                              Hours
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                className="tabular-nums rounded-xl border-[#CFD9EA] bg-[#FAF5E4] text-[#262A27] focus-visible:ring-[#385393]"
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(
                                    raw === "" ? NaN : parseInt(raw, 10)
                                  );
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="minutesSleeping"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-xs text-[#5E645A]">
                              Minutes
                            </FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                className="tabular-nums rounded-xl border-[#CFD9EA] bg-[#FAF5E4] text-[#262A27] focus-visible:ring-[#385393]"
                                value={Number.isNaN(field.value) ? "" : field.value}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  field.onChange(
                                    raw === "" ? NaN : parseInt(raw, 10)
                                  );
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>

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
                    Calculate Sleep Efficiency
                  </Button>
                </form>
              </Form>
            </div>
          </NeoNatureCard>

          <div ref={resultsContainerRef} className="scroll-mt-24 space-y-4">
            <StaleResultBanner visible={isStale} />
            <div className={cn("transition-opacity duration-200", isStale && "opacity-70")}>
              <SleepEfficiencyResults
                efficiency={efficiencyResult?.value ?? null}
                status={efficiencyResult?.status ?? "neutral"}
                description={efficiencyResult?.description ?? ""}
                timeInBed={efficiencyResult?.timeInBed ?? 0}
                timeSleeping={efficiencyResult?.timeSleeping ?? 0}
                isSaved={isSaved}
                resultHeadingRef={resultHeadingRef}
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <SleepEfficiencyInfoSection />
        </div>
      </div>
    </CalculatorLayout>
  );
};

export default SleepEfficiencyCalculator;
