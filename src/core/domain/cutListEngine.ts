import { calculateAreaSqftFromInches } from "./dimensionUnit";
import { round2 } from "./invoiceCalculator";
import {
  getTypologyBySlug,
  TYPOLOGY_CATALOG,
  TypologyInsetRule,
  TypologySpec,
} from "./typologyCatalog";

export interface CutListInput {
  typologySlug: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
  finishColor?: string;
  includeGrill?: boolean;
  panelSplitRatio?: number;
  customInsets?: Partial<TypologyInsetRule>;
}

export interface CutListOptions {
  squareUpStepInches?: number;
  minBillableSqft?: number;
}

export interface AluminiumCutPiece {
  sectionName: string;
  role: string;
  lengthInches: number;
  quantity: number;
  finishColor: string;
}

export interface GlassCutPiece {
  label: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
  areaSqft: number;
}

export interface PanelCutPiece {
  material: "ACP" | "Mesh";
  label: string;
  widthInches: number;
  heightInches: number;
  quantity: number;
  areaSqft: number;
}

export interface HardwareEstimate {
  name: string;
  quantity: number;
  unit: string;
}

export interface ItemCutListResult {
  typologySlug: string;
  typologyTitle: string;
  widthInches: number;
  heightInches: number;
  billableWidthInches: number;
  billableHeightInches: number;
  quantity: number;
  rawSqft: number;
  unitBillableSqft: number;
  billableSqft: number;
  aluminiumCuts: AluminiumCutPiece[];
  glassCuts: GlassCutPiece[];
  panelCuts: PanelCutPiece[];
  hardwareItems: HardwareEstimate[];
  sealantRunningFeet: number;
}

export interface ProjectMaterialSummary {
  totalUnits: number;
  totalRawSqft: number;
  totalBillableSqft: number;
  totalSealantRunningFeet: number;
  aluminiumCuts: AluminiumCutPiece[];
  glassCuts: GlassCutPiece[];
  panelCuts: PanelCutPiece[];
  hardwareItems: HardwareEstimate[];
}

const clampPositive = (value: number, fallback = 1): number =>
  Number.isFinite(value) && value > 0 ? value : fallback;

const mergeInsets = (
  spec: TypologySpec,
  override?: Partial<TypologyInsetRule>,
): TypologyInsetRule => ({
  ...spec.insets,
  ...(override ?? {}),
});

/**
 * Generates an itemized aluminium cut-list, glass/ACP/mesh sheet cuts,
 * hardware estimates, and sealant running feet for a single fabrication unit type.
 */
