import { escapeHtml } from "./pdfTemplate";
import { getTypologyBySlug, TYPOLOGY_CATALOG } from "./typologyCatalog";

export interface DiagramInput {
  typologySlug: string;
  widthInches: number;
  heightInches: number;
  widthLabel?: string;
  heightLabel?: string;
  finishColor?: string;
  includeGrill?: boolean;
  panelSplitRatio?: number;
  compact?: boolean;
}

export interface DiagramRect {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
}

export interface DiagramLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
}

export interface DiagramLabel {
  x: number;
  y: number;
  text: string;
  fontSize: number;
  anchor?: "start" | "middle" | "end";
  rotateDeg?: number;
}

export interface DiagramLayout {
  viewWidth: number;
  viewHeight: number;
  rects: DiagramRect[];
  lines: DiagramLine[];
  labels: DiagramLabel[];
}

const GLASS_FILL = "#dff2fe";
const GLASS_SHINE = "#38bdf8";
const ACP_FILL = "#fcd34d";
const ACP_STROKE = "#b45309";
const MESH_FILL = "#ccfbf1";
const MESH_STROKE = "#0f766e";
const SLIDE_ARROW_COLOR = "#059669";
const HINGE_SWING_COLOR = "#d97706";
const GRILL_COLOR = "#ea580c";
const DIM_LINE_COLOR = "#0284c7";

const resolveFrameColors = (
  finishColor?: string,
): { fill: string; stroke: string; sashStroke: string } => {
  const lower = (finishColor ?? "").trim().toLowerCase();
  if (lower.includes("coco")) {
    return { fill: "#7c4a27", stroke: "#4a2c17", sashStroke: "#5c3a21" };
  }
  if (lower.includes("wood")) {
    return { fill: "#c27838", stroke: "#783f12", sashStroke: "#9a5b25" };
  }
  if (lower.includes("champagne")) {
    return { fill: "#e6cda7", stroke: "#8a6d43", sashStroke: "#a38354" };
  }
  if (lower.includes("black")) {
    return { fill: "#334155", stroke: "#0f172a", sashStroke: "#1e293b" };
  }
  if (lower.includes("grey") || lower.includes("gray")) {
    return { fill: "#94a3b8", stroke: "#334155", sashStroke: "#475569" };
  }
  if (lower.includes("silver")) {
    return { fill: "#e2e8f0", stroke: "#475569", sashStroke: "#64748b" };
  }
  return { fill: "#f1f5f9", stroke: "#2b3d4f", sashStroke: "#4a5d71" };
};

const addCrossHatch = (
  lines: DiagramLine[],
  x: number,
  y: number,
  w: number,
  h: number,
  step = 7,
) => {
  for (let dx = step; dx < w + h; dx += step) {
    const x1 = x + Math.min(dx, w);
    const y1 = y + Math.max(0, dx - w);
    const x2 = x + Math.max(0, dx - h);
    const y2 = y + Math.min(dx, h);
    lines.push({ x1, y1, x2, y2, stroke: MESH_STROKE, strokeWidth: 0.8 });
  }
};

const addGlassGlint = (
  lines: DiagramLine[],
  x: number,
  y: number,
  w: number,
  h: number,
) => {
  if (w < 10 || h < 10) return;
  lines.push(
    {
      x1: x + w * 0.2,
      y1: y + h * 0.34,
      x2: x + w * 0.48,
      y2: y + h * 0.14,
      stroke: GLASS_SHINE,
      strokeWidth: 1.3,
    },
    {
      x1: x + w * 0.28,
      y1: y + h * 0.42,
      x2: x + w * 0.46,
      y2: y + h * 0.29,
      stroke: "#7dd3fc",
      strokeWidth: 1.1,
    },
  );
};

const addSlidingArrow = (
  lines: DiagramLine[],
  cx: number,
  cy: number,
  dir: 1 | -1,
  span: number,
) => {
  const half = Math.max(6, span / 2);
  const startX = cx - dir * half;
  const tipX = cx + dir * half;
  lines.push(
    { x1: startX, y1: cy, x2: tipX, y2: cy, stroke: SLIDE_ARROW_COLOR, strokeWidth: 1.8 },
    { x1: tipX, y1: cy, x2: tipX - dir * 4.5, y2: cy - 3.8, stroke: SLIDE_ARROW_COLOR, strokeWidth: 1.8 },
    { x1: tipX, y1: cy, x2: tipX - dir * 4.5, y2: cy + 3.8, stroke: SLIDE_ARROW_COLOR, strokeWidth: 1.8 },
  );
};

