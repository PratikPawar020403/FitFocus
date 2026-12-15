import React, { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FitFocusOrganicLogo } from "./Navbar";
import NeoNatureFooterBackground from "./NeoNatureFooterBackground";
import { FOOTER_POPULAR_CALCULATORS } from "@/data/calculators";
import {
  isCalmMode,
  setCalmMode,
  subscribeCalmMode,
} from "@/components/landing/neo-nature-physics.js";

type LegalTopic = "privacy" | "terms" | "disclaimer" | null;

const legalCopy: Record<Exclude<LegalTopic, null>, { title: string; body: string }> = {
  privacy: {
    title: "Privacy Policy",
    body: "FitFocus does not save any health data, measurements, or calculated metrics on your device or on any server. Your results exist only in memory while this page is open and are cleared when you refresh, open a new tab, or close the browser. The only thing kept on your device is the optional Calm mode display setting.",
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

interface FooterProps {
  variant?: "default" | "landing";
}

const Footer: React.FC<FooterProps> = () => {
  const [openTopic, setOpenTopic] = useState<LegalTopic>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [calm, setCalm] = useState<boolean>(() => isCalmMode());

  useEffect(() => {
    return subscribeCalmMode((next: boolean) => setCalm(next));
  }, []);

  const linkClass =
    "inline-block py-0.5 text-sm text-[#3F453E] hover:text-[#6B873C] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B9949] rounded-sm";

  return (
    <footer className="relative overflow-hidden bg-[#faf5e4] text-[#262A27] mt-auto">
      <NeoNatureFooterBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 lg:pt-36 pb-8 lg:pb-10 lg:pr-24 xl:pr-28">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-12 gap-x-6 gap-y-8 lg:gap-x-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-4 space-y-3 text-left">
            <NavLink to="/" className="inline-flex items-center gap-2.5 group">
              <FitFocusOrganicLogo className="h-7 w-8 shrink-0" />
              <span className="font-display font-bold text-lg tracking-tight text-[#262A27] group-hover:text-[#5F7B38] transition-colors">
                FitFocus
              </span>
            </NavLink>
            <p className="text-sm text-[#585E56] leading-relaxed max-w-xs">
              Clear, private health tools built to help you understand your numbers and feel your best.
            </p>
          </div>

          {/* Navigation */}
          <div className="col-span-1 lg:col-span-2 text-left">
            <h3 className="font-sans font-semibold text-[11px] uppercase tracking-[0.08em] text-[#6B7066] mb-3">
              Navigation
            </h3>
            <ul className="space-y-2">
              <li>
                <NavLink to="/" className={linkClass}>
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard" className={linkClass}>
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/calculators" className={linkClass}>
                  Calculators
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Popular Tools */}
          <div className="col-span-1 lg:col-span-3 text-left">
            <h3 className="font-sans font-semibold text-[11px] uppercase tracking-[0.08em] text-[#6B7066] mb-3">
              Popular Tools
            </h3>
            <ul className="space-y-2">
              {FOOTER_POPULAR_CALCULATORS.map((calc) => (
                <li key={calc.id}>
                  <NavLink to={calc.to} className={linkClass}>
                    {calc.title}
                  </NavLink>
                </li>
              ))}
              <li>
                <NavLink to="/calculators" className={linkClass + " font-medium text-[#5C7834]"}>
                  View all calculators
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="col-span-2 sm:col-span-1 lg:col-span-3 text-left">
            <h3 className="font-sans font-semibold text-[11px] uppercase tracking-[0.08em] text-[#6B7066] mb-3">
              Legal
            </h3>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 sm:block sm:space-y-2">
              <li>
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setOpenTopic("privacy");
                  }}
                  className={linkClass}
                >
                  Privacy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setOpenTopic("terms");
                  }}
                  className={linkClass}
                >
                  Terms
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={(e) => {
                    triggerRef.current = e.currentTarget;
                    setOpenTopic("disclaimer");
                  }}
                  className={linkClass}
                >
                  Medical Disclaimer
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-[#E3DEC9] mt-10 pt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs text-[#6B7066]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <p>© {new Date().getFullYear()} FitFocus. All rights reserved.</p>
            <button
              type="button"
              aria-pressed={calm}
              onClick={() => setCalmMode(!calm)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#D8D0B8] bg-[#FAF6EA]/80 px-3 py-1 text-xs font-medium text-[#3F453E] hover:border-[#7B9949] hover:text-[#25472F] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7B9949]"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-colors ${
                  calm ? "bg-[#5D7A2E]" : "bg-[#B8B09A]"
                }`}
              />
              Calm mode: {calm ? "On" : "Off"}
            </button>
          </div>
          <p className="max-w-md sm:text-right leading-relaxed">
            Medical disclaimer: FitFocus provides general wellness estimates and is not a substitute for professional medical advice.
          </p>
        </div>
      </div>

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
