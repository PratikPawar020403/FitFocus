import React, { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, ArrowUp } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FitFocusOrganicLogo } from "./Navbar";
import {
  FooterPebblesLayer,
  FooterRibbonLayer,
} from "./NeoNatureFooterBackground";

type LegalTopic = "privacy" | "terms" | "disclaimer" | null;

const legalCopy: Record<Exclude<LegalTopic, null>, { title: string; body: string }> = {
  privacy: {
    title: "Privacy Policy",
    body: "FitFocus does not save any health data, measurements, or calculated metrics on your device or on any server. Your results exist only in memory while this page is open and are cleared when you refresh, open a new tab, or close the browser.",
  },
  terms: {
    title: "Terms of Service",
    body: "FitFocus provides personal fitness and wellness calculators for informational and educational tracking. By using these tools, you agree that calculations are estimates based on standard published formulas.",
  },
  disclaimer: {
    title: "Medical Disclaimer",
    body: "FitFocus provides general health and fitness estimates only and is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider regarding medical questions.",
  },
};

const FOOTER_LINKS = [
  { label: "Home", to: "/" },
  { label: "Dashboard", to: "/dashboard" },
  { label: "Calculators", to: "/calculators" },
  { label: "BMI", to: "/calculators/bmi" },
  { label: "Body Fat", to: "/calculators/body-fat" },
  { label: "TDEE", to: "/calculators/tdee" },
] as const;

interface FooterProps {
  variant?: "default" | "landing";
}

