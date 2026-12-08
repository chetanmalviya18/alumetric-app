import { MM_PER_INCH } from "./dimensionUnit";
import { round2 } from "./invoiceCalculator";

export interface NestingCutRequirement {
  sectionName: string;
  finishColor: string;
  lengthInches: number;
  quantity: number;
  label?: string;
}

export interface ShopStockCandidate {
  id: string;
  sectionName: string;
  finishColor: string;
  lengthInches: number;
  quantity: number;
  isOffcut?: boolean;
}

export interface BarCutSegment {
  cutLengthInches: number;
  kerfInches: number;
  label?: string;
}

export interface BarCutPlan {
  barIndex: number;
  source: "INVENTORY" | "NEW_STOCK";
  stockPieceId?: string;
  sectionName: string;
  finishColor: string;
  stockLengthInches: number;
  segments: BarCutSegment[];
  usedInches: number;
  wasteInches: number;
  reusableOffcutInches: number;
}

export interface OffcutSuggestion {
  sectionName: string;
  finishColor: string;
  lengthInches: number;
  sourceBarIndex: number;
}

export interface UnplacedCut {
  sectionName: string;
  finishColor: string;
  lengthInches: number;
  reason: string;
}

export interface SectionNestingSummary {
  sectionName: string;
  finishColor: string;
  stockLengthInches: number;
  kerfInches: number;
  totalRequiredInches: number;
  inventoryBarsUsed: number;
  newBarsToPurchase: number;
  totalWasteInches: number;
  utilizationPercent: number;
  barPlans: BarCutPlan[];
  reusableOffcuts: OffcutSuggestion[];
  unplacedCuts: UnplacedCut[];
}

export interface BarNestingOptions {
  stockLengthInches?: number;
  kerfMm?: number;
  reusableThresholdInches?: number;
  availableStock?: ShopStockCandidate[];
  matchFinishColor?: boolean;
}

interface WorkingBar {
  source: "INVENTORY" | "NEW_STOCK";
  stockPieceId?: string;
  stockLengthInches: number;
  remainingInches: number;
  segments: BarCutSegment[];
}

/**
 * Optimizes 1D bar cutting across aluminium sections using Best-Fit on existing
 * shop stock followed by First-Fit Decreasing (FFD) on new standard stock bars.
 */