/**
 * Computes colorful vector primitives for a window/door elevation.
 * Shared between the React Native SVG component and inline HTML PDF markup.
 */
export const computeDiagramLayout = (input: DiagramInput): DiagramLayout => {
  const spec = getTypologyBySlug(input.typologySlug) ?? TYPOLOGY_CATALOG[0];
  const compact = Boolean(input.compact);
  const viewWidth = compact ? 120 : 260;
  const viewHeight = compact ? 96 : 210;

  const padTop = compact ? 6 : 30;
  const padBottom = compact ? 6 : 16;
  const padLeft = compact ? 6 : 34;
  const padRight = compact ? 6 : 18;

  const maxW = viewWidth - padLeft - padRight;
  const maxH = viewHeight - padTop - padBottom;

  const rawW = Number.isFinite(input.widthInches) && input.widthInches > 0 ? input.widthInches : 48;
  const rawH = Number.isFinite(input.heightInches) && input.heightInches > 0 ? input.heightInches : 48;
  const aspect = Math.min(2.4, Math.max(0.4, rawW / rawH));

  let boxW = maxW;
  let boxH = boxW / aspect;
  if (boxH > maxH) {
    boxH = maxH;
    boxW = boxH * aspect;
  }

  const ox = Math.round((padLeft + (maxW - boxW) / 2) * 10) / 10;
  const oy = Math.round((padTop + (maxH - boxH) / 2) * 10) / 10;
  const bw = Math.round(boxW * 10) / 10;
  const bh = Math.round(boxH * 10) / 10;

  const rects: DiagramRect[] = [];
  const lines: DiagramLine[] = [];
  const labels: DiagramLabel[] = [];

  const frameColors = resolveFrameColors(input.finishColor);
  const frameThick = compact ? 4 : 6;
  const innerX = ox + frameThick;
  const innerY = oy + frameThick;
  const innerW = Math.max(10, bw - frameThick * 2);
  const innerH = Math.max(10, bh - frameThick * 2);

  // Outer coloured aluminium frame
  rects.push({
    x: ox,
    y: oy,
    width: bw,
    height: bh,
    fill: frameColors.fill,
    stroke: frameColors.stroke,
    strokeWidth: compact ? 1.8 : 2.4,
  });

  const splitRatio =
    input.panelSplitRatio !== undefined
      ? Math.min(1, Math.max(0, input.panelSplitRatio))
      : spec.insets.panelSplitRatio;
  const includeGrill = input.includeGrill ?? spec.hasGrill;

  if (spec.family === "sliding") {
    const count = Math.max(2, spec.shutterCount);
    const paneW = innerW / count;
    const glassCount = spec.glassShutterCount;

    for (let i = 0; i < count; i++) {
      const px = innerX + i * paneW;
      const isMesh = i >= glassCount && spec.meshShutterCount > 0;
      const paneRect = {
        x: px + 1.5,
        y: innerY + 1.5,
        width: Math.max(4, paneW - 3),
        height: Math.max(4, innerH - 3),
        fill: isMesh ? MESH_FILL : GLASS_FILL,
        stroke: isMesh ? MESH_STROKE : frameColors.sashStroke,
        strokeWidth: 1.3,
      };
      rects.push(paneRect);

      if (isMesh) {
        addCrossHatch(lines, px + 2, innerY + 2, paneW - 4, innerH - 4, compact ? 5 : 8);
      } else {
        addGlassGlint(lines, paneRect.x, paneRect.y, paneRect.width, paneRect.height);
        const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
        addSlidingArrow(
          lines,
          px + paneW / 2,
          innerY + innerH / 2,
          dir,
          Math.min(20, paneW * 0.48),
        );
      }
    }

    if (includeGrill) {
      const bars = compact ? 3 : 5;
      for (let b = 1; b <= bars; b++) {
        const gy = innerY + (innerH * b) / (bars + 1);
        lines.push({
          x1: innerX,
          y1: gy,
          x2: innerX + innerW,
          y2: gy,
          stroke: GRILL_COLOR,
          strokeWidth: compact ? 1.3 : 1.8,
        });
      }
    }
  } else if (spec.family === "door") {
    const count = Math.max(1, spec.shutterCount);
    const leafW = innerW / count;

    for (let i = 0; i < count; i++) {
      const lx = innerX + i * leafW + 1.5;
      const lw = Math.max(4, leafW - 3);
      const lh = Math.max(4, innerH - 2);

      if (splitRatio >= 1) {
        rects.push({
          x: lx,
          y: innerY + 1,
          width: lw,
          height: lh,
          fill: ACP_FILL,
          stroke: ACP_STROKE,
          strokeWidth: 1.3,
        });
      } else if (splitRatio > 0) {
        const acpH = lh * splitRatio;
        const glassH = lh - acpH;
        rects.push(
          {
            x: lx,
            y: innerY + 1,
            width: lw,
            height: Math.max(2, glassH),
            fill: GLASS_FILL,
            stroke: frameColors.sashStroke,
            strokeWidth: 1.3,
          },
          {
            x: lx,
            y: innerY + 1 + glassH,
            width: lw,
            height: Math.max(2, acpH),
            fill: ACP_FILL,
            stroke: ACP_STROKE,
            strokeWidth: 1.3,
          },
        );
        addGlassGlint(lines, lx, innerY + 1, lw, Math.max(2, glassH));
      } else {
        rects.push({
          x: lx,
          y: innerY + 1,
          width: lw,
          height: lh,
          fill: GLASS_FILL,
          stroke: frameColors.sashStroke,
          strokeWidth: 1.3,
        });
        addGlassGlint(lines, lx, innerY + 1, lw, lh);
      }

      const hingeX = i % 2 === 0 ? lx : lx + lw;
      const latchX = i % 2 === 0 ? lx + lw : lx;
      lines.push(
        {
          x1: hingeX,
          y1: innerY + 1,
          x2: latchX,
          y2: innerY + 1 + lh / 2,
          stroke: HINGE_SWING_COLOR,
          strokeWidth: 1.2,
          dashed: true,
        },
        {
          x1: hingeX,
          y1: innerY + 1 + lh,
          x2: latchX,
          y2: innerY + 1 + lh / 2,
          stroke: HINGE_SWING_COLOR,
          strokeWidth: 1.2,
          dashed: true,
        },
      );
    }
  } else if (spec.family === "casement") {
    const count = Math.max(1, spec.shutterCount);
    const sashW = innerW / count;
    const isTopHung = spec.slug.includes("top_hung");

    for (let i = 0; i < count; i++) {
      const sx = innerX + i * sashW + 1.5;
      const sw = Math.max(4, sashW - 3);
      const sh = Math.max(4, innerH - 3);
      rects.push({
        x: sx,
        y: innerY + 1.5,
        width: sw,
        height: sh,
        fill: GLASS_FILL,
        stroke: frameColors.sashStroke,
        strokeWidth: 1.3,
      });
      addGlassGlint(lines, sx, innerY + 1.5, sw, sh);

      if (isTopHung) {
        lines.push(
          { x1: sx, y1: innerY + 1.5, x2: sx + sw / 2, y2: innerY + 1.5 + sh, stroke: HINGE_SWING_COLOR, strokeWidth: 1.2, dashed: true },
          { x1: sx + sw, y1: innerY + 1.5, x2: sx + sw / 2, y2: innerY + 1.5 + sh, stroke: HINGE_SWING_COLOR, strokeWidth: 1.2, dashed: true },
        );
      } else {
        const hingeX = i % 2 === 0 ? sx : sx + sw;
        const latchX = i % 2 === 0 ? sx + sw : sx;
        lines.push(
          { x1: hingeX, y1: innerY + 1.5, x2: latchX, y2: innerY + 1.5 + sh / 2, stroke: HINGE_SWING_COLOR, strokeWidth: 1.2, dashed: true },
          { x1: hingeX, y1: innerY + 1.5 + sh, x2: latchX, y2: innerY + 1.5 + sh / 2, stroke: HINGE_SWING_COLOR, strokeWidth: 1.2, dashed: true },
        );
      }
    }
  } else if (spec.family === "ventilator") {
    const isMesh = spec.meshShutterCount > 0;
    rects.push({
      x: innerX + 1.5,
      y: innerY + 1.5,
      width: Math.max(4, innerW - 3),
      height: Math.max(4, innerH - 3),
      fill: isMesh ? MESH_FILL : GLASS_FILL,
      stroke: isMesh ? MESH_STROKE : frameColors.sashStroke,
      strokeWidth: 1.3,
    });
    if (isMesh) {
      addCrossHatch(lines, innerX + 2, innerY + 2, innerW - 4, innerH - 4, compact ? 5 : 8);
    } else {
      const louvers = compact ? 4 : 6;
      for (let i = 1; i <= louvers; i++) {
        const ly = innerY + (innerH * i) / (louvers + 1);
        lines.push({
          x1: innerX + 3,
          y1: ly + 2.2,
          x2: innerX + innerW - 3,
          y2: ly - 2.2,
          stroke: "#0284c7",
          strokeWidth: 1.4,
        });
      }
    }
  } else {
    // Fixed or Partition
    const bays = Math.max(1, spec.shutterCount);
    const bayW = innerW / bays;
    for (let i = 0; i < bays; i++) {
      const bx = innerX + i * bayW + 1.5;
      const bwBay = Math.max(4, bayW - 3);
      const bhBay = Math.max(4, innerH - 3);

      if (splitRatio > 0 && splitRatio < 1) {
        const acpH = bhBay * splitRatio;
        const glassH = bhBay - acpH;
        rects.push(
          {
            x: bx,
            y: innerY + 1.5,
            width: bwBay,
            height: Math.max(2, glassH),
            fill: GLASS_FILL,
            stroke: frameColors.sashStroke,
            strokeWidth: 1.3,
          },
          {
            x: bx,
            y: innerY + 1.5 + glassH,
            width: bwBay,
            height: Math.max(2, acpH),
            fill: ACP_FILL,
            stroke: ACP_STROKE,
            strokeWidth: 1.3,
          },
        );
        addGlassGlint(lines, bx, innerY + 1.5, bwBay, Math.max(2, glassH));
      } else {
        rects.push({
          x: bx,
          y: innerY + 1.5,
          width: bwBay,
          height: bhBay,
          fill: GLASS_FILL,
          stroke: frameColors.sashStroke,
          strokeWidth: 1.3,
        });
        addGlassGlint(lines, bx, innerY + 1.5, bwBay, bhBay);
      }
    }
  }

  // Dimension callout lines & labels (full view only)
  if (!compact) {
    const wLabel = input.widthLabel ?? `${Math.round(rawW * 100) / 100}"`;
    const hLabel = input.heightLabel ?? `${Math.round(rawH * 100) / 100}"`;

    const dimTopY = oy - 10;
    lines.push(
      { x1: ox, y1: dimTopY, x2: ox + bw, y2: dimTopY, stroke: DIM_LINE_COLOR, strokeWidth: 1.1 },
      { x1: ox, y1: dimTopY - 4, x2: ox, y2: dimTopY + 4, stroke: DIM_LINE_COLOR, strokeWidth: 1.1 },
      { x1: ox + bw, y1: dimTopY - 4, x2: ox + bw, y2: dimTopY + 4, stroke: DIM_LINE_COLOR, strokeWidth: 1.1 },
    );
    labels.push({
      x: ox + bw / 2,
      y: dimTopY - 5,
      text: wLabel,
      fontSize: 10,
      anchor: "middle",
    });

    const dimLeftX = ox - 11;
    lines.push(
      { x1: dimLeftX, y1: oy, x2: dimLeftX, y2: oy + bh, stroke: DIM_LINE_COLOR, strokeWidth: 1.1 },
      { x1: dimLeftX - 4, y1: oy, x2: dimLeftX + 4, y2: oy, stroke: DIM_LINE_COLOR, strokeWidth: 1.1 },
      { x1: dimLeftX - 4, y1: oy + bh, x2: dimLeftX + 4, y2: oy + bh, stroke: DIM_LINE_COLOR, strokeWidth: 1.1 },
    );
    labels.push({
      x: dimLeftX - 6,
      y: oy + bh / 2,
      text: hLabel,
      fontSize: 10,
      anchor: "middle",
      rotateDeg: -90,
    });
  }

  return { viewWidth, viewHeight, rects, lines, labels };
};

