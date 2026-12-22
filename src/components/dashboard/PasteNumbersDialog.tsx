import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ClipboardPaste, ShieldAlert, X } from "lucide-react";
import {
  ImportParseResult,
  parseImportedNumbers,
  ParsedImportedInputs,
} from "@/utils/calculators/importNumbers";
import { SAFETY_COPY } from "@/utils/calculators/safetyGuards";
import { UnitSystem } from "@/utils/calculators/units";
import { cn } from "@/lib/utils";

interface PasteNumbersDialogProps {
  open: boolean;
  onClose: () => void;
  unitSystem: UnitSystem;
  hasExistingMetrics: boolean;
  onApply: (inputs: ParsedImportedInputs) => void;
}

const serifFont = {
  fontFamily: '"Playfair Display", Georgia, serif',
};

export const PasteNumbersDialog: React.FC<PasteNumbersDialogProps> = ({
  open,
  onClose,
  unitSystem,
  hasExistingMetrics,
  onApply,
}) => {
  const [rawText, setRawText] = useState("");
  const [result, setResult] = useState<ImportParseResult | null>(null);
  const [adultConfirmed, setAdultConfirmed] = useState(false);
  const [confirmingReplace, setConfirmingReplace] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => textareaRef.current?.focus(), 0);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex="0"]'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleClose = () => {
    setRawText("");
    setResult(null);
    setAdultConfirmed(false);
    setConfirmingReplace(false);
    onClose();
    window.setTimeout(() => previousFocusRef.current?.focus(), 0);
  };

  const handleCheck = () => {
    setConfirmingReplace(false);
    setAdultConfirmed(false);
    setResult(parseImportedNumbers(rawText, unitSystem));
  };

  const canApply = Boolean(
    result &&
      !result.tooLarge &&
      !result.missingHeader &&
      !result.under18 &&
      result.acceptedRows.length > 0 &&
      adultConfirmed
  );

  const handleUseClick = () => {
    if (!result || !canApply) return;
    if (hasExistingMetrics && !confirmingReplace) {
      setConfirmingReplace(true);
      return;
    }
    onApply(result.inputs);
    handleClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2B1C]/45 p-3 sm:p-6"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="paste-numbers-title"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#DFD6BA] bg-[#FFFCF0] p-4 sm:p-6 shadow-[0_20px_50px_rgba(31,43,28,0.22)] text-left space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E9F1D8] text-[#3B5719]">
              <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="paste-numbers-title"
                style={serifFont}
                className="text-xl font-bold text-[#262A27]"
              >
                Paste numbers
              </h2>
              <p className="text-xs text-[#4F554D]">
                For this visit only. Nothing is saved or sent.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Paste numbers dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4F554D] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="text-xs text-[#4F554D] bg-[#FAF5E4] border border-[#E4DEC9] rounded-xl px-3 py-2">
          Paste text copied from FitFocus (<span className="font-mono">FitFocus numbers v1</span>). Calculated values are ignored and recalculated.
        </p>

        <div className="space-y-2">
          <label
            htmlFor="paste-numbers-textarea"
            className="block text-xs font-semibold text-[#262A27]"
          >
            Copied text
          </label>
          <textarea
            ref={textareaRef}
            id="paste-numbers-textarea"
            rows={6}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (result) {
                setResult(null);
                setConfirmingReplace(false);
              }
            }}
            placeholder={"FitFocus numbers v1\nweight: 80.0 kg\nheight: 175.0 cm"}
            className="w-full rounded-xl border border-[#D3CCB8] bg-white px-3 py-2.5 font-mono text-xs text-[#1F2B1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-[#5E645A]">
              Maximum size: 4 KB
            </span>
            <button
              type="button"
              onClick={handleCheck}
              className="inline-flex min-h-[38px] items-center rounded-full bg-[#25472F] px-4 py-1.5 text-xs font-semibold text-[#FAF5E4] hover:bg-[#1B3523] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
            >
              Check my numbers
            </button>
          </div>
        </div>

        {result && (
          <div className="space-y-4 pt-3 border-t border-[#E4DEC9]">
            {/* Under-18 full block */}
            {result.under18 && (
              <div
                role="alert"
                className="rounded-xl border border-[#E2A92C] bg-[#FCEEC8]/80 p-3.5 space-y-1.5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-[#684505]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{SAFETY_COPY.ageGateTitle}</span>
                </div>
                <p className="text-xs text-[#543703] leading-relaxed">
                  {SAFETY_COPY.ageGateBody}
                </p>
                <p className="text-xs font-semibold text-[#684505]">
                  Nothing from this paste will be imported, calculated, or stored.
                </p>
              </div>
            )}

            {/* Accepted table */}
            {result.acceptedRows.length > 0 && !result.under18 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#25472F] flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Accepted inputs ({result.acceptedRows.length})</span>
                </h3>
                <div className="overflow-x-auto rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/65">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#EFEAD8] text-[#4F554D]">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Input</th>
                        <th className="px-3 py-2 font-semibold">Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E1CC]">
                      {result.acceptedRows.map((row) => (
                        <tr key={row.key}>
                          <td className="px-3 py-1.5 font-medium text-[#262A27]">
                            {row.label}
                          </td>
                          <td className="px-3 py-1.5 font-semibold text-[#25472F] tabular-nums">
                            {row.displayValue}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Tool readiness lists */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl border border-[#D8E5C5] bg-[#E9F1D8]/55 p-3">
                    <p className="font-bold text-[#25472F]">
                      These tools will be filled:
                    </p>
                    <p className="mt-1 text-[#353B34]">
                      {result.toolsFilled.length > 0
                        ? result.toolsFilled.join(", ")
                        : "None yet"}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#E4DEC9] bg-[#FAF5E4]/80 p-3">
                    <p className="font-bold text-[#4F554D]">
                      These need more numbers:
                    </p>
                    {result.toolsNeedingMore.length > 0 ? (
                      <ul className="mt-1 space-y-0.5 text-[#4F554D]">
                        {result.toolsNeedingMore.map((t) => (
                          <li key={t.tool}>
                            {t.tool} (needs {t.missing})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[#4F554D]">None</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Ignored calculated keys */}
            {result.ignoredCalculatedKeys.length > 0 && (
              <p className="text-[11px] text-[#4F554D]">
                Ignored calculated values (will be recalculated):{" "}
                <span className="font-mono">
                  {result.ignoredCalculatedKeys.join(", ")}
                </span>
              </p>
            )}

            {/* Rejected lines */}
            {result.rejectedLines.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-[0.06em] text-[#8B351D] flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rejected lines ({result.rejectedLines.length})</span>
                </h3>
                <ul className="space-y-1.5 rounded-xl border border-[#E8C8BC] bg-[#F8E2DA]/45 p-3 text-xs">
                  {result.rejectedLines.map((err, idx) => (
                    <li key={`${err.lineNumber}-${idx}`} className="text-[#5E2412]">
                      <span className="font-semibold">
                        {err.lineNumber > 0 ? `Line ${err.lineNumber}` : "Notice"}:
                      </span>{" "}
                      <span className="font-mono break-all">{err.rawLine}</span> —{" "}
                      {err.reason}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Adult confirmation checkbox */}
            {!result.under18 && result.acceptedRows.length > 0 && (
              <label className="flex items-start gap-2.5 rounded-xl border border-[#DFD6BA] bg-[#FAF5E4] p-3 text-xs text-[#262A27] cursor-pointer">
                <input
                  type="checkbox"
                  checked={adultConfirmed}
                  onChange={(e) => setAdultConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#25472F]"
                />
                <span>
                  I confirm I&apos;m 18 or older. These are adult formulas and estimates only.
                </span>
              </label>
            )}

            {/* Replace confirmation */}
            {confirmingReplace && (
              <div
                role="alert"
                className="rounded-xl border border-[#C48B14] bg-[#FCEEC8]/75 p-3 text-xs text-[#684505] font-semibold"
              >
                Replace your current numbers? Press &quot;Use these numbers&quot; again to confirm.
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#E4DEC9]">
          <button
            type="button"
            onClick={handleClose}
            className="inline-flex min-h-[38px] items-center rounded-full border border-[#D8D1BE] bg-[#FAF5E4] px-4 py-1.5 text-xs font-semibold text-[#262A27] hover:bg-[#EFEAD8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!canApply}
            onClick={handleUseClick}
            className={cn(
              "inline-flex min-h-[38px] items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6623]",
              canApply
                ? "bg-[#4E6B24] text-white hover:bg-[#3F571C]"
                : "bg-[#D8D1BE] text-[#5E645A] cursor-not-allowed"
            )}
          >
            {confirmingReplace ? "Confirm & replace" : "Use these numbers"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PasteNumbersDialog;
