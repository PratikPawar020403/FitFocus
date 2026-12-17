
import { useMemo } from "react";
import { storage, UserMetrics } from "@/utils/storage";
import { isLowWeightOrLowFat, SAFETY_COPY } from "@/utils/calculators/safetyGuards";

export interface HealthTip {
  id: string;
  title: string;
  content: string;
  type: 'warning' | 'primary' | 'risk' | 'optimal';
}

export const useTips = (metrics: UserMetrics) => {
  return useMemo(() => {
    const profile = storage.getProfile();
    const lowWeightOrFat = isLowWeightOrLowFat(metrics, profile);

    const availableTips: (HealthTip & { condition: (metrics: UserMetrics) => boolean })[] = [
      {
        id: 'low-weight-support',
        title: SAFETY_COPY.lowWeightSupportTitle,
        content: SAFETY_COPY.lowWeightSupportBody,
        type: 'primary',
        condition: () => lowWeightOrFat,
      },
      {
        id: 'weight-management',
        title: 'Gentle movement & nourishment',
        content: 'Small, sustainable habits — like adding a daily walk and balanced meals — support steady energy without harsh restriction.',
        type: 'warning',
        condition: (m) => !lowWeightOrFat && Boolean(m.bmi && m.bmi > 25),
      },
      {
        id: 'hydration',
        title: 'Daily hydration',
        content: `Aim to drink ${metrics.waterIntake?.toFixed(1) || '2.0'} liters of water daily for optimal hydration.`,
        type: 'primary',
        condition: (m) => Boolean(m.waterIntake)
      },
      {
        id: 'stress-management',
        title: 'Taking care of stress',
        content: 'Your stress level is elevated. Consider mindfulness practices, regular exercise, or speaking with a professional.',
        type: 'risk',
        condition: (m) => Boolean(m.stressLevel && m.stressLevel > 6)
      },
      {
        id: 'general-wellness',
        title: 'Steady movement',
        content: 'Regular physical activity of 150+ minutes per week supports overall health and well-being.',
        type: 'optimal',
        condition: (m) => Boolean(!m.stressLevel || m.stressLevel <= 6)
      }
    ];

    // Filter tips based on user metrics
    return availableTips.filter(tip => tip.condition(metrics));
  }, [metrics]);
};