const Footer: React.FC<FooterProps> = () => {
  const [openTopic, setOpenTopic] = useState<LegalTopic>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const navLinkClass =
    "inline-flex min-h-[44px] items-center justify-center px-2 text-sm font-normal hover:font-medium text-[#e9e3c8] transition-colors hover:text-[#f2b83e] hover:underline hover:decoration-wavy hover:underline-offset-[6px] hover:decoration-[1.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b83e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#25472f] rounded-sm";

  const legalLinkClass =
    "inline-flex min-h-[44px] lg:min-h-[36px] items-center px-1.5 text-xs font-normal text-[#e9e3c8] hover:text-[#f2b83e] hover:underline hover:decoration-wavy hover:underline-offset-[5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b83e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#25472f] rounded-sm";

  const handleBackToTop = () => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer className="relative overflow-hidden bg-[#25472f] text-[#faf5e4] mt-auto">
      {/* Soft wavy ivory top edge (#faf5e4 -> #25472f) */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 52"
        preserveAspectRatio="none"
        className="block w-full h-8 sm:h-10 lg:h-12 bg-[#25472f] select-none"
      >
        <path
          d="M0,0 L1440,0 L1440,26 C1220,46 980,6 720,24 C460,42 220,8 0,25 Z"
          fill="#faf5e4"
        />
      </svg>

      {/* Upper & middle footer with interactive pebbles */}
      <div className="relative overflow-hidden">
        <FooterPebblesLayer />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-1 text-center">
          {/* Brand mark */}
          <div className="flex justify-center">
            <NavLink
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b83e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#25472f]"
            >
              <FitFocusOrganicLogo className="h-6 w-7 shrink-0" />
              <span className="font-sans font-semibold text-sm sm:text-base tracking-tight text-[#faf5e4]">
                FitFocus
              </span>
            </NavLink>
          </div>

          {/* Editorial serif headline */}
          <h2
            style={{ fontFamily: "'Playfair Display', Georgia, serif", fontWeight: 700 }}
            className="mt-2.5 sm:mt-3 mx-auto max-w-[13ch] sm:max-w-none text-[32px] leading-[1.12] sm:text-4xl lg:text-[52px] font-bold tracking-[-0.02em] text-[#faf5e4]"
          >
            Be kind to your numbers.
          </h2>

          {/* Mustard primary CTA */}
          <div className="mt-4 sm:mt-5 flex justify-center">
            <Link
              to="/calculators/bmi"
              className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#f2b83e] px-6 text-sm sm:text-base font-semibold text-[#25472f] shadow-sm transition-colors hover:bg-[#e5aa2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf5e4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#25472f]"
            >
              <span>Start with BMI</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Single centered row of 6 links (3-col equal grid on mobile, max-w 340px, 8px row gap) */}
          <nav aria-label="Footer navigation" className="mt-6">
            <ul className="mx-auto grid max-w-[340px] grid-cols-3 gap-x-2 gap-y-2 text-center sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-8 sm:gap-y-1">
              {FOOTER_LINKS.map((item) => (
                <li key={item.to} className="flex justify-center">
                  <NavLink to={item.to} className={navLinkClass}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Bottom meta bar with 1px #3c5f46 divider */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-4 sm:mt-5">
        <div className="border-t border-[#3c5f46] pt-3.5 flex flex-col items-center text-center lg:flex-row lg:items-center lg:justify-between lg:text-left gap-3 lg:gap-4">
          {/* Row 1: Copyright + legal links on one wrapped centered line */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-0.5 text-xs text-[#e9e3c8]">
            <span className="px-1">© {new Date().getFullYear()} FitFocus</span>
            <button
              type="button"
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setOpenTopic("privacy");
              }}
              className={legalLinkClass}
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setOpenTopic("terms");
              }}
              className={legalLinkClass}
            >
              Terms
            </button>
            <button
              type="button"
              onClick={(e) => {
                triggerRef.current = e.currentTarget;
                setOpenTopic("disclaimer");
              }}
              className={legalLinkClass}
            >
              Medical Disclaimer
            </button>
          </div>

          {/* Row 2 (mobile): Medical disclaimer, centered, max 3 lines */}
          <p className="max-w-xs sm:max-w-md text-xs text-[#c9c5a9] leading-snug text-center lg:text-left">
            Medical disclaimer: FitFocus provides general wellness estimates and is not a substitute for professional medical advice.
          </p>

          {/* Row 3 (mobile): 44px round mustard Back to top button, centered alone */}
          <button
            type="button"
            aria-label="Back to top"
            onClick={handleBackToTop}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f2b83e] text-[#25472f] shadow-sm transition-colors hover:bg-[#e5aa2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#faf5e4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#25472f]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Giant decorative wordmark + cobalt ribbon behind it (32px top clearance; 24px mobile / 32px desktop bottom green space) */}
      <div
        aria-hidden="true"
        className="relative overflow-hidden select-none mt-8 px-4 lg:px-20 pb-6 lg:pb-8"
      >
        <FooterRibbonLayer />
        <svg
          viewBox="0 0 1440 245"
          className="relative z-10 block w-full h-auto"
          preserveAspectRatio="xMidYMid meet"
        >
          <text
            x="720"
            y="198"
            textAnchor="middle"
            textLength="1380"
            lengthAdjust="spacingAndGlyphs"
            fill="#faf5e4"
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: "225px",
              letterSpacing: "-0.02em",
            }}
          >
            FitFocus
          </text>
        </svg>
      </div>

      {/* Existing Legal Modals */}
      <Dialog open={openTopic !== null} onOpenChange={(open) => !open && setOpenTopic(null)}>
        <DialogContent
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            triggerRef.current?.focus();
          }}
          className="bg-[#FAF6EA] border-[#DFD6BA] text-[#262A27] rounded-[24px] p-6 sm:p-7 shadow-[0_20px_50px_-15px_rgba(38,42,39,0.2)]"
        >
          {openTopic && (
            <DialogHeader className="text-left space-y-2.5">
              <span className="inline-flex self-start rounded-full bg-[#E9F1D8] px-3 py-0.5 text-xs font-semibold text-[#355015]">
                FitFocus Info
              </span>
              <DialogTitle
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                className="text-2xl font-bold tracking-[-0.015em] text-[#262A27]"
              >
                {legalCopy[openTopic].title}
              </DialogTitle>
              <DialogDescription className="pt-1 text-sm leading-relaxed text-[#4F554D]">
                {legalCopy[openTopic].body}
              </DialogDescription>
            </DialogHeader>
          )}
        </DialogContent>
      </Dialog>
    </footer>
  );
};

export default Footer;
