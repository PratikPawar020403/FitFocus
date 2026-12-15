import React, { useEffect, useRef } from "react";
import { P } from "@/components/landing/neo-nature-physics.js";
import { mountInteractiveHeaderBlobs } from "@/components/calculators/interactive-header-blobs.js";

/**
 * Interactive Neo-Nature header artwork cluster for the Dashboard page.
 * Positioned below the 64px fixed navbar (top-16) so >= 100px of the shapes
 * remain clearly visible at 360px/390px without overlapping UI controls.
 */
export const DashboardHeaderBlobs: React.FC = () => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const handle = mountInteractiveHeaderBlobs(el, {
      viewBox: { w: 460, h: 300 },
      seed: 20261215,
      timeOffset: 3,
      gradients: [
        { id: "olive", c1: "#9AB863", c2: "#72903D" },
        { id: "mustard", c1: "#F6CB58", c2: "#E6AE30" },
        { id: "cobalt", c1: "#5D7EC4", c2: "#4361A6" },
        { id: "terracotta", c1: "#D37A58", c2: "#C96D4B" },
      ],
      shapes: [
        {
          id: "dashOlive",
          fill: "g:olive",
          amp: 0.025,
          speed: 0.34,
          breathe: 0.022,
          rot: 1.0,
          drift: [4, 3],
          mobileHidden: true,
          pts: P(145, 22, 232, -8, 326, 20, 344, 102, 290, 178, 198, 175, 134, 114),
          inner: {
            pts: P(176, 48, 238, 24, 298, 48, 296, 124, 234, 146, 172, 108),
            fill: "#5D7A2E",
            opacity: 0.25,
          },
        },
        {
          id: "dashMustard",
          fill: "g:mustard",
          amp: 0.028,
          speed: 0.37,
          breathe: 0.026,
          rot: 1.2,
          drift: [5, 3],
          mobileHidden: false,
          pts: P(280, -18, 396, -28, 492, 24, 502, 128, 444, 198, 342, 192, 276, 116),
          inner: {
            pts: P(314, 12, 396, 4, 466, 44, 460, 134, 386, 162, 314, 112),
            fill: "#D4961B",
            opacity: 0.22,
          },
        },
        {
          id: "dashCobalt",
          fill: "g:cobalt",
          amp: 0.026,
          speed: 0.32,
          breathe: 0.024,
          rot: 1.1,
          drift: [4, 3],
          mobileHidden: false,
          pts: P(326, 114, 408, 92, 490, 126, 500, 212, 448, 266, 362, 258, 314, 192),
          inner: {
            pts: P(354, 138, 416, 120, 464, 152, 456, 218, 394, 234, 344, 188),
            fill: "#314B86",
            opacity: 0.26,
          },
        },
        {
          id: "dashTerracotta",
          fill: "g:terracotta",
          amp: 0.022,
          speed: 0.42,
          breathe: 0.028,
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
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-16 right-0 w-[clamp(165px,44vw,320px)] h-[clamp(128px,33vw,188px)] overflow-hidden select-none z-0"
    />
  );
};

export default DashboardHeaderBlobs;
