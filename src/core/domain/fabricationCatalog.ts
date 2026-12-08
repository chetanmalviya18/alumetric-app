import { formatParticularName } from "./particulars";
import {
  GasketType,
  InvoiceItemSpecification,
  ItemHardwareSpec,
} from "./types";

export const COLOR_OPTIONS = [
  "White",
  "Coco",
  "Grey",
  "Black",
  "Champagne",
  "Natural Silver (Anodized)",
  "Wood Finish",
] as const;

export const PIPE_DETAIL_OPTIONS = [
  "40mm Handle",
  "50mm Section",
  "25mm × 50mm Pipe",
  "38mm × 38mm Pipe",
  "63mm × 38mm Heavy Section",
  "18mm Slim Section",
] as const;

export const BEARING_OPTIONS = [
  "Standard Bearing",
  "Heavy Duty Bearing",
  "Nylon Roller",
  "None",
] as const;

export const LOCK_OPTIONS = [
  "Star Lock",
  "Touch Lock",
  "Domal Lock",
  "Mortise Lock",
  "None",
] as const;

export const GASKET_OPTIONS: readonly GasketType[] = ["EPDM", "Nylon", "None"];

export const FLOOR_LOCATION_OPTIONS = [
  "Ground Floor",
  "First Floor",
  "Second Floor",
  "Third Floor",
  "Terrace",
] as const;

export const ROOM_LOCATION_OPTIONS = [
  "Bedroom",
  "Hall",
  "Kitchen",
  "Office",
  "Bathroom",
  "Balcony",
  "Main Entrance",
] as const;

/**
 * Returns a fresh default specification object for the multi-stage item wizard,
 * applying optional shop hardware defaults.
 */
export const createDefaultItemSpec = (
  hardwareDefaults?: Partial<ItemHardwareSpec>,
): InvoiceItemSpecification => ({
  itemType: "",
  category: "",
  color: "",
  pipeDetail: "",
  hardware: {
    bearing: hardwareDefaults?.bearing?.trim() || "Standard Bearing",
    lock: hardwareDefaults?.lock?.trim() || "Star Lock",
    woolPile:
      hardwareDefaults?.woolPile !== undefined
        ? Boolean(hardwareDefaults.woolPile)
        : true,
    screwCount:
      hardwareDefaults?.screwCount !== undefined &&
      Number.isFinite(hardwareDefaults.screwCount) &&
      hardwareDefaults.screwCount >= 0
        ? Math.floor(hardwareDefaults.screwCount)
        : 0,
    gasket: hardwareDefaults?.gasket ?? "EPDM",
  },
  floorLocation: "",
  roomLocation: "",
});

/**
 * Formats the primary item title from its item type and optional category/profile.
 */
export const formatItemTitle = (itemType: string, category?: string): string =>
  formatParticularName(itemType, category);

/**
 * Produces concise, human-readable specification lines for previews and PDFs.
 */
export const formatItemSpecLines = (
  spec?: InvoiceItemSpecification | null,
): string[] => {
  if (!spec) {
    return [];
  }

  const lines: string[] = [];

  const finishParts: string[] = [];
  if (spec.color.trim()) {
    finishParts.push(`Color: ${spec.color.trim()}`);
  }
  if (spec.pipeDetail.trim()) {
    finishParts.push(`Pipe: ${spec.pipeDetail.trim()}`);
  }
  if (spec.glassType?.trim()) {
    finishParts.push(`Glass: ${spec.glassType.trim()}`);
  }
  if (spec.includeGrill) {
    finishParts.push("Safety Grill");
  }
  if (finishParts.length > 0) {
    lines.push(finishParts.join(" | "));
  }

  const locationParts = [
    spec.floorLocation.trim(),
    spec.roomLocation.trim(),
  ].filter(Boolean);
  if (locationParts.length > 0) {
    lines.push(`Location: ${locationParts.join(" • ")}`);
  }

  const hwParts: string[] = [];
  const bearing = spec.hardware.bearing.trim();
  if (bearing && bearing.toLowerCase() !== "none") {
    hwParts.push(`Bearing: ${bearing}`);
  }
  const lock = spec.hardware.lock.trim();
  if (lock && lock.toLowerCase() !== "none") {
    hwParts.push(`Lock: ${lock}`);
  }
  if (spec.hardware.woolPile) {
    hwParts.push("Wool Pile");
  }
  if (spec.hardware.screwCount > 0) {
    hwParts.push(`Screws: ${spec.hardware.screwCount}`);
  }
  if (spec.hardware.gasket && spec.hardware.gasket !== "None") {
    hwParts.push(`Gasket: ${spec.hardware.gasket}`);
  }
  if (hwParts.length > 0) {
    lines.push(`Hardware: ${hwParts.join(", ")}`);
  }

  return lines;
};
