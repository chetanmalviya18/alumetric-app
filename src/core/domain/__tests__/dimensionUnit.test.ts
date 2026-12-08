import { describe, expect, it } from "vitest";
import {
  applySquareUp,
  calculateAreaSqftFromInches,
  convertFromInches,
  convertToInches,
  formatDimension,
  formatDimensionForInput,
  formatInchesAsFraction,
  parseDimensionToInches,
  parseFractionInches,
} from "../dimensionUnit";

describe("dimensionUnit", () => {
  it("parses integer, decimal, pure fraction, and mixed fraction inches", () => {
    expect(parseFractionInches("48")).toBe(48);
    expect(parseFractionInches('48.5"')).toBe(48.5);
    expect(parseFractionInches("3/8")).toBe(0.375);
    expect(parseFractionInches("48 1/2")).toBe(48.5);
    expect(parseFractionInches('48-3/4"')).toBe(48.75);
    expect(parseFractionInches("")).toBeNull();
    expect(parseFractionInches("1/0")).toBeNull();
    expect(parseFractionInches("-5")).toBeNull();
    expect(parseFractionInches("abc")).toBeNull();
  });

  it("formats inches as reduced mixed fractions", () => {
    expect(formatInchesAsFraction(48.5)).toBe('48 1/2"');
    expect(formatInchesAsFraction(48.375)).toBe('48 3/8"');
    expect(formatInchesAsFraction(0.25)).toBe('1/4"');
    expect(formatInchesAsFraction(48.99)).toBe('49"');
    expect(formatInchesAsFraction(0)).toBe('0"');
    expect(formatInchesAsFraction(-2)).toBe('0"');
  });

  it("converts between inches, feet, and millimeters", () => {
    expect(convertToInches(4, "feet")).toBe(48);
    expect(convertToInches(254, "mm")).toBe(10);
    expect(convertToInches(36, "inch")).toBe(36);

    expect(convertFromInches(48, "feet")).toBe(4);
    expect(convertFromInches(10, "mm")).toBe(254);
    expect(convertFromInches(36.25, "inch")).toBe(36.25);

    expect(parseDimensionToInches("4.5", "feet")).toBe(54);
    expect(parseDimensionToInches("1270", "mm")).toBe(50);
    expect(parseDimensionToInches("bad", "mm")).toBeNull();

    expect(formatDimension(48.5, "inch")).toBe('48 1/2"');
    expect(formatDimension(48.5, "inch", false)).toBe('48.5"');
    expect(formatDimension(48, "feet")).toBe("4 ft");
    expect(formatDimension(10, "mm")).toBe("254 mm");
  });

  it("applies square-up rounding without inflating exact multiples", () => {
    expect(applySquareUp(48, 6)).toBe(48);
    expect(applySquareUp(48.1, 6)).toBe(54);
    expect(applySquareUp(37, 3)).toBe(39);
    expect(applySquareUp(48.25, 0)).toBe(48.25);
    expect(applySquareUp(0, 6)).toBe(0);
  });

  it("calculates raw and billable square footage from inches with min floor", () => {
    // 48" x 36" = 1728 sq.in = 12 sq.ft
    expect(calculateAreaSqftFromInches(48, 36)).toEqual({
      billableWidthInches: 48,
      billableHeightInches: 36,
      rawSqft: 12,
      billableSqft: 12,
    });

    // 49" x 37" with 6" square-up -> 54" x 42" = 15.75 sq.ft
    expect(calculateAreaSqftFromInches(49, 37, 0, 6)).toEqual({
      billableWidthInches: 54,
      billableHeightInches: 42,
      rawSqft: 12.59,
      billableSqft: 15.75,
    });

    // Small ventilator 12" x 12" = 1 sq.ft, min billable floor 4 sq.ft
    expect(calculateAreaSqftFromInches(12, 12, 4, 0).billableSqft).toBe(4);
    expect(calculateAreaSqftFromInches(0, 12, 4, 0).billableSqft).toBe(0);
  });

  it("formats positive inches consistently for inch, feet, and mm form inputs", () => {
    expect(formatDimensionForInput(48.5, "inch")).toBe("48 1/2");
    expect(formatDimensionForInput(48, "feet")).toBe("4");
    expect(formatDimensionForInput(10, "mm")).toBe("254");
    expect(formatDimensionForInput(0, "inch")).toBe("");
    expect(formatDimensionForInput(-5, "feet")).toBe("");
  });
});
