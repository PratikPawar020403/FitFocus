import { useEffect } from "react";
import { useLocation } from "react-router-dom";

interface RouteMetaEntry {
  title: string;
  description: string;
}

const DEFAULT_META: RouteMetaEntry = {
  title: "FitFocus — Personal Health & Fitness Analytics",
  description:
    "Simple, science-backed health calculators for body composition, metabolism, heart rate, and daily habits.",
};

const ROUTE_META: Record<string, RouteMetaEntry> = {
  "/": {
    title: "FitFocus — Personal Health & Fitness Analytics",
    description:
      "Feel good about knowing more. Ten simple, science-backed health tools with private in-session results.",
  },
  "/calculators": {
    title: "Health & Fitness Calculators | FitFocus",
    description:
      "Browse all 10 science-backed health and fitness calculators across body composition, metabolism, heart health, and lifestyle.",
  },
  "/dashboard": {
    title: "Your Health Dashboard | FitFocus",
    description:
      "Review your in-session health metrics across body composition, heart health, metabolism, and daily habits.",
  },
  "/calculators/bmi": {
    title: "BMI Calculator | FitFocus",
    description:
      "Check how your weight relates to your height in under a minute using Body Mass Index.",
  },
  "/calculators/body-fat": {
    title: "Body Fat Calculator | FitFocus",
    description:
      "Estimate body fat percentage side-by-side with the U.S. Navy circumference formula and Relative Fat Mass (RFM).",
  },
  "/calculators/waist-ratios": {
    title: "Waist Ratios Calculator | FitFocus",
    description:
      "Evaluate central body fat distribution using Waist-to-Hip Ratio, Waist-to-Height Ratio, ABSI, and BRI.",
  },
  "/calculators/bmr": {
    title: "BMR Calculator | FitFocus",
    description:
      "Estimate your Basal Metabolic Rate — the daily calories your body uses at complete rest.",
  },
  "/calculators/tdee": {
    title: "TDEE Calculator | FitFocus",
    description:
      "Calculate your Total Daily Energy Expenditure based on your Basal Metabolic Rate and activity level.",
  },
  "/calculators/heart-rate": {
    title: "Heart Rate Zones Calculator | FitFocus",
    description:
      "Find your estimated Maximum Heart Rate and training heart rate zones by age.",
  },
  "/calculators/water-intake": {
    title: "Water Intake Calculator | FitFocus",
    description:
      "Estimate your recommended daily hydration target based on body weight and activity level.",
  },
  "/calculators/daily-steps": {
    title: "Daily Steps Calculator | FitFocus",
    description:
      "Check your daily step goal and estimate walking distance and active calories burned.",
  },
  "/calculators/sleep-efficiency": {
    title: "Sleep Efficiency Calculator | FitFocus",
    description:
      "Measure the percentage of time in bed actually spent asleep and review your sleep duration.",
  },
  "/calculators/wilks": {
    title: "IPF GL & Strength Score | FitFocus",
    description:
      "Compare relative powerlifting strength across body weights and genders (sport score, not a health metric).",
  },
  "/calculators/blood-pressure": {
    title: "Blood Pressure Explorer | FitFocus",
    description:
      "Check AHA/ACC blood pressure categories and learn how to measure accurately at home.",
  },
  "/calculators/vo2max": {
    title: "VO₂max & Fitness Estimate | FitFocus",
    description:
      "Get a rough aerobic fitness estimate from your age and resting heart rate.",
  },
  "/calculators/protein-lean-mass": {
    title: "Protein & Lean Mass Explorer | FitFocus",
    description:
      "Estimate lean body mass, FFMI, and daily protein ranges tailored to your context.",
  },
};

const NOT_FOUND_META: RouteMetaEntry = {
  title: "Page Not Found | FitFocus",
  description: "We couldn't find that page. Head back home or browse FitFocus health calculators.",
};

const SITE_ORIGIN = "https://fit-focus.netlify.app";

function setMetaContent(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) el.content = content;
}

function setCanonical(url: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
}

export const RouteMeta = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const normalized =
      pathname.length > 1 && pathname.endsWith("/")
        ? pathname.slice(0, -1)
        : pathname;
    const entry = ROUTE_META[normalized] ?? NOT_FOUND_META ?? DEFAULT_META;
    const canonicalUrl = `${SITE_ORIGIN}${normalized === "/" ? "/" : normalized}`;

    document.title = entry.title;
    setMetaContent('meta[name="description"]', entry.description);
    setMetaContent('meta[property="og:title"]', entry.title);
    setMetaContent('meta[property="og:description"]', entry.description);
    setMetaContent('meta[property="og:url"]', canonicalUrl);
    setMetaContent('meta[name="twitter:title"]', entry.title);
    setMetaContent('meta[name="twitter:description"]', entry.description);
    setCanonical(canonicalUrl);
  }, [pathname]);

  return null;
};

export default RouteMeta;