export const optimizeBarNesting = (
  cuts: NestingCutRequirement[],
  options: BarNestingOptions = {},
): SectionNestingSummary[] => {
  const stockLengthInches =
    options.stockLengthInches && options.stockLengthInches > 0
      ? round2(options.stockLengthInches)
      : 192; // 16 ft default
  const kerfInches =
    options.kerfMm !== undefined && options.kerfMm >= 0
      ? round2(options.kerfMm / MM_PER_INCH)
      : round2(4 / MM_PER_INCH);
  const reusableThreshold =
    options.reusableThresholdInches !== undefined &&
    options.reusableThresholdInches > 0
      ? options.reusableThresholdInches
      : 12;
  const matchFinishColor = options.matchFinishColor ?? true;

  // Group cuts by (sectionName, finishColor)
  const grouped = new Map<
    string,
    { sectionName: string; finishColor: string; lengths: { len: number; label?: string }[] }
  >();

  for (const req of cuts) {
    const qty = Math.max(0, Math.round(req.quantity));
    if (qty <= 0 || !Number.isFinite(req.lengthInches) || req.lengthInches <= 0) {
      continue;
    }
    const finish = (req.finishColor || "Anodized").trim();
    const key = `${req.sectionName}::${finish}`;
    let entry = grouped.get(key);
    if (!entry) {
      entry = { sectionName: req.sectionName, finishColor: finish, lengths: [] };
      grouped.set(key, entry);
    }
    for (let i = 0; i < qty; i++) {
      entry.lengths.push({ len: round2(req.lengthInches), label: req.label });
    }
  }

  // Expand available inventory units into mutable pool
  const inventoryPool: {
    id: string;
    sectionName: string;
    finishColor: string;
    lengthInches: number;
    used: boolean;
  }[] = [];

  for (const stock of options.availableStock ?? []) {
    const qty = Math.max(0, Math.round(stock.quantity));
    for (let i = 0; i < qty; i++) {
      inventoryPool.push({
        id: stock.id,
        sectionName: stock.sectionName,
        finishColor: stock.finishColor.trim(),
        lengthInches: round2(stock.lengthInches),
        used: false,
      });
    }
  }

  const summaries: SectionNestingSummary[] = [];

  for (const group of grouped.values()) {
    // Sort cuts descending for FFD
    const sortedCuts = [...group.lengths].sort((a, b) => b.len - a.len);
    const activeBars: WorkingBar[] = [];
    const unplacedCuts: UnplacedCut[] = [];

    for (const cut of sortedCuts) {
      // 1. Try existing active bars first (First-Fit)
      let placed = false;
      for (const bar of activeBars) {
        const neededWithKerf =
          bar.segments.length > 0 ? cut.len + kerfInches : cut.len;
        if (bar.remainingInches + 1e-6 >= neededWithKerf) {
          const appliedKerf = bar.segments.length > 0 ? kerfInches : 0;
          bar.segments.push({
            cutLengthInches: cut.len,
            kerfInches: appliedKerf,
            label: cut.label,
          });
          bar.remainingInches = round2(
            Math.max(0, bar.remainingInches - neededWithKerf),
          );
          placed = true;
          break;
        }
      }

      if (placed) {
        continue;
      }

      // 2. Try matching an unused shop-stock piece (Best-Fit shortest piece that fits)
      const matchingCandidates = inventoryPool
        .filter(
          (cand) =>
            !cand.used &&
            cand.sectionName.toLowerCase() === group.sectionName.toLowerCase() &&
            (!matchFinishColor ||
              cand.finishColor.toLowerCase() ===
                group.finishColor.toLowerCase()) &&
            cand.lengthInches + 1e-6 >= cut.len,
        )
        .sort((a, b) => a.lengthInches - b.lengthInches);

      if (matchingCandidates.length > 0) {
        const chosen = matchingCandidates[0];
        chosen.used = true;
        activeBars.push({
          source: "INVENTORY",
          stockPieceId: chosen.id,
          stockLengthInches: chosen.lengthInches,
          remainingInches: round2(Math.max(0, chosen.lengthInches - cut.len)),
          segments: [
            { cutLengthInches: cut.len, kerfInches: 0, label: cut.label },
          ],
        });
        continue;
      }

      // 3. Open a new standard stock bar if cut fits
      if (cut.len <= stockLengthInches + 1e-6) {
        activeBars.push({
          source: "NEW_STOCK",
          stockLengthInches,
          remainingInches: round2(Math.max(0, stockLengthInches - cut.len)),
          segments: [
            { cutLengthInches: cut.len, kerfInches: 0, label: cut.label },
          ],
        });
      } else {
        unplacedCuts.push({
          sectionName: group.sectionName,
          finishColor: group.finishColor,
          lengthInches: cut.len,
          reason: `Cut (${cut.len}") exceeds stock bar length (${stockLengthInches}").`,
        });
      }
    }

    let totalRequiredInches = 0;
    let totalStockAllocatedInches = 0;
    let totalWasteInches = 0;
    let inventoryBarsUsed = 0;
    let newBarsToPurchase = 0;
    const reusableOffcuts: OffcutSuggestion[] = [];

    const barPlans: BarCutPlan[] = activeBars.map((bar, idx) => {
      const barIndex = idx + 1;
      const usedInches = round2(bar.stockLengthInches - bar.remainingInches);
      const wasteInches = round2(bar.remainingInches);
      const reusableOffcutInches =
        wasteInches >= reusableThreshold ? wasteInches : 0;

      if (bar.source === "INVENTORY") {
        inventoryBarsUsed++;
      } else {
        newBarsToPurchase++;
      }

      totalStockAllocatedInches = round2(
        totalStockAllocatedInches + bar.stockLengthInches,
      );
      totalWasteInches = round2(totalWasteInches + wasteInches);
      totalRequiredInches = round2(
        totalRequiredInches +
          bar.segments.reduce((s, seg) => s + seg.cutLengthInches, 0),
      );

      if (reusableOffcutInches > 0) {
        reusableOffcuts.push({
          sectionName: group.sectionName,
          finishColor: group.finishColor,
          lengthInches: reusableOffcutInches,
          sourceBarIndex: barIndex,
        });
      }

      return {
        barIndex,
        source: bar.source,
        stockPieceId: bar.stockPieceId,
        sectionName: group.sectionName,
        finishColor: group.finishColor,
        stockLengthInches: bar.stockLengthInches,
        segments: bar.segments,
        usedInches,
        wasteInches,
        reusableOffcutInches,
      };
    });

    const utilizationPercent =
      totalStockAllocatedInches > 0
        ? round2((totalRequiredInches / totalStockAllocatedInches) * 100)
        : 0;

    summaries.push({
      sectionName: group.sectionName,
      finishColor: group.finishColor,
      stockLengthInches,
      kerfInches,
      totalRequiredInches,
      inventoryBarsUsed,
      newBarsToPurchase,
      totalWasteInches,
      utilizationPercent,
      barPlans,
      reusableOffcuts,
      unplacedCuts,
    });
  }

  return summaries.sort((a, b) => a.sectionName.localeCompare(b.sectionName));
};

