import React, { useEffect, useRef } from "react";
import { mountCalculatorsHeaderBlobs } from "./calculators-header-blobs.js";

/**
 * Interactive Neo-Nature header artwork cluster for the Calculators page.
 * Mobile-first: 2 larger blobs (mustard + olive) at top-right on 390px;
 * full 4-piece cluster (olive, mustard, cobalt, terracotta dot) on tablet/desktop.
 */
export const CalculatorsHeaderBlobs: React.FC<{ interactive?: boolean }> = ({
  interactive = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const instance = mountCalculatorsHeaderBlobs(ref.current, { interactive });
    return () => instance.destroy();
  }, [interactive]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 w-[clamp(180px,46vw,520px)] h-[clamp(160px,42vw,360px)] overflow-hidden select-none z-0"
    />
  );
};
