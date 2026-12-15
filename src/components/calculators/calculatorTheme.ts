import type { CalculatorCategoryId } from "@/data/calculators";

export type ActiveCalculatorCategory = Exclude<CalculatorCategoryId, "all">;

export interface CategoryThemeTokens {
  pillBg: string;
  pillText: string;
  blobBg: string;
  iconColor: string;
  border: string;
  hoverBorder: string;
  accentLine: string;
  buttonBg: string;
  buttonHover: string;
  focusRing: string;
  valueText: string;
  sliderTrack: string;
  sliderRange: string;
  sliderThumb: string;
  inputRing: string;
  noteBg: string;
  noteBorder: string;
  noteLeftBorder: string;
  blobPrimary: [string, string];
  blobSecondary: [string, string];
  blobDot: string;
}

export const CALCULATOR_CATEGORY_THEMES: Record<
  ActiveCalculatorCategory,
  CategoryThemeTokens
> = {
  "body-composition": {
    pillBg: "bg-[#DCE9C2]",
    pillText: "text-[#355015]",
    blobBg: "bg-[#E9F1D8]",
    iconColor: "text-[#4A6623]",
    border: "border-[#DCE2CE]",
    hoverBorder: "hover:border-[#8BA85A]",
    accentLine: "bg-[#7B9949]",
    buttonBg: "bg-[#4E6B24] text-[#FAF5E4]",
    buttonHover: "hover:bg-[#3F581B]",
    focusRing: "focus-visible:ring-[#4A6623]",
    valueText: "text-[#25472F]",
    sliderTrack: "bg-[#EAE3CF]",
    sliderRange: "bg-[#6E8E3B]",
    sliderThumb: "border-[#4E6B24] bg-[#FCF9F0] focus-visible:ring-[#4A6623]",
    inputRing: "border-[#D6CEB8] bg-[#FAF5E4] focus-within:ring-[#5C7834]",
    noteBg: "bg-[#F4F8EC]",
    noteBorder: "border-[#D8E5C0]",
    noteLeftBorder: "border-l-[#6E8E3B]",
    blobPrimary: ["#9AB863", "#72903D"],
    blobSecondary: ["#F6CB58", "#E6AE30"],
    blobDot: "#C96D4B",
  },
  metabolism: {
    pillBg: "bg-[#FBEAC0]",
    pillText: "text-[#664405]",
    blobBg: "bg-[#FCEEC8]",
    iconColor: "text-[#825705]",
    border: "border-[#EAE0C8]",
    hoverBorder: "hover:border-[#E2A92C]",
    accentLine: "bg-[#E5A92A]",
    buttonBg: "bg-[#8F5E04] text-[#FAF5E4]",
    buttonHover: "hover:bg-[#754C03]",
    focusRing: "focus-visible:ring-[#9A6A09]",
    valueText: "text-[#684505]",
    sliderTrack: "bg-[#EAE3CF]",
    sliderRange: "bg-[#D99B1C]",
    sliderThumb: "border-[#B87D0B] bg-[#FCF9F0] focus-visible:ring-[#9A6A09]",
    inputRing: "border-[#E3D8BC] bg-[#FAF5E4] focus-within:ring-[#B87D0B]",
    noteBg: "bg-[#FDF6E4]",
    noteBorder: "border-[#ECDAA8]",
    noteLeftBorder: "border-l-[#D99B1C]",
    blobPrimary: ["#F6CB58", "#E5A92A"],
    blobSecondary: ["#9AB863", "#72903D"],
    blobDot: "#C96D4B",
  },
  cardiovascular: {
    pillBg: "bg-[#F7DFD6]",
    pillText: "text-[#782E16]",
    blobBg: "bg-[#F8E2DA]",
    iconColor: "text-[#B14E2F]",
    border: "border-[#E9D8CE]",
    hoverBorder: "hover:border-[#C96D4B]",
    accentLine: "bg-[#C96D4B]",
    buttonBg: "bg-[#B14E2F] text-[#FAF5E4]",
    buttonHover: "hover:bg-[#963F24]",
    focusRing: "focus-visible:ring-[#B14E2F]",
    valueText: "text-[#7A3018]",
    sliderTrack: "bg-[#EAE3CF]",
    sliderRange: "bg-[#C96D4B]",
    sliderThumb: "border-[#B14E2F] bg-[#FCF9F0] focus-visible:ring-[#B14E2F]",
    inputRing: "border-[#E4D1C7] bg-[#FAF5E4] focus-within:ring-[#B14E2F]",
    noteBg: "bg-[#FBF0EB]",
    noteBorder: "border-[#E8C8BC]",
    noteLeftBorder: "border-l-[#C96D4B]",
    blobPrimary: ["#DC8464", "#C96D4B"],
    blobSecondary: ["#F6CB58", "#E6AE30"],
    blobDot: "#7B9949",
  },
  lifestyle: {
    pillBg: "bg-[#DDE6F5]",
    pillText: "text-[#223564]",
    blobBg: "bg-[#E2EAF7]",
    iconColor: "text-[#385393]",
    border: "border-[#D5DEEC]",
    hoverBorder: "hover:border-[#5D7EC4]",
    accentLine: "bg-[#4967AC]",
    buttonBg: "bg-[#415D9E] text-[#FAF5E4]",
    buttonHover: "hover:bg-[#344B82]",
    focusRing: "focus-visible:ring-[#385393]",
    valueText: "text-[#223564]",
    sliderTrack: "bg-[#EAE3CF]",
    sliderRange: "bg-[#4967AC]",
    sliderThumb: "border-[#385393] bg-[#FCF9F0] focus-visible:ring-[#385393]",
    inputRing: "border-[#CFD9EA] bg-[#FAF5E4] focus-within:ring-[#385393]",
    noteBg: "bg-[#F1F5FB]",
    noteBorder: "border-[#CBD8EE]",
    noteLeftBorder: "border-l-[#4967AC]",
    blobPrimary: ["#5D7EC4", "#4361A6"],
    blobSecondary: ["#9AB863", "#72903D"],
    blobDot: "#E5A92A",
  },
};

export function resolveCategoryId(categoryLabel?: string): ActiveCalculatorCategory {
  const normalized = (categoryLabel || "").toLowerCase();
  if (normalized.includes("metabol")) return "metabolism";
  if (normalized.includes("cardio") || normalized.includes("heart")) return "cardiovascular";
  if (normalized.includes("life") || normalized.includes("sleep") || normalized.includes("fitness")) {
    return "lifestyle";
  }
  return "body-composition";
}
