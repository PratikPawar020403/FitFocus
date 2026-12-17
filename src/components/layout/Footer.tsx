import React, { useCallback, useRef, useState } from "react";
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
import FooterWordmark from "./FooterWordmark";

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
  const [dropMinHeight, setDropMinHeight] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const footerRef = useRef<HTMLElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const legalRef = useRef<HTMLDivElement>(null);

  const handleMinHeightFallback = useCallback((drop: boolean) => {
    setDropMinHeight(drop);
  }, []);

  const navLinkClass =
    "inline-flex min-h-[44px] items-center justify-center px-2 text-sm font-normal hover:font-medium text-[#e9e3c8] transition-colors hover:text-[#f2b83e] hover:underline hover:decoration-wavy hover:underline-offset-[6px] hover:decoration-[1.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b83e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#254731] rounded-sm";

  const legalLinkClass =
    "inline-flex min-h-[44px] lg:min-h-[36px] items-center px-1.5 text-xs font-normal text-[#e9e3c8] hover:text-[#f2b83e] hover:underline hover:decoration-wavy hover:underline-offset-[5px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b83e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#254731] rounded-sm";

  const handleBackToTop = () => {
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden bg-[#254731] text-[#fbf5e6] mt-auto flex flex-col justify-between"
      style={
        dropMinHeight
          ? undefined
          : {
              minHeight: "100svh",
            }
      }
    >
      {/* Top block: soft wavy ivory edge + logo, headline, CTA, nav */}
      <div ref={topRef} className="w-full shrink-0">
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 44"
          preserveAspectRatio="none"
          className="block w-full h-7 sm:h-9 lg:h-11 bg-[#254731] select-none"
        >
          <path
            d="M0,0 L1440,0 L1440,22 C1220,40 980,4 720,20 C460,36 220,6 0,21 Z"
            fill="#faf5e4"
          />
        </svg>

        <div
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center"
          style={{ paddingTop: "clamp(16px, 4vh, 48px)" }}
        >
          <div className="flex justify-center">
            <NavLink
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2b83e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#254731]"
            >
              <FitFocusOrganicLogo className="h-6 w-7 shrink-0" />
              <span className="font-sans font-semibold text-sm sm:text-base tracking-tight text-[#fbf5e6]">
                FitFocus
              </span>
            </NavLink>
          </div>

          <h2
            style={{
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: "clamp(1.8rem, min(4.3vw, 7vh), 4.2rem)",
            }}
            className="mt-2 mx-auto max-w-[14ch] sm:max-w-none leading-[1.1] tracking-[-0.02em] text-[#fbf5e6]"
          >
            Be kind to your numbers.
          </h2>

          <div
            className="flex justify-center"
            style={{ marginTop: "clamp(10px, 2vh, 22px)" }}
          >
            <Link
              to="/calculators/bmi"
              className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full bg-[#f2b83e] px-6 text-sm sm:text-base font-semibold text-[#254731] shadow-sm transition-colors hover:bg-[#e5aa2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf5e6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#254731]"
            >
              <span>Start with BMI</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <nav
            aria-label="Footer navigation"
            style={{
              marginTop: "clamp(14px, 4vh, 46px)",
              marginBottom: "clamp(14px, 3.5vh, 40px)",
            }}
          >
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

      {/* Legal row */}
      <div
        ref={legalRef}
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 shrink-0"
      >
        <div
          className="border-t border-[#3c5f46] flex flex-col items-center text-center min-[480px]:flex-row min-[480px]:flex-wrap min-[480px]:items-center min-[480px]:justify-between min-[480px]:text-left gap-2.5 lg:gap-4"
          style={{ paddingTop: "clamp(12px, 2.5vh, 30px)" }}
        >
          <div className="flex flex-wrap items-center justify-center min-[480px]:justify-start gap-x-2 gap-y-0.5 text-xs text-[#e9e3c8]">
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

          <p className="max-w-xs sm:max-w-md text-xs text-[#c9c5a9] leading-snug text-center min-[480px]:text-left">
            FitFocus shares general wellness estimates for curiosity — not medical advice or a diagnosis. Check in with a clinician for personal health decisions.
          </p>

          <button
            type="button"
            aria-label="Back to top"
            onClick={handleBackToTop}
            style={{
              width: "clamp(42px, 6vh, 58px)",
              height: "clamp(42px, 6vh, 58px)",
            }}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[#f2b83e] text-[#254731] shadow-sm transition-colors hover:bg-[#e5aa2d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbf5e6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#254731]"
          >
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Stage: flex-1, wordmark sits at bottom */}
      <div className="flex-1 min-h-0 flex flex-col justify-end">
        <FooterWordmark
          footerRef={footerRef}
          topRef={topRef}
          legalRef={legalRef}
          onMinHeightFallback={handleMinHeightFallback}
        />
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
