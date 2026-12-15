import React, { useEffect, useRef } from "react";
import {
  ActiveCalculatorCategory,
  CALCULATOR_CATEGORY_THEMES,
} from "@/components/calculators/calculatorTheme";
import { P } from "@/components/landing/neo-nature-physics.js";
import { mountInteractiveHeaderBlobs } from "@/components/calculators/interactive-header-blobs.js";

interface CalculatorHeaderBlobsProps {
  categoryId: ActiveCalculatorCategory;
}

/**
 * Interactive Neo-Nature corner artwork cluster for individual calculator pages.
 * Positioned below the 64px fixed navbar (top-16) so >= 100px of the shapes
 * remain clearly visible at 360px/390px without overlapping headings or inputs.
 */
export const CalculatorHeaderBlobs: React.FC<CalculatorHeaderBlobsProps> = ({
  categoryId,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const theme = CALCULATOR_CATEGORY_THEMES[categoryId];

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const handle = mountInteractiveHeaderBlobs(el, {
      viewBox: { w: 460, h: 300 },
      seed: 20261216 + categoryId.length * 97,
      timeOffset: 7,
      gradients: [
        { id: "secondary", c1: theme.blobSecondary[0], c2: theme.blobSecondary[1] },
        { id: "primary", c1: theme.blobPrimary[0], c2: theme.blobPrimary[1] },
        { id: "cobalt", c1: "#5876BC", c2: "#4967AC" },
        { id: "dot", c1: theme.blobDot, c2: theme.blobDot },
      ],
      shapes: [
        {
          id: "calcSecondary",
          fill: "g:secondary",
          amp: 0.025,
          speed: 0.33,
          breathe: 0.022,
          rot: 1.0,
          drift: [4, 3],
          mobileHidden: true,
          pts: P(145, 22, 232, -8, 326, 20, 344, 102, 290, 178, 198, 175, 134, 114),
          inner: {
            pts: P(176, 48, 238, 24, 298, 48, 296, 124, 234, 146, 172, 108),
            fill: "#262A27",
            opacity: 0.14,
          },
        },
        {
          id: "calcPrimary",
          fill: "g:primary",
          amp: 0.028,
          speed: 0.36,
          breathe: 0.025,
          rot: 1.15,
          drift: [5, 3],
          mobileHidden: false,
          pts: P(280, -18, 396, -28, 492, 24, 502, 128, 444, 198, 342, 192, 276, 116),
          inner: {
            pts: P(314, 12, 396, 4, 466, 44, 460, 134, 386, 162, 314, 112),
            fill: "#262A27",
            opacity: 0.12,
          },
        },
        {
          id: "calcAccent",
          fill: "g:cobalt",
          amp: 0.025,
          speed: 0.31,
          breathe: 0.023,
          rot: 1.05,
          drift: [4, 3],
          mobileHidden: false,
          pts: P(326, 114, 408, 92, 490, 126, 500, 212, 448, 266, 362, 258, 314, 192),
          inner: {
            pts: P(354, 138, 416, 120, 464, 152, 456, 218, 394, 234, 344, 188),
            fill: "#2D4682",
            opacity: 0.24,
          },
        },
        {
          id: "calcDot",
          fill: "g:dot",
          amp: 0.022,
          speed: 0.42,
          breathe: 0.027,
          rot: 0.8,
          drift: [3, 2],
          mobileHidden: true,
          pts: P(212, 178, 238, 164, 266, 178, 272, 206, 250, 226, 220, 224, 202, 202),
        },
      ],
    });

    return () => {
      handle.destroy();
    };
  }, [categoryId, theme.blobDot, theme.blobPrimary, theme.blobSecondary]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-16 right-0 w-[clamp(165px,44vw,320px)] h-[clamp(128px,33vw,188px)] overflow-hidden select-none z-0"
    />
  );
};

export default CalculatorHeaderBlobs;
