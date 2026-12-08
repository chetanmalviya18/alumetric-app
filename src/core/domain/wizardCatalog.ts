import { COLOR_OPTIONS, PIPE_DETAIL_OPTIONS } from "./fabricationCatalog";
import { round2 } from "./invoiceCalculator";
import { getSubParticularOptions } from "./particulars";
import { BusinessSettings } from "./types";
import { resolveTypologyFromItemName } from "./typologyCatalog";

export interface WizardVisualOption {
  value: string;
  label: string;
  subtitle?: string;
  badge?: string;
  typologySlug?: string;
  primaryColor?: string;
  secondaryColor?: string;
  visualKey: string;
}

export const ITEM_TYPE_VISUAL_OPTIONS: readonly WizardVisualOption[] = [
  {
    value: "Sliding window with grill",
    label: "Sliding Window + Grill",
    subtitle: "Tracks with safety bars",
    badge: "Grill",
    typologySlug: "window_with_grill",
    visualKey: "window_with_grill",
  },
  {
    value: "Sliding window",
    label: "Sliding Window",
    subtitle: "2, 3, or 4 track sliders",
    badge: "Popular",
    typologySlug: "sliding_18mm_2t",
    visualKey: "sliding_18mm_2t",
  },
  {
    value: "Door",
    label: "Aluminium Door",
    subtitle: "Glass, half-ACP, or full panel",
    badge: "Door",
    typologySlug: "door_single_half_acp",
    visualKey: "door_single_half_acp",
  },
  {
    value: "Openable window",
    label: "Openable Window",
    subtitle: "Side-hung or top-hung shutter",
    badge: "Hinged",
    typologySlug: "casement_double",
    visualKey: "casement_double",
  },
  {
    value: "Fixed window",
    label: "Fixed Glass Window",
    subtitle: "Non-opening light frame",
    badge: "Fixed",
    typologySlug: "fixed_mullion",
    visualKey: "fixed_mullion",
  },
  {
    value: "Partition",
    label: "Office Partition",
    subtitle: "Glass, ACP, or cabin door",
    badge: "Wall",
    typologySlug: "partition_half_acp",
    visualKey: "partition_half_acp",
  },
  {
    value: "Ventilator",
    label: "Ventilator",
    subtitle: "Louver glass, exhaust, or mesh",
    badge: "Air",
    typologySlug: "ventilator_louver",
    visualKey: "ventilator_louver",
  },
];

const inferSeriesBadge = (label: string, itemType: string): string => {
  const mmMatch = label.match(/(\d{2}mm)/i);
  if (mmMatch) return mmMatch[1];
  if (label.toLowerCase().includes("4 track")) return "4 Track";
  if (label.toLowerCase().includes("3 track")) return "3 Track";
  if (label.toLowerCase().includes("2 track")) return "2 Track";
  if (itemType.toLowerCase().includes("door")) return "45mm";
  if (itemType.toLowerCase().includes("partition")) return "25/63mm";
  if (itemType.toLowerCase().includes("openable")) return "40mm";
  return "Standard";
};

/**
 * Returns colorful SVG visual options for Step 3 (Profile / Series) merged with custom SQLite categories.
 */
export const getCategoryVisualOptions = (
  itemType: string,
  customCategories: readonly string[] = [],
): WizardVisualOption[] => {
  const baseOptions = getSubParticularOptions(itemType);
  const seen = new Set<string>();
  const results: WizardVisualOption[] = [];

  for (const opt of baseOptions) {
    seen.add(opt.toLowerCase());
    const resolved = resolveTypologyFromItemName(`${itemType} ${opt}`);
    results.push({
      value: opt,
      label: opt,
      badge: inferSeriesBadge(opt, itemType),
      subtitle: resolved.seriesLabel,
      typologySlug: resolved.slug,
      visualKey: resolved.slug,
    });
  }

  for (const custom of customCategories) {
    const clean = custom.trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    const resolved = resolveTypologyFromItemName(`${itemType} ${clean}`);
    results.push({
      value: clean,
      label: clean,
      badge: "Custom",
      subtitle: "Shop saved",
      typologySlug: resolved.slug,
      visualKey: resolved.slug,
    });
  }

  return results;
};

