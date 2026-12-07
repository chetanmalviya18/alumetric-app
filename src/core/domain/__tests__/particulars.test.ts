import { describe, expect, it } from "vitest";
import {
  formatParticularName,
  getSubParticularOptions,
  isStandardParticular,
  PARTICULAR_SUB_OPTIONS,
  parseParticularName,
  STANDARD_PARTICULARS,
} from "../particulars";

describe("particulars", () => {
  it("exposes all 7 standard aluminium fabrication options with sub-options", () => {
    expect(STANDARD_PARTICULARS).toEqual([
      "Sliding window with grill",
      "Sliding window",
      "Door",
      "Openable window",
      "Fixed window",
      "Partition",
      "Ventilator",
    ]);

    for (const particular of STANDARD_PARTICULARS) {
      expect(PARTICULAR_SUB_OPTIONS[particular].length).toBeGreaterThanOrEqual(
        4,
      );
    }
  });

  it("matches standard particulars and returns sub-options case-insensitively", () => {
    expect(isStandardParticular("Sliding window with grill")).toBe(true);
    expect(isStandardParticular("  sliding window  ")).toBe(true);
    expect(isStandardParticular("Custom Glass Partition")).toBe(false);
    expect(isStandardParticular("")).toBe(false);

    expect(getSubParticularOptions("  sliding window ")).toContain(
      "3 Track - 2 Glass + 1 Mesh",
    );
    expect(getSubParticularOptions("Custom Item")).toEqual([]);
  });

  it("formats and parses combined particular + sub-type names cleanly", () => {
    expect(formatParticularName("Sliding window")).toBe("Sliding window");
    expect(
      formatParticularName("Sliding window", "3 Track - 2 Glass + 1 Mesh"),
    ).toBe("Sliding window (3 Track - 2 Glass + 1 Mesh)");
    expect(formatParticularName("")).toBe("");

    const nested = formatParticularName("Door", "Single Shutter (Full Glass)");
    expect(nested).toBe("Door (Single Shutter (Full Glass))");
    expect(parseParticularName(nested)).toEqual({
      particular: "Door",
      subType: "Single Shutter (Full Glass)",
      isCustomParticular: false,
      isCustomSubType: false,
    });

    expect(parseParticularName("Sliding window (Custom Track)")).toEqual({
      particular: "Sliding window",
      subType: "Custom Track",
      isCustomParticular: false,
      isCustomSubType: true,
    });

    expect(parseParticularName("Special Glass Canopy")).toEqual({
      particular: "Special Glass Canopy",
      subType: "",
      isCustomParticular: true,
      isCustomSubType: false,
    });
  });
});
