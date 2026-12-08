import { describe, expect, it } from "vitest";
import {
  optimizeAcpSheetLayout,
  optimizeBarNesting,
  optimizeJaliRollLayout,
} from "../nestingEngine";

describe("nestingEngine", () => {
  it("optimizes 1D bar cuts using shop stock first and calculates reusable offcuts", () => {
    const result = optimizeBarNesting(
      [
        {
          sectionName: "18mm 2-Track Outer",
          finishColor: "White",
          lengthInches: 60,
          quantity: 3,
        },
        {
          sectionName: "18mm 2-Track Outer",
          finishColor: "White",
          lengthInches: 48,
          quantity: 2,
        },
      ],
      {
        stockLengthInches: 192, // 16 ft
        kerfMm: 4,
        reusableThresholdInches: 12,
        availableStock: [
          {
            id: "stk-1",
            sectionName: "18mm 2-Track Outer",
            finishColor: "White",
            lengthInches: 65,
            quantity: 1,
            isOffcut: true,
          },
        ],
      },
    );

    expect(result).toHaveLength(1);
    const summary = result[0];
    expect(summary.inventoryBarsUsed).toBe(1);
    expect(summary.newBarsToPurchase).toBe(2);
    expect(summary.unplacedCuts).toHaveLength(0);
    expect(summary.utilizationPercent).toBeGreaterThan(60);
    expect(summary.reusableOffcuts.length).toBeGreaterThanOrEqual(1);
  });

  it("reports cuts exceeding standard bar length in unplacedCuts", () => {
    const result = optimizeBarNesting(
      [
        {
          sectionName: "Heavy Mullion",
          finishColor: "Black",
          lengthInches: 210,
          quantity: 1,
        },
      ],
      { stockLengthInches: 192 },
    );

    expect(result[0].newBarsToPurchase).toBe(0);
    expect(result[0].unplacedCuts).toHaveLength(1);
  });

  it("packs ACP panels onto 4x8 ft sheets with rotation", () => {
    const plan = optimizeAcpSheetLayout([
      { label: "Door Lower ACP", widthInches: 40, heightInches: 22, quantity: 4 },
      { label: "Partition ACP", widthInches: 40, heightInches: 24, quantity: 2 },
    ]);

    expect(plan.sheetsRequired).toBe(2);
    expect(plan.placements).toHaveLength(6);
    expect(plan.unplacedPieces).toHaveLength(0);
    expect(plan.utilizationPercent).toBeGreaterThan(55);
  });

  it("plans mosquito mesh strips along a 48-inch roll", () => {
    const plan = optimizeJaliRollLayout([
      { label: "Mesh Shutter", widthInches: 20, heightInches: 44, quantity: 4 },
    ]);

    expect(plan.totalLinearFeet).toBeGreaterThan(0);
    expect(plan.rollsRequired).toBe(1);
    expect(plan.placements).toHaveLength(4);
    expect(plan.unplacedPieces).toHaveLength(0);
  });
});