const FINISH_COLOR_MAP: Record<
  string,
  { primary: string; secondary: string; key: string; subtitle: string }
> = {
  white: {
    primary: "#f8fafc",
    secondary: "#cbd5e1",
    key: "swatch_solid",
    subtitle: "Powder coat",
  },
  coco: {
    primary: "#5c3a21",
    secondary: "#8c5a36",
    key: "swatch_metallic",
    subtitle: "Dark brown coat",
  },
  grey: {
    primary: "#64748b",
    secondary: "#94a3b8",
    key: "swatch_metallic",
    subtitle: "Charcoal grey",
  },
  black: {
    primary: "#1e293b",
    secondary: "#475569",
    key: "swatch_metallic",
    subtitle: "Matte black",
  },
  champagne: {
    primary: "#d6b88d",
    secondary: "#f3e2c7",
    key: "swatch_metallic",
    subtitle: "Warm anodized",
  },
  "natural silver (anodized)": {
    primary: "#cbd5e1",
    secondary: "#f1f5f9",
    key: "swatch_metallic",
    subtitle: "Silver finish",
  },
  "wood finish": {
    primary: "#9a5b25",
    secondary: "#d99b52",
    key: "swatch_wood",
    subtitle: "Teak / Oak grain",
  },
};

/**
 * Returns colorful SVG swatch descriptors for Step 4 (Colors & Finishes) + custom SQLite colors.
 */
export const getFinishVisualOptions = (
  customColors: readonly string[] = [],
): WizardVisualOption[] => {
  const combined = [...COLOR_OPTIONS, ...customColors];
  const seen = new Set<string>();
  const list: WizardVisualOption[] = [];

  for (const colorName of combined) {
    const clean = colorName.trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    const preset = FINISH_COLOR_MAP[clean.toLowerCase()];
    list.push({
      value: clean,
      label: clean,
      subtitle: preset?.subtitle ?? "Shop custom color",
      primaryColor: preset?.primary ?? "#3b82f6",
      secondaryColor: preset?.secondary ?? "#93c5fd",
      visualKey: preset?.key ?? "swatch_metallic",
    });
  }

  return list;
};

export const GLASS_TYPE_OPTIONS: readonly WizardVisualOption[] = [
  {
    value: "Clear Glass (5mm)",
    label: "Clear Glass",
    subtitle: "5mm plain bright",
    badge: "5mm",
    primaryColor: "#bae6fd",
    secondaryColor: "#38bdf8",
    visualKey: "glass_clear",
  },
  {
    value: "Tinted Glass",
    label: "Tinted Glass",
    subtitle: "Heat & glare control",
    badge: "Tinted",
    primaryColor: "#14b8a6",
    secondaryColor: "#0f766e",
    visualKey: "glass_tinted",
  },
  {
    value: "Frosted / Pinhead Glass",
    label: "Frosted Glass",
    subtitle: "Privacy matte finish",
    badge: "Privacy",
    primaryColor: "#e2e8f0",
    secondaryColor: "#7dd3fc",
    visualKey: "glass_frosted",
  },
  {
    value: "Toughened Glass",
    label: "Toughened Glass",
    subtitle: "High-strength safety",
    badge: "Strong",
    primaryColor: "#6366f1",
    secondaryColor: "#38bdf8",
    visualKey: "glass_toughened",
  },
  {
    value: "SGU (Single Glass)",
    label: "SGU Glass",
    subtitle: "Single sealed unit",
    badge: "SGU",
    primaryColor: "#38bdf8",
    secondaryColor: "#0284c7",
    visualKey: "glass_sgu",
  },
  {
    value: "DGU (Double Glass)",
    label: "DGU Double Glass",
    subtitle: "Sound & heat barrier",
    badge: "DGU",
    primaryColor: "#0284c7",
    secondaryColor: "#f59e0b",
    visualKey: "glass_dgu",
  },
];

