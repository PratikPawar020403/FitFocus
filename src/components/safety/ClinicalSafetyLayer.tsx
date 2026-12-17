import React, { useState } from "react";
import { AlertCircle, ChevronDown, HeartHandshake, Info, ShieldAlert } from "lucide-react";
import { SAFETY_COPY } from "@/utils/calculators/safetyGuards";
import { cn } from "@/lib/utils";

export const SymptomBanner: React.FC<{ className?: string }> = ({ className }) => (
  <div
    role="note"
    className={cn(
      "rounded-2xl border border-[#E6C7BA] bg-[#FBF2EE] px-4 py-3 text-left text-xs sm:text-sm text-[#5C2B1B] flex items-start gap-2.5",
      className
    )}
  >
    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#B14E2F]" aria-hidden="true" />
    <div className="space-y-0.5 leading-relaxed">
      <p>
        <span className="font-semibold">Urgent:</span> {SAFETY_COPY.symptomBannerUrgent}
      </p>
      <p>{SAFETY_COPY.symptomBannerNonUrgent}</p>
    </div>
  </div>
);

export const AgeGateNotice: React.FC<{
  className?: string;
  onResetAge?: () => void;
}> = ({ className, onResetAge }) => (
  <div
    role="status"
    className={cn(
      "rounded-2xl border border-[#DFD2A6] bg-[#FDF7E4] p-4 text-left text-xs sm:text-sm text-[#5A420E] flex items-start gap-2.5",
      className
    )}
  >
    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#9A6A09]" aria-hidden="true" />
    <div className="space-y-2">
      <div className="space-y-1">
        <p className="font-semibold text-[#3F2E08]">{SAFETY_COPY.ageGateTitle}</p>
        <p className="leading-relaxed">{SAFETY_COPY.ageGateBody}</p>
      </div>
      {onResetAge && (
        <button
          type="button"
          onClick={onResetAge}
          className="inline-flex items-center rounded-full border border-[#C9B77B] bg-[#FAF5E4] px-3 py-1 text-xs font-semibold text-[#3F2E08] hover:bg-[#F3EBD1] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A6A09]"
        >
          Wrong age? Change it
        </button>
      )}
    </div>
  </div>
);

export const LowWeightSupportNote: React.FC<{ className?: string }> = ({ className }) => (
  <div
    role="note"
    className={cn(
      "rounded-2xl border border-[#D4DFBE] bg-[#F5F9EE] p-4 text-left text-xs sm:text-sm text-[#2F4720] flex items-start gap-2.5",
      className
    )}
  >
    <HeartHandshake className="h-4 w-4 shrink-0 mt-0.5 text-[#4A6623]" aria-hidden="true" />
    <div className="space-y-1">
      <p className="font-semibold text-[#25472F]">{SAFETY_COPY.lowWeightSupportTitle}</p>
      <p className="leading-relaxed text-[#46563D]">{SAFETY_COPY.lowWeightSupportBody}</p>
    </div>
  </div>
);

export const SpecialSituationsNotice: React.FC<{
  className?: string;
  defaultOpen?: boolean;
}> = ({ className, defaultOpen = false }) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={cn(
        "rounded-2xl border border-[#E2DCC9] bg-[#FCF9F0] text-left overflow-hidden",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left text-xs sm:text-sm font-medium text-[#2F3A2E] hover:bg-[#F5EFE0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
      >
        <span className="inline-flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-[#5C6658]" aria-hidden="true" />
          <span>{SAFETY_COPY.specialSituationsTitle}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[#5C6658] transition-transform duration-200",
            open && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>
      {open && (
        <ul className="border-t border-[#EAE4D3] px-4 py-3 space-y-2 text-xs text-[#4F554D]">
          {SAFETY_COPY.specialSituationsItems.map((item) => (
            <li key={item.label} className="leading-relaxed">
              <span className="font-semibold text-[#262A27]">{item.label}:</span>{" "}
              {item.detail}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
