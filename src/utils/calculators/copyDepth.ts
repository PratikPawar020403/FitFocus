export type CopyDepth = "simple" | "detail";

export const CELEBRATION_COPY = (total: number) =>
  `You've explored all ${total} tools. Nice curiosity!`;

/**
 * Show the calm celebration banner only when:
 * - all calculators have been tried (triedCount === totalCount && totalCount > 0)
 * - the banner has not been dismissed in this visit
 * - the last tool was completed by the user themselves (NOT via pasted numbers)
 */
export function shouldShowCelebration(input: {
  triedCount: number;
  totalCount: number;
  dismissed: boolean;
  lastFilledByPaste: boolean;
}): boolean {
  const { triedCount, totalCount, dismissed, lastFilledByPaste } = input;
  if (totalCount <= 0 || dismissed || lastFilledByPaste) return false;
  return triedCount >= totalCount;
}

/**
 * Build simple vs detail caption display while keeping full caption text
 * available to assistive technology and preserving status/safety notes in both modes.
 */
export function buildChartCaptionState(input: {
  simpleLine: string;
  fullCaption: string;
  copyDepth: CopyDepth;
  expanded: boolean;
  statusOrSafetyNote?: string;
}): {
  visibleText: string;
  srOnlyFullText: string | null;
  showExpandToggle: boolean;
  safetyNote: string | null;
} {
  const { simpleLine, fullCaption, copyDepth, expanded, statusOrSafetyNote } = input;
  const safetyNote = statusOrSafetyNote ? statusOrSafetyNote : null;
  if (copyDepth === "detail" || expanded) {
    return {
      visibleText: fullCaption,
      srOnlyFullText: null,
      showExpandToggle: copyDepth === "simple" && fullCaption !== simpleLine,
      safetyNote,
    };
  }
  return {
    visibleText: simpleLine,
    srOnlyFullText: fullCaption !== simpleLine ? fullCaption : null,
    showExpandToggle: fullCaption !== simpleLine,
    safetyNote,
  };
}