export const generateItemCutList = (
  input: CutListInput,
  options: CutListOptions = {},
): ItemCutListResult => {
  const spec = getTypologyBySlug(input.typologySlug) ?? TYPOLOGY_CATALOG[0];
  const width = clampPositive(input.widthInches, 0);
  const height = clampPositive(input.heightInches, 0);
  const qty = Math.max(1, Math.round(clampPositive(input.quantity, 1)));
  const finishColor = (input.finishColor ?? "Anodized").trim() || "Anodized";
  const insets = mergeInsets(spec, input.customInsets);
  const splitRatio =
    input.panelSplitRatio !== undefined
      ? Math.min(1, Math.max(0, input.panelSplitRatio))
      : insets.panelSplitRatio;
  const includeGrill = input.includeGrill ?? spec.hasGrill;

  const area = calculateAreaSqftFromInches(
    width,
    height,
    options.minBillableSqft ?? 0,
    options.squareUpStepInches ?? 0,
  );

  if (width === 0 || height === 0) {
    return {
      typologySlug: spec.slug,
      typologyTitle: spec.title,
      widthInches: width,
      heightInches: height,
      billableWidthInches: 0,
      billableHeightInches: 0,
      quantity: qty,
      rawSqft: 0,
      unitBillableSqft: 0,
      billableSqft: 0,
      aluminiumCuts: [],
      glassCuts: [],
      panelCuts: [],
      hardwareItems: [],
      sealantRunningFeet: 0,
    };
  }

  const aluminiumCuts: AluminiumCutPiece[] = [];
  const glassCuts: GlassCutPiece[] = [];
  const panelCuts: PanelCutPiece[] = [];
  const hardwareItems: HardwareEstimate[] = [];

  const innerW = Math.max(1, round2(width - insets.frameDeductionInches));
  const innerH = Math.max(1, round2(height - insets.frameDeductionInches));

  if (spec.family === "sliding") {
    const shutterCount = Math.max(2, spec.shutterCount);
    const shutterW = round2(
      (innerW + insets.shutterOverlapInches * (shutterCount - 1)) /
        shutterCount,
    );
    const shutterH = innerH;

    // Outer tracks: top + bottom (width), 2 side verticals (height)
    aluminiumCuts.push(
      {
        sectionName: insets.outerSectionName,
        role: "Top & Bottom Track",
        lengthInches: round2(width),
        quantity: 2 * qty,
        finishColor,
      },
      {
        sectionName: insets.outerSectionName,
        role: "Side Outer Track",
        lengthInches: round2(height),
        quantity: 2 * qty,
        finishColor,
      },
      {
        sectionName: insets.shutterSectionName,
        role: "Shutter Top & Bearing Bottom",
        lengthInches: shutterW,
        quantity: 2 * shutterCount * qty,
        finishColor,
      },
      {
        sectionName: insets.shutterSectionName,
        role: "Shutter Handle Vertical",
        lengthInches: shutterH,
        quantity: shutterCount * qty,
        finishColor,
      },
      {
        sectionName: insets.interlockSectionName,
        role: "Shutter Interlock Vertical",
        lengthInches: shutterH,
        quantity: shutterCount * qty,
        finishColor,
      },
    );

    const glassW = Math.max(1, round2(shutterW - insets.glassWidthDeductionInches));
    const glassH = Math.max(
      1,
      round2(shutterH - insets.glassHeightDeductionInches),
    );
    const paneSqft = round2((glassW * glassH) / 144);

    if (spec.glassShutterCount > 0) {
      glassCuts.push({
        label: "Sliding Glass Pane",
        widthInches: glassW,
        heightInches: glassH,
        quantity: spec.glassShutterCount * qty,
        areaSqft: round2(paneSqft * spec.glassShutterCount * qty),
      });
    }

    if (spec.meshShutterCount > 0) {
      panelCuts.push({
        material: "Mesh",
        label: "Mosquito Mesh Shutter",
        widthInches: glassW,
        heightInches: glassH,
        quantity: spec.meshShutterCount * qty,
        areaSqft: round2(paneSqft * spec.meshShutterCount * qty),
      });
    }

    if (includeGrill) {
      const grillRowCount = Math.max(2, Math.floor(height / 6));
      aluminiumCuts.push({
        sectionName: insets.beadingSectionName,
        role: "Safety Grill Horizontal Bar",
        lengthInches: innerW,
        quantity: grillRowCount * qty,
        finishColor,
      });
    }

    hardwareItems.push(
      { name: "Sliding Bearing / Roller", quantity: 2 * shutterCount * qty, unit: "pcs" },
      { name: "Sliding Touch / Star Lock", quantity: 2 * qty, unit: "pcs" },
      {
        name: "Wool Pile",
        quantity: round2(((4 * shutterH + 4 * shutterW) * shutterCount * qty) / 24),
        unit: "ft",
      },
      {
        name: "Glazing Rubber Gasket",
        quantity: round2((2 * (glassW + glassH) * shutterCount * qty) / 12),
        unit: "ft",
      },
    );
  } else if (spec.family === "door") {
    const leafCount = Math.max(1, spec.shutterCount);
    const leafW = round2(innerW / leafCount);
    const leafH = round2(Math.max(1, height - insets.frameDeductionInches / 2));

    // Outer door frame: 1 header + 2 verticals
    aluminiumCuts.push(
      {
        sectionName: insets.outerSectionName,
        role: "Door Frame Header",
        lengthInches: round2(width),
        quantity: 1 * qty,
        finishColor,
      },
      {
        sectionName: insets.outerSectionName,
        role: "Door Frame Verticals",
        lengthInches: round2(height),
        quantity: 2 * qty,
        finishColor,
      },
      {
        sectionName: insets.shutterSectionName,
        role: "Door Leaf Vertical Stiles",
        lengthInches: leafH,
        quantity: 2 * leafCount * qty,
        finishColor,
      },
      {
        sectionName: insets.shutterSectionName,
        role: "Door Leaf Top & Bottom Rails",
        lengthInches: leafW,
        quantity: 2 * leafCount * qty,
        finishColor,
      },
    );

    if (splitRatio > 0 && splitRatio < 1) {
      aluminiumCuts.push({
        sectionName: insets.interlockSectionName,
        role: "Door Mid Lock Rail",
        lengthInches: leafW,
        quantity: leafCount * qty,
        finishColor,
      });
    }

    const infillW = Math.max(1, round2(leafW - insets.glassWidthDeductionInches));
    const usableH = Math.max(1, round2(leafH - insets.glassHeightDeductionInches));

    if (splitRatio >= 1) {
      const acpSqft = round2((infillW * usableH) / 144);
      panelCuts.push({
        material: "ACP",
        label: "Full Door ACP Panel",
        widthInches: infillW,
        heightInches: usableH,
        quantity: leafCount * qty,
        areaSqft: round2(acpSqft * leafCount * qty),
      });
    } else if (splitRatio > 0) {
      const lowerH = round2(usableH * splitRatio);
      const upperH = round2(usableH - lowerH);
      panelCuts.push({
        material: "ACP",
        label: "Lower Door ACP Panel",
        widthInches: infillW,
        heightInches: lowerH,
        quantity: leafCount * qty,
        areaSqft: round2(((infillW * lowerH) / 144) * leafCount * qty),
      });
      glassCuts.push({
        label: "Upper Door Glass Pane",
        widthInches: infillW,
        heightInches: upperH,
        quantity: leafCount * qty,
        areaSqft: round2(((infillW * upperH) / 144) * leafCount * qty),
      });
    } else {
      glassCuts.push({
        label: "Full Door Glass Pane",
        widthInches: infillW,
        heightInches: usableH,
        quantity: leafCount * qty,
        areaSqft: round2(((infillW * usableH) / 144) * leafCount * qty),
      });
    }

    hardwareItems.push(
      { name: "Door Hinges", quantity: 3 * leafCount * qty, unit: "pcs" },
      { name: "Mortise Lock & Handle Set", quantity: 1 * qty, unit: "set" },
      { name: "Tower Bolt", quantity: (leafCount > 1 ? 2 : 1) * qty, unit: "pcs" },
    );
  } else {
    // Casement, Fixed, Partition, Ventilator
    const panels = Math.max(1, spec.shutterCount);
    const panelW = round2(innerW / panels);

    aluminiumCuts.push(
      {
        sectionName: insets.outerSectionName,
        role: "Outer Top & Bottom Frame",
        lengthInches: round2(width),
        quantity: 2 * qty,
        finishColor,
      },
      {
        sectionName: insets.outerSectionName,
        role: "Outer Side Frame",
        lengthInches: round2(height),
        quantity: 2 * qty,
        finishColor,
      },
    );

    if (panels > 1) {
      aluminiumCuts.push({
        sectionName: insets.interlockSectionName,
        role: "Intermediate Vertical Mullion",
        lengthInches: innerH,
        quantity: (panels - 1) * qty,
        finishColor,
      });
    }

    if (spec.family === "casement") {
      aluminiumCuts.push(
        {
          sectionName: insets.shutterSectionName,
          role: "Casement Shutter Top & Bottom",
          lengthInches: panelW,
          quantity: 2 * panels * qty,
          finishColor,
        },
        {
          sectionName: insets.shutterSectionName,
          role: "Casement Shutter Verticals",
          lengthInches: innerH,
          quantity: 2 * panels * qty,
          finishColor,
        },
      );
      hardwareItems.push(
        { name: "Friction Stay / Hinges", quantity: 2 * panels * qty, unit: "pcs" },
        { name: "Casement Cockspur Handle", quantity: panels * qty, unit: "pcs" },
      );
    }

    const infillW = Math.max(1, round2(panelW - insets.glassWidthDeductionInches));
    const infillH = Math.max(1, round2(innerH - insets.glassHeightDeductionInches));

    if (spec.family === "ventilator" && spec.meshShutterCount > 0) {
      panelCuts.push({
        material: "Mesh",
        label: "Ventilator Mosquito Mesh",
        widthInches: infillW,
        heightInches: infillH,
        quantity: panels * qty,
        areaSqft: round2(((infillW * infillH) / 144) * panels * qty),
      });
    } else if (splitRatio > 0 && splitRatio < 1) {
      aluminiumCuts.push({
        sectionName: insets.interlockSectionName,
        role: "Mid Horizontal Transom",
        lengthInches: innerW,
        quantity: 1 * qty,
        finishColor,
      });
      const lowerH = round2(infillH * splitRatio);
      const upperH = round2(infillH - lowerH);
      panelCuts.push({
        material: "ACP",
        label: "Lower ACP / Board Panel",
        widthInches: infillW,
        heightInches: lowerH,
        quantity: panels * qty,
        areaSqft: round2(((infillW * lowerH) / 144) * panels * qty),
      });
      glassCuts.push({
        label: "Upper Glass Pane",
        widthInches: infillW,
        heightInches: upperH,
        quantity: panels * qty,
        areaSqft: round2(((infillW * upperH) / 144) * panels * qty),
      });
    } else if (spec.hasGlass) {
      glassCuts.push({
        label:
          spec.family === "ventilator"
            ? "Louver / Ventilator Glass"
            : "Fixed / Casement Glass",
        widthInches: infillW,
        heightInches: infillH,
        quantity: panels * qty,
        areaSqft: round2(((infillW * infillH) / 144) * panels * qty),
      });
    }
  }

  const sealantRunningFeet = round2((2 * (width + height) * qty) / 12);

  return {
    typologySlug: spec.slug,
    typologyTitle: spec.title,
    widthInches: round2(width),
    heightInches: round2(height),
    billableWidthInches: area.billableWidthInches,
    billableHeightInches: area.billableHeightInches,
    quantity: qty,
    rawSqft: round2(area.rawSqft * qty),
    unitBillableSqft: area.billableSqft,
    billableSqft: round2(area.billableSqft * qty),
    aluminiumCuts,
    glassCuts,
    panelCuts,
    hardwareItems,
    sealantRunningFeet,
  };
};