export const PIPE_DETAIL_VISUAL_OPTIONS: readonly WizardVisualOption[] = [
  ...PIPE_DETAIL_OPTIONS.map((opt) => ({
    value: opt,
    label: opt,
    subtitle: opt.toLowerCase().includes("handle")
      ? "Shutter grip section"
      : opt.toLowerCase().includes("pipe")
        ? "Box / frame pipe"
        : "Main body profile",
    badge: opt.split(" ")[0],
    visualKey: opt.toLowerCase().includes("handle")
      ? "pipe_handle"
      : opt.toLowerCase().includes("heavy")
        ? "pipe_heavy"
        : opt.toLowerCase().includes("18mm")
          ? "pipe_slim"
          : "pipe_box",
  })),
  {
    value: "27mm Domal Section",
    label: "27mm Domal Section",
    subtitle: "Heavy sliding profile",
    badge: "27mm",
    visualKey: "pipe_heavy",
  },
  {
    value: "45mm Door Section",
    label: "45mm Door Section",
    subtitle: "Heavy door shutter",
    badge: "45mm",
    visualKey: "pipe_door",
  },
];

const mergeCustomVisualOptions = (
  base: readonly WizardVisualOption[],
  customValues: readonly string[],
  buildCustomOption: (value: string) => WizardVisualOption,
): WizardVisualOption[] => {
  const seen = new Set(base.map((opt) => opt.value.trim().toLowerCase()));
  const merged = [...base];

  for (const raw of customValues) {
    const clean = raw.trim();
    if (!clean || seen.has(clean.toLowerCase())) continue;
    seen.add(clean.toLowerCase());
    merged.push(buildCustomOption(clean));
  }

  return merged;
};

/**
 * Merges shop-defined item types cleanly with built-in workshop item families.
 */
export const getItemTypeVisualOptions = (
  customItemTypes: readonly string[] = [],
): WizardVisualOption[] =>
  mergeCustomVisualOptions(ITEM_TYPE_VISUAL_OPTIONS, customItemTypes, (name) => {
    const resolved = resolveTypologyFromItemName(name);
    return {
      value: name,
      label: name,
      subtitle: "Shop custom type",
      badge: "Custom",
      typologySlug: resolved.slug,
      visualKey: resolved.slug,
    };
  });

/**
 * Merges shop-defined glass options cleanly with built-in glass options.
 */
export const getGlassTypeVisualOptions = (
  customGlassTypes: readonly string[] = [],
): WizardVisualOption[] =>
  mergeCustomVisualOptions(GLASS_TYPE_OPTIONS, customGlassTypes, (name) => ({
    value: name,
    label: name,
    subtitle: "Shop custom glass",
    badge: "Custom",
    primaryColor: "#bae6fd",
    secondaryColor: "#38bdf8",
    visualKey: "glass_clear",
  }));

/**
 * Merges shop-defined pipe/section profiles cleanly with built-in pipe options.
 */
export const getPipeDetailVisualOptions = (
  customPipeDetails: readonly string[] = [],
): WizardVisualOption[] =>
  mergeCustomVisualOptions(
    PIPE_DETAIL_VISUAL_OPTIONS,
    customPipeDetails,
    (name) => ({
      value: name,
      label: name,
      subtitle: "Shop custom section",
      badge: "Custom",
      visualKey: "pipe_heavy",
    }),
  );

/**
 * Resolves the shop's configured default ₹/sq.ft rate for a work type, falling back
 * to the global default rate when no per-type override exists.
 */
export const resolveDefaultRateForSelection = (
  settings?: BusinessSettings | null,
  itemType?: string,
): number => {
  if (!settings) return 0;
  const cleanType = (itemType ?? "").trim().toLowerCase();
  if (cleanType && settings.defaultRatesByType) {
    for (const [key, rate] of Object.entries(settings.defaultRatesByType)) {
      if (
        key.trim().toLowerCase() === cleanType &&
        Number.isFinite(rate) &&
        rate > 0
      ) {
        return round2(rate);
      }
    }
  }
  const fallback = Number(settings.defaultRatePerSqft ?? 0);
  return Number.isFinite(fallback) && fallback > 0 ? round2(fallback) : 0;
};
