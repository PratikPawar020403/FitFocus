import React from "react";
import { cn } from "@/lib/utils";

export type PipTone = "olive" | "terracotta" | "mustard" | "cobalt";

interface PipNoteProps {
  lead?: string;
  body: string;
  tone?: PipTone;
  className?: string;
}

const TONE_FILL: Record<PipTone, string> = {
  olive: "#A9C172",
  terracotta: "#E8A08A",
  mustard: "#F0B232",
  cobalt: "#9DB4E4",
};

export const PipNote: React.FC<PipNoteProps> = ({
  lead,
  body,
  tone = "olive",
  className,
}) => {
  return (
    <div
      className={cn(
        "flex items-center gap-3.5 sm:gap-4 text-left",
        className
      )}
    >
      <svg
        viewBox="0 0 80 80"
        className="h-14 w-14 sm:h-[72px] sm:w-[72px] shrink-0 select-none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M40 4C62 3 77 20 75 42S62 78 39 76 3 62 5 39 18 5 40 4Z"
          fill={TONE_FILL[tone]}
        />
        <circle cx="29" cy="35" r="4" fill="#1F2B1C" />
        <circle cx="51" cy="35" r="4" fill="#1F2B1C" />
        <path
          d="M28 50Q40 61 52 50"
          stroke="#1F2B1C"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </svg>

      <div
        className="min-w-0 flex-1 rounded-[22px_22px_22px_6px] border border-[#E4DEC9] bg-[#FFFCF0] px-4 py-3 sm:px-5 sm:py-3.5 text-sm sm:text-[15px] leading-relaxed text-[#1F2B1C] shadow-[0_4px_16px_rgba(31,43,28,0.05)]"
      >
        {lead && <strong className="font-bold mr-1.5">{lead}</strong>}
        <span>{body}</span>
      </div>
    </div>
  );
};

export default PipNote;