/**
 * Aggregates cut pieces, glass, ACP/mesh panels, hardware, and sealant across multiple items.
 */
export const aggregateProjectCutList = (
  results: ItemCutListResult[],
): ProjectMaterialSummary => {
  const aluMap = new Map<string, AluminiumCutPiece>();
  const glassMap = new Map<string, GlassCutPiece>();
  const panelMap = new Map<string, PanelCutPiece>();
  const hwMap = new Map<string, HardwareEstimate>();

  let totalUnits = 0;
  let totalRawSqft = 0;
  let totalBillableSqft = 0;
  let totalSealantRunningFeet = 0;

  for (const res of results) {
    totalUnits += res.quantity;
    totalRawSqft = round2(totalRawSqft + res.rawSqft);
    totalBillableSqft = round2(totalBillableSqft + res.billableSqft);
    totalSealantRunningFeet = round2(
      totalSealantRunningFeet + res.sealantRunningFeet,
    );

    for (const cut of res.aluminiumCuts) {
      const key = `${cut.sectionName}::${cut.finishColor}::${cut.lengthInches}`;
      const existing = aluMap.get(key);
      if (existing) {
        existing.quantity += cut.quantity;
      } else {
        aluMap.set(key, { ...cut });
      }
    }

    for (const g of res.glassCuts) {
      const key = `${g.label}::${g.widthInches}x${g.heightInches}`;
      const existing = glassMap.get(key);
      if (existing) {
        existing.quantity += g.quantity;
        existing.areaSqft = round2(existing.areaSqft + g.areaSqft);
      } else {
        glassMap.set(key, { ...g });
      }
    }

    for (const p of res.panelCuts) {
      const key = `${p.material}::${p.label}::${p.widthInches}x${p.heightInches}`;
      const existing = panelMap.get(key);
      if (existing) {
        existing.quantity += p.quantity;
        existing.areaSqft = round2(existing.areaSqft + p.areaSqft);
      } else {
        panelMap.set(key, { ...p });
      }
    }

    for (const hw of res.hardwareItems) {
      const key = `${hw.name}::${hw.unit}`;
      const existing = hwMap.get(key);
      if (existing) {
        existing.quantity = round2(existing.quantity + hw.quantity);
      } else {
        hwMap.set(key, { ...hw });
      }
    }
  }

  return {
    totalUnits,
    totalRawSqft,
    totalBillableSqft,
    totalSealantRunningFeet,
    aluminiumCuts: Array.from(aluMap.values()).sort((a, b) =>
      a.sectionName.localeCompare(b.sectionName) ||
      b.lengthInches - a.lengthInches,
    ),
    glassCuts: Array.from(glassMap.values()),
    panelCuts: Array.from(panelMap.values()),
    hardwareItems: Array.from(hwMap.values()),
  };
};
