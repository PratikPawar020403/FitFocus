import { HealthStatus } from "@/lib/utils";
import { DashboardMetricItem } from "./dashboardViews";
import { UnitSystem } from "./units";

const AREA_META: Array<{
  key: DashboardMetricItem["category"];
  label: string;
  accent: string;
}> = [
  { key: "body-composition", label: "Body Composition", accent: "#4A6623" },
  { key: "cardiovascular", label: "Cardiovascular", accent: "#C96D4B" },
  { key: "metabolism", label: "Metabolism", accent: "#9A6A09" },
  { key: "lifestyle", label: "Lifestyle", accent: "#3F63A8" },
];

const STATUS_STYLE: Record<
  HealthStatus,
  { symbol: string; bg: string; border: string; text: string }
> = {
  optimal: { symbol: "●", bg: "#E9F1D8", border: "#B7CCA0", text: "#25472F" },
  warning: { symbol: "◎", bg: "#FCEEC8", border: "#E2A92C", text: "#684505" },
  risk: { symbol: "▲", bg: "#F8E2DA", border: "#C96D4B", text: "#7F2F17" },
  neutral: { symbol: "◆", bg: "#EFEAD8", border: "#D3CCB8", text: "#353B34" },
};

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Format 4+ digit integers with thousands separators for human-readable PNG output.
 * Does NOT affect copied plain text (which stays unformatted for strict parsing).
 */
export function formatPngDisplayValue(displayValue: string, unit: string): string {
  // Only add thousands separators to integer parts (never digits after a decimal point like 0.0790)
  const formatted = displayValue.replace(/\d+(?:\.\d+)?/g, (num) => {
    const [intPart, decPart] = num.split(".");
    const intWithCommas =
      intPart.length >= 4 ? Number(intPart).toLocaleString("en-US") : intPart;
    return decPart !== undefined ? `${intWithCommas}.${decPart}` : intWithCommas;
  });
  return unit ? `${formatted} ${unit}` : formatted;
}

export function computeSummaryImageHeight(
  items: DashboardMetricItem[]
): number {
  const activeAreas = AREA_META.filter((a) =>
    items.some((i) => i.category === a.key)
  );
  // Matches draw loop exactly:
  // starts at y = 142; per area: +16 header, +count*44 rows, +14 gap
  // after last area: divider at y+8, footer text at y+30, card pad 28 + outer 28
  const startY = 142;
  const contentH = activeAreas.reduce((sum, area) => {
    const count = items.filter((i) => i.category === area.key).length;
    return sum + 16 + count * 44 + 14;
  }, 0);
  const footerBlock = 72;
  return Math.max(250, startY + contentH + footerBlock);
}

export async function renderNumbersSummaryPng(
  items: DashboardMetricItem[],
  unitSystem: UnitSystem
): Promise<Blob> {
  const width = 920;
  const height = computeSummaryImageHeight(items);
  const scale = 2;

  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas 2D context is unavailable");
  }

  ctx.scale(scale, scale);

  // Background
  ctx.fillStyle = "#FAF5E4";
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative corner pebbles
  ctx.fillStyle = "rgba(139, 168, 90, 0.16)";
  ctx.beginPath();
  ctx.arc(width - 48, 42, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(242, 184, 62, 0.18)";
  ctx.beginPath();
  ctx.arc(54, height - 38, 48, 0, Math.PI * 2);
  ctx.fill();

  // Outer card
  const pad = 28;
  drawRoundRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 20);
  ctx.fillStyle = "#FFFCF0";
  ctx.fill();
  ctx.strokeStyle = "#DFD6BA";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Header
  ctx.fillStyle = "#25472F";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText("My FitFocus numbers", 56, 76);

  ctx.fillStyle = "#4F554D";
  ctx.font = "600 13px system-ui, -apple-system, Arial, sans-serif";
  ctx.fillText(
    `Recorded values · ${unitSystem === "imperial" ? "Imperial units" : "Metric units"}`,
    56,
    100
  );

  // Divider
  ctx.strokeStyle = "#E4DEC9";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(56, 114);
  ctx.lineTo(width - 56, 114);
  ctx.stroke();

  // Areas + rows
  let y = 142;
  const activeAreas = AREA_META.filter((a) =>
    items.some((i) => i.category === a.key)
  );

  for (const area of activeAreas) {
    const areaItems = items.filter((i) => i.category === area.key);

    // Area title pill dot + heading
    ctx.fillStyle = area.accent;
    ctx.beginPath();
    ctx.arc(62, y - 4, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#262A27";
    ctx.font = "bold 14px system-ui, -apple-system, Arial, sans-serif";
    ctx.fillText(area.label, 76, y);
    y += 16;

    for (const item of areaItems) {
      drawRoundRect(ctx, 56, y, width - 112, 36, 10);
      ctx.fillStyle = "#FAF5E4";
      ctx.fill();
      ctx.strokeStyle = "#E8E1CC";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Metric title
      ctx.fillStyle = "#262A27";
      ctx.font = "bold 13px system-ui, -apple-system, Arial, sans-serif";
      ctx.fillText(item.title, 72, y + 23);

      // Value + unit (with thousands separators for readability)
      const valText = formatPngDisplayValue(item.displayValue, item.unit);
      ctx.fillStyle = "#25472F";
      ctx.font = "bold 15px Georgia, serif";
      ctx.fillText(valText, 270, y + 23);

      // Status pill (symbol + text)
      const st = STATUS_STYLE[item.status];
      const badgeLabel = `${st.symbol} ${item.statusLabel}`;
      ctx.font = "600 11.5px system-ui, -apple-system, Arial, sans-serif";
      const badgeTextW = ctx.measureText(badgeLabel).width;
      const badgeW = badgeTextW + 22;
      const badgeX = width - 56 - badgeW - 10;

      drawRoundRect(ctx, badgeX, y + 6, badgeW, 24, 12);
      ctx.fillStyle = st.bg;
      ctx.fill();
      ctx.strokeStyle = st.border;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = st.text;
      ctx.fillText(badgeLabel, badgeX + 11, y + 22);

      y += 44;
    }

    y += 14;
  }

  // Footer
  const footerY = height - 48;
  ctx.strokeStyle = "#E4DEC9";
  ctx.beginPath();
  ctx.moveTo(56, footerY - 22);
  ctx.lineTo(width - 56, footerY - 22);
  ctx.stroke();

  ctx.fillStyle = "#4F554D";
  ctx.font = "500 12px system-ui, -apple-system, Arial, sans-serif";
  ctx.fillText("General wellness estimates, not medical advice.", 56, footerY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Failed to encode PNG image"));
    }, "image/png");
  });
}

export async function downloadNumbersSummaryPng(
  items: DashboardMetricItem[],
  unitSystem: UnitSystem
): Promise<void> {
  const blob = await renderNumbersSummaryPng(items, unitSystem);
  const url = URL.createObjectURL(blob);
  try {
    const a = document.createElement("a");
    a.href = url;
    a.download = "fitfocus-numbers.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