// ---------------- 2D ACP Sheet Planner ----------------

export interface SheetCutRequirement {
  label: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
}

export interface AcpPlacement {
  sheetIndex: number;
  label: string;
  xInches: number;
  yInches: number;
  widthInches: number;
  heightInches: number;
  rotated: boolean;
}

export interface AcpSheetPlan {
  sheetWidthInches: number;
  sheetHeightInches: number;
  sheetsRequired: number;
  placements: AcpPlacement[];
  utilizationPercent: number;
  unplacedPieces: { label: string; widthInches: number; heightInches: number }[];
}

interface Shelf {
  y: number;
  height: number;
  cursorX: number;
}

/**
 * Packs rectangular ACP/board cut pieces onto standard sheets (default 48" × 96" / 4×8 ft)
 * using a shelf-packing heuristic with optional 90-degree rotation.
 */
export const optimizeAcpSheetLayout = (
  pieces: SheetCutRequirement[],
  options: {
    sheetWidthInches?: number;
    sheetHeightInches?: number;
    kerfInches?: number;
    allowRotation?: boolean;
  } = {},
): AcpSheetPlan => {
  const sheetW = options.sheetWidthInches && options.sheetWidthInches > 0 ? options.sheetWidthInches : 48;
  const sheetH = options.sheetHeightInches && options.sheetHeightInches > 0 ? options.sheetHeightInches : 96;
  const kerf = options.kerfInches !== undefined && options.kerfInches >= 0 ? options.kerfInches : 0.16;
  const allowRotation = options.allowRotation ?? true;

  const expanded: { label: string; w: number; h: number }[] = [];
  for (const p of pieces) {
    const qty = Math.max(0, Math.round(p.quantity));
    for (let i = 0; i < qty; i++) {
      if (p.widthInches > 0 && p.heightInches > 0) {
        expanded.push({
          label: p.label,
          w: round2(p.widthInches),
          h: round2(p.heightInches),
        });
      }
    }
  }

  expanded.sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h);

  const sheets: { shelves: Shelf[] }[] = [];
  const placements: AcpPlacement[] = [];
  const unplacedPieces: { label: string; widthInches: number; heightInches: number }[] = [];

  for (const item of expanded) {
    const orientations: { w: number; h: number; rotated: boolean }[] = [];
    if (item.w <= sheetW && item.h <= sheetH) {
      orientations.push({ w: item.w, h: item.h, rotated: false });
    }
    if (allowRotation && item.h <= sheetW && item.w <= sheetH && item.w !== item.h) {
      orientations.push({ w: item.h, h: item.w, rotated: true });
    }

    if (orientations.length === 0) {
      unplacedPieces.push({
        label: item.label,
        widthInches: item.w,
        heightInches: item.h,
      });
      continue;
    }

    // Pick orientation that minimizes height when opening a new shelf
    orientations.sort((a, b) => a.h - b.h);
    let placed = false;

    for (let sIdx = 0; sIdx < sheets.length && !placed; sIdx++) {
      const sheet = sheets[sIdx];
      for (const shelf of sheet.shelves) {
        for (const ori of orientations) {
          const xNeeded = shelf.cursorX > 0 ? shelf.cursorX + kerf + ori.w : ori.w;
          if (xNeeded <= sheetW + 1e-6 && ori.h <= shelf.height + 1e-6) {
            const xPos = shelf.cursorX > 0 ? round2(shelf.cursorX + kerf) : 0;
            placements.push({
              sheetIndex: sIdx + 1,
              label: item.label,
              xInches: xPos,
              yInches: round2(shelf.y),
              widthInches: ori.w,
              heightInches: ori.h,
              rotated: ori.rotated,
            });
            shelf.cursorX = round2(xPos + ori.w);
            placed = true;
            break;
          }
        }
        if (placed) break;
      }

      if (!placed) {
        const lastShelf = sheet.shelves[sheet.shelves.length - 1];
        const nextY = lastShelf ? round2(lastShelf.y + lastShelf.height + kerf) : 0;
        const best = orientations.find((o) => nextY + o.h <= sheetH + 1e-6);
        if (best) {
          sheet.shelves.push({ y: nextY, height: best.h, cursorX: best.w });
          placements.push({
            sheetIndex: sIdx + 1,
            label: item.label,
            xInches: 0,
            yInches: nextY,
            widthInches: best.w,
            heightInches: best.h,
            rotated: best.rotated,
          });
          placed = true;
        }
      }
    }

    if (!placed) {
      const best = orientations[0];
      sheets.push({ shelves: [{ y: 0, height: best.h, cursorX: best.w }] });
      placements.push({
        sheetIndex: sheets.length,
        label: item.label,
        xInches: 0,
        yInches: 0,
        widthInches: best.w,
        heightInches: best.h,
        rotated: best.rotated,
      });
    }
  }

  const usedArea = placements.reduce(
    (sum, p) => sum + p.widthInches * p.heightInches,
    0,
  );
  const totalSheetArea = sheets.length * sheetW * sheetH;

  return {
    sheetWidthInches: sheetW,
    sheetHeightInches: sheetH,
    sheetsRequired: sheets.length,
    placements,
    utilizationPercent:
      totalSheetArea > 0 ? round2((usedArea / totalSheetArea) * 100) : 0,
    unplacedPieces,
  };
};