/**
 * Renders the computed elevation layout into standalone inline SVG markup for PDFs.
 */
export const renderDiagramSvgMarkup = (input: DiagramInput): string => {
  const layout = computeDiagramLayout(input);

  const rectEls = layout.rects
    .map(
      (r) =>
        `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="${r.fill}" stroke="${r.stroke}" stroke-width="${r.strokeWidth}" />`,
    )
    .join("");

  const lineEls = layout.lines
    .map(
      (l) =>
        `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="${l.stroke}" stroke-width="${l.strokeWidth}"${
          l.dashed ? ' stroke-dasharray="4,3"' : ""
        } />`,
    )
    .join("");

  const textEls = layout.labels
    .map((lb) => {
      const transform = lb.rotateDeg
        ? ` transform="rotate(${lb.rotateDeg} ${lb.x} ${lb.y})"`
        : "";
      return `<text x="${lb.x}" y="${lb.y}" font-size="${lb.fontSize}" font-weight="bold" fill="#2b3d4f" text-anchor="${
        lb.anchor ?? "middle"
      }" font-family="Helvetica, Arial, sans-serif"${transform}>${escapeHtml(
        lb.text,
      )}</text>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${layout.viewWidth} ${layout.viewHeight}" width="${layout.viewWidth}" height="${layout.viewHeight}">${rectEls}${lineEls}${textEls}</svg>`;
};
