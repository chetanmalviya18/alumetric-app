import { describe, expect, it } from "vitest";
import {
  isStandardParticular,
  STANDARD_PARTICULARS,
} from "../particulars";

describe("particulars", () => {
  it("exposes all 7 standard aluminium fabrication options", () => {
    expect(STANDARD_PARTICULARS).toEqual([
      "Sliding window with grill",
      "Sliding window",
      "Door",
      "Openable window",
      "Fixed window",
      "Partition",
      "Ventilator",
    ]);
  });

  it("matches standard particulars case-insensitively with trimming", () => {
    expect(isStandardParticular("Sliding window with grill")).toBe(true);
    expect(isStandardParticular("  sliding window  ")).toBe(true);
    expect(isStandardParticular("Door")).toBe(true);
    expect(isStandardParticular("Custom Glass Partition")).toBe(false);
    expect(isStandardParticular("")).toBe(false);
  });
});
