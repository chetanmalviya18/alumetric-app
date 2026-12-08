import { round2 } from "./invoiceCalculator";

export type DimensionUnit = "inch" | "feet" | "mm";

export const MM_PER_INCH = 25.4;
export const INCHES_PER_FOOT = 12;

export interface AreaSqftResult {
  billableWidthInches: number;
  billableHeightInches: number;
  rawSqft: number;
  billableSqft: number;
}

const gcd = (a: number, b: number): number => {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
};

/**
 * Parses decimal or fractional inch strings (e.g. "48", "48.5", "48 1/2", "48-3/8", "3/4").
 * Returns null when the input is blank, negative, malformed, or has a zero denominator.
 */
export const parseFractionInches = (input: string): number | null => {
  const cleaned = input.trim().replace(/["″]/g, "").trim();
  if (!cleaned) {
    return null;
  }

  // Plain decimal or integer
  if (/^\d+(\.\d+)?$/.test(cleaned)) {
    const value = Number(cleaned);
    return Number.isFinite(value) ? value : null;
  }

  // Pure fraction e.g. "3/8"
  const pureFraction = cleaned.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (pureFraction) {
    const num = Number(pureFraction[1]);
    const den = Number(pureFraction[2]);
    if (den <= 0 || !Number.isFinite(num) || !Number.isFinite(den)) {
      return null;
    }
    return num / den;
  }

  // Mixed whole + fraction e.g. "48 1/2" or "48-3/8"
  const mixedFraction = cleaned.match(/^(\d+)[\s-]+(\d+)\s*\/\s*(\d+)$/);
  if (mixedFraction) {
    const whole = Number(mixedFraction[1]);
    const num = Number(mixedFraction[2]);
    const den = Number(mixedFraction[3]);
    if (den <= 0 || !Number.isFinite(whole) || !Number.isFinite(num) || !Number.isFinite(den)) {
      return null;
    }
    return whole + num / den;
  }

  return null;
};

/**
 * Formats an inch measurement as a reduced mixed fraction (default 1/8" precision).
 */
export const formatInchesAsFraction = (
  inches: number,
  denominator = 8,
): string => {
  if (!Number.isFinite(inches) || inches <= 0) {
    return '0"';
  }

  const safeDenom =
    Number.isInteger(denominator) && denominator > 0 ? denominator : 8;
  const totalTicks = Math.round(inches * safeDenom);
  const whole = Math.floor(totalTicks / safeDenom);
  const remainder = totalTicks % safeDenom;

  if (remainder === 0) {
    return `${whole}"`;
  }

  const divisor = gcd(remainder, safeDenom);
  const num = remainder / divisor;
  const den = safeDenom / divisor;

  return whole > 0 ? `${whole} ${num}/${den}"` : `${num}/${den}"`;
};

/**
 * Converts a numeric value in the given unit to inches.
 */
export const convertToInches = (
  value: number,
  unit: DimensionUnit,
): number => {
  if (!Number.isFinite(value)) {
    return 0;
  }
  switch (unit) {
    case "inch":
      return value;
    case "feet":
      return value * INCHES_PER_FOOT;
    case "mm":
      return value / MM_PER_INCH;
  }
};

/**
 * Converts an inch measurement to the target display unit rounded to 2 decimals.
 */
export const convertFromInches = (
  inches: number,
  unit: DimensionUnit,
): number => {
  if (!Number.isFinite(inches)) {
    return 0;
  }
  switch (unit) {
    case "inch":
      return round2(inches);
    case "feet":
      return round2(inches / INCHES_PER_FOOT);
    case "mm":
      return round2(inches * MM_PER_INCH);
  }
};

/**
 * Parses a user-entered dimension string in the specified unit and returns inches.
 */
export const parseDimensionToInches = (
  input: string,
  unit: DimensionUnit,
): number | null => {
  if (unit === "inch") {
    return parseFractionInches(input);
  }

  const trimmed = input.trim();
  if (!trimmed || !/^\d+(\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value)) {
    return null;
  }
  return convertToInches(value, unit);
};

/**
 * Formats an inch value for display in the chosen dimension unit.
 */
export const formatDimension = (
  inches: number,
  unit: DimensionUnit,
  useFractions = true,
): string => {
  if (!Number.isFinite(inches) || inches < 0) {
    return unit === "inch" ? '0"' : unit === "feet" ? "0 ft" : "0 mm";
  }

  switch (unit) {
    case "inch":
      return useFractions
        ? formatInchesAsFraction(inches)
        : `${round2(inches)}"`;
    case "feet":
      return `${round2(inches / INCHES_PER_FOOT)} ft`;
    case "mm":
      return `${Math.round(inches * MM_PER_INCH)} mm`;
  }
};

/**
 * Formats an inch measurement as a plain numeric/fraction string suitable for form inputs.
 */
export const formatDimensionForInput = (
  inches: number,
  unit: DimensionUnit,
): string => {
  if (!Number.isFinite(inches) || inches <= 0) {
    return "";
  }

  switch (unit) {
    case "inch":
      return formatInchesAsFraction(inches).replace('"', "");
    case "feet":
      return String(round2(inches / INCHES_PER_FOOT));
    case "mm":
      return String(Math.round(inches * MM_PER_INCH));
  }
};

/**
 * Rounds an inch dimension upward to the next multiple of stepInches when stepInches > 0.
 */
export const applySquareUp = (
  inches: number,
  stepInches: number,
): number => {
  if (!Number.isFinite(inches) || inches <= 0) {
    return 0;
  }
  if (!Number.isFinite(stepInches) || stepInches <= 0) {
    return round2(inches);
  }
  const steps = Math.ceil((inches - 1e-9) / stepInches);
  return round2(steps * stepInches);
};

/**
 * Computes raw and billable square footage from width & height in inches,
 * applying optional square-up rounding and a minimum billable sq.ft floor.
 */
export const calculateAreaSqftFromInches = (
  widthInches: number,
  heightInches: number,
  minBillableSqft = 0,
  squareUpStepInches = 0,
): AreaSqftResult => {
  const safeW = Number.isFinite(widthInches) && widthInches > 0 ? widthInches : 0;
  const safeH =
    Number.isFinite(heightInches) && heightInches > 0 ? heightInches : 0;

  const rawSqft = round2((safeW * safeH) / 144);
  const billableWidthInches = applySquareUp(safeW, squareUpStepInches);
  const billableHeightInches = applySquareUp(safeH, squareUpStepInches);
  const squaredSqft = round2((billableWidthInches * billableHeightInches) / 144);
  const minFloor =
    Number.isFinite(minBillableSqft) && minBillableSqft > 0
      ? round2(minBillableSqft)
      : 0;
  const billableSqft =
    rawSqft === 0 ? 0 : Math.max(squaredSqft, minFloor);

  return {
    billableWidthInches,
    billableHeightInches,
    rawSqft,
    billableSqft,
  };
};