// ---------------- Jali / Mosquito Mesh Roll Planner ----------------

export interface JaliPlacement {
  label: string;
  stripLengthInches: number;
  stripWidthInches: number;
  rotated: boolean;
}

export interface JaliRollPlan {
  rollWidthInches: number;
  totalLinearInches: number;
  totalLinearFeet: number;
  rollsRequired: number;
  placements: JaliPlacement[];
  unplacedPieces: { label: string; widthInches: number; heightInches: number }[];
}

/**
 * Plans mosquito-mesh / jali roll consumption along a fixed roll width (default 48").
 */
export const optimizeJaliRollLayout = (
  pieces: SheetCutRequirement[],
  options: { rollWidthInches?: number; rollLengthFeet?: number } = {},
): JaliRollPlan => {
  const rollW = options.rollWidthInches && options.rollWidthInches > 0 ? options.rollWidthInches : 48;
  const rollLenFt = options.rollLengthFeet && options.rollLengthFeet > 0 ? options.rollLengthFeet : 50;

  const placements: JaliPlacement[] = [];
  const unplacedPieces: { label: string; widthInches: number; heightInches: number }[] = [];

  // Pack strips along roll length; if both orientations fit rollW, pick one with shorter linear advance
  let totalLinearInches = 0;
  let currentRowUsedWidth = 0;
  let currentRowLength = 0;

  const expanded: { label: string; w: number; h: number }[] = [];
  for (const p of pieces) {
    const qty = Math.max(0, Math.round(p.quantity));
    for (let i = 0; i < qty; i++) {
      if (p.widthInches > 0 && p.heightInches > 0) {
        expanded.push({ label: p.label, w: round2(p.widthInches), h: round2(p.heightInches) });
      }
    }
  }
  expanded.sort((a, b) => b.h - a.h);

  for (const item of expanded) {
    const candidates: { across: number; along: number; rotated: boolean }[] = [];
    if (item.w <= rollW) candidates.push({ across: item.w, along: item.h, rotated: false });
    if (item.h <= rollW && item.h !== item.w) {
      candidates.push({ across: item.h, along: item.w, rotated: true });
    }

    if (candidates.length === 0) {
      unplacedPieces.push({ label: item.label, widthInches: item.w, heightInches: item.h });
      continue;
    }

    // Prefer fitting into current row across the roll width first
    const fitsCurrentRow = candidates.find(
      (c) => currentRowUsedWidth > 0 && currentRowUsedWidth + c.across <= rollW + 1e-6 && c.along <= currentRowLength + 1e-6,
    );

    if (fitsCurrentRow) {
      currentRowUsedWidth = round2(currentRowUsedWidth + fitsCurrentRow.across);
      placements.push({
        label: item.label,
        stripWidthInches: fitsCurrentRow.across,
        stripLengthInches: fitsCurrentRow.along,
        rotated: fitsCurrentRow.rotated,
      });
    } else {
      // Flush previous row and start a new row preferring minimal linear advance
      totalLinearInches = round2(totalLinearInches + currentRowLength);
      candidates.sort((a, b) => a.along - b.along);
      const chosen = candidates[0];
      currentRowUsedWidth = chosen.across;
      currentRowLength = chosen.along;
      placements.push({
        label: item.label,
        stripWidthInches: chosen.across,
        stripLengthInches: chosen.along,
        rotated: chosen.rotated,
      });
    }
  }

  totalLinearInches = round2(totalLinearInches + currentRowLength);
  const totalLinearFeet = round2(totalLinearInches / 12);
  const rollsRequired =
    totalLinearFeet > 0 ? Math.ceil(totalLinearFeet / rollLenFt) : 0;

  return {
    rollWidthInches: rollW,
    totalLinearInches,
    totalLinearFeet,
    rollsRequired,
    placements,
    unplacedPieces,
  };
};
