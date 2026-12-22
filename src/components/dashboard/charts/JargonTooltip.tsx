import React, { useEffect, useId, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";

interface JargonTooltipProps {
  term: string;
  explanation: string;
}

/**
 * Accessible inline jargon tooltip: opens on hover, keyboard focus, or tap/click,
 * closes on Escape or outside tap, and never traps focus.
 */
export const JargonTooltip: React.FC<JargonTooltipProps> = ({
  term,
  explanation,
}) => {
  const [open, setOpen] = useState(false);
  const tipId = useId();
  const rootRef = useRef<HTMLSpanElement>(null);
  const wasOpenOnPointerDownRef = useRef(false);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDocDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDocDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span
      ref={rootRef}
      className="relative inline-flex items-center gap-1 align-baseline"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onPointerDown={() => {
          wasOpenOnPointerDownRef.current = open;
        }}
        onClick={() => {
          setOpen(!wasOpenOnPointerDownRef.current);
        }}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {
          if (!rootRef.current?.contains(e.relatedTarget as Node)) {
            setOpen(false);
          }
        }}
        className="inline-flex items-center gap-1 underline decoration-dotted underline-offset-2 text-inherit hover:text-[#223564] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623] rounded px-0.5"
      >
        <span>{term}</span>
        <HelpCircle className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
      </button>

      {open && (
        <span
          id={tipId}
          role="tooltip"
          className="absolute left-0 top-full mt-1.5 z-30 w-60 max-w-[75vw] rounded-xl border border-[#D8D1BE] bg-[#FFFCF0] px-3 py-2 text-xs font-normal leading-snug text-[#1F2B1C] shadow-md"
        >
          {explanation}
        </span>
      )}
    </span>
  );
};

export default JargonTooltip;
