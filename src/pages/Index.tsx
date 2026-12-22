import React from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroInteractivePreview from "@/components/landing/HeroInteractivePreview";
import NeoNatureBackground from "@/components/landing/NeoNatureBackground";
import NeoNatureMiddleSections from "@/components/landing/NeoNatureMiddleSections";
import { Button } from "@/components/ui/button";
import { CALCULATORS } from "@/data/calculators";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Lightbulb,
  ShieldCheck,
} from "lucide-react";

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

const trustItems = [
  {
    label: `${CALCULATORS.length} health calculators`,
    icon: Calculator,
    bg: "bg-[#7B9949]/18 dark:bg-emerald-500/20 text-[#5D7635] dark:text-emerald-300",
  },
  {
    label: "Simple, clear insights",
    icon: Lightbulb,
    bg: "bg-[#F2C14E]/30 dark:bg-amber-500/20 text-[#9B7217] dark:text-amber-300",
  },
  {
    label: "No health data is saved. Your results stay on this page.",
    icon: ShieldCheck,
    bg: "bg-[#C86D51]/20 dark:bg-rose-500/20 text-[#A14D34] dark:text-rose-300",
  },
];

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8EE] dark:bg-background text-[#262A27] dark:text-foreground">
      <Navbar variant="landing" />

      <main id="main-content" className="flex-1">
        {/* HERO SECTION — Neo-Nature / Organic Modernism with animated SVG background */}
        <section className="relative overflow-hidden bg-[#faf5e4] min-h-[100svh] flex items-center pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-24 lg:pb-16">
          <NeoNatureBackground />
          {/* Subtle readability scrim on small mobile so headline stays crisp over bottom shapes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#faf5e4]/45 via-transparent to-[#faf5e4]/35 lg:hidden"
          />

          <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
              {/* Left Copy */}
              <div className="lg:col-span-6 text-left space-y-5 sm:space-y-6">
                <h1
                  style={serifFont}
                  className="text-[2.1rem] sm:text-5xl lg:text-[3.45rem] font-bold tracking-[-0.02em] leading-[1.08] text-[#262A27] dark:text-foreground"
                >
                  Feel good about
                  <br />
                  knowing more.
                </h1>

                <p className="text-sm sm:text-lg text-[#262A27]/80 dark:text-muted-foreground max-w-md leading-relaxed">
                  Simple health tools to help you understand your numbers and make informed choices.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <Button
                    asChild
                    size="lg"
                    className="rounded-full px-7 bg-[#4E6B24] hover:bg-[#3F581B] text-[#FAF5E4] font-medium shadow-sm w-full sm:w-auto justify-center"
                  >
                    <Link to="/dashboard">Explore Dashboard</Link>
                  </Button>

                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="rounded-full px-6 border-[#A67554] dark:border-border bg-[#FBF9F1]/90 dark:bg-card hover:bg-white dark:hover:bg-accent text-[#7A4E34] dark:text-foreground font-medium w-full sm:w-auto justify-center"
                  >
                    <Link to="/calculators" className="inline-flex items-center justify-center gap-1.5">
                      <span>Browse Calculators</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>

                {/* Feature Indicators */}
                <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 max-w-md text-xs sm:text-sm text-[#262A27]/80 dark:text-muted-foreground">
                  {trustItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="inline-flex items-center gap-2.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${item.bg}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Interactive BMI Preview */}
              <div className="lg:col-span-6" data-neo-ui="true">
                <HeroInteractivePreview />
              </div>
            </div>
          </div>
        </section>

        <NeoNatureMiddleSections />
      </main>

      <Footer variant="landing" />
    </div>
  );
};

export default Index;
