import { describe, expect, it } from "vitest";
import { aggregateProjectCutList, generateItemCutList } from "../cutListEngine";
import { resolveTypologyFromItemName, TYPOLOGY_CATALOG } from "../typologyCatalog";

describe("cutListEngine & typologyCatalog", () => {
  it("resolves standard item names into matching fabrication typologies", () => {
    expect(resolveTypologyFromItemName("Sliding window (3 Track - 2 Glass + 1 Mesh)").slug).toBe(
      "sliding_18mm_3t_mesh",
    );
    expect(resolveTypologyFromItemName("27mm Domal Sliding (2 Track)").slug).toBe(
      "sliding_27mm_2t",
    );
    expect(resolveTypologyFromItemName("Door (Single Shutter (Half Glass + Half Panel))").slug).toBe(
      "door_single_half_acp",
    );
    expect(resolveTypologyFromItemName("Partition (Half Glass + Half ACP Partition)").slug).toBe(
      "partition_half_acp",
    );
    expect(TYPOLOGY_CATALOG.length).toBeGreaterThanOrEqual(20);
  });

  it("generates sliding window cut-list with mesh shutter and hardware", () => {
    const res = generateItemCutList({
      typologySlug: "sliding_18mm_3t_mesh",
      widthInches: 60,
      heightInches: 48,
      quantity: 2,
      finishColor: "Coco",
    });

    expect(res.quantity).toBe(2);
    expect(res.rawSqft).toBe(40); // 20 sqft * 2
    expect(res.aluminiumCuts.length).toBeGreaterThanOrEqual(5);
    expect(res.glassCuts).toHaveLength(1);
    expect(res.glassCuts[0].quantity).toBe(4); // 2 glass shutters * 2 units
    expect(res.panelCuts).toHaveLength(1);
    expect(res.panelCuts[0].material).toBe("Mesh");
    expect(res.panelCuts[0].quantity).toBe(2); // 1 mesh shutter * 2 units
    expect(res.sealantRunningFeet).toBe(36); // 2 * (60 + 48) * 2 / 12
  });

  it("generates door cut-list with split ACP and glass panels", () => {
    const res = generateItemCutList({
      typologySlug: "door_single_half_acp",
      widthInches: 36,
      heightInches: 84,
      quantity: 1,
      finishColor: "Black",
    });

    expect(res.glassCuts).toHaveLength(1);
    expect(res.panelCuts).toHaveLength(1);
    expect(res.panelCuts[0].material).toBe("ACP");
    expect(res.hardwareItems.some((h) => h.name.includes("Hinges"))).toBe(true);
  });

  it("aggregates cut pieces across multiple project items", () => {
    const a = generateItemCutList({
      typologySlug: "sliding_18mm_2t",
      widthInches: 60,
      heightInches: 48,
      quantity: 1,
      finishColor: "White",
    });
    const b = generateItemCutList({
      typologySlug: "sliding_18mm_2t",
      widthInches: 60,
      heightInches: 48,
      quantity: 2,
      finishColor: "White",
    });

    const summary = aggregateProjectCutList([a, b]);
    expect(summary.totalUnits).toBe(3);
    expect(summary.totalRawSqft).toBe(60);
    expect(summary.glassCuts[0].quantity).toBe(6);
    const outer60 = summary.aluminiumCuts.find(
      (c) => c.role === "Top & Bottom Track" && c.lengthInches === 60,
    );
    expect(outer60?.quantity).toBe(6);
  });

  it("rounds 58-inch height up to 60 inches (5 ft) and exposes unit vs total billable sq.ft", () => {
    const res = generateItemCutList(
      {
        typologySlug: "sliding_18mm_2t",
        widthInches: 48,
        heightInches: 58,
        quantity: 2,
      },
      { squareUpStepInches: 6, minBillableSqft: 0 },
    );

    expect(res.billableWidthInches).toBe(48);
    expect(res.billableHeightInches).toBe(60); // 60" = 5 ft
    expect(res.unitBillableSqft).toBe(20); // 4 ft * 5 ft
    expect(res.billableSqft).toBe(40); // 20 sqft * 2 units
  });
});
