export const STANDARD_PARTICULARS = [
  "Sliding window with grill",
  "Sliding window",
  "Door",
  "Openable window",
  "Fixed window",
  "Partition",
  "Ventilator",
] as const;

export type StandardParticular = (typeof STANDARD_PARTICULARS)[number];

const SLIDING_WINDOW_SUB_OPTIONS = [
  "Ind Window 18mm Sliding",
  "20mm Mini Domal Sliding",
  "23mm Micro Sliding",
  "27mm Domal Sliding",
  "27mm Classic / Neo Sliding",
  "27mm Sleekline Sliding",
  "29mm Eliteline Sliding",
  "2 Track - 2 Glass Shutter",
  "3 Track - 3 Glass Shutter",
  "3 Track - 2 Glass + 1 Mesh",
  "4 Track - 3 Glass + 1 Mesh",
] as const;

export const PARTICULAR_SUB_OPTIONS: Record<
  StandardParticular,
  readonly string[]
> = {
  "Sliding window with grill": SLIDING_WINDOW_SUB_OPTIONS,
  "Sliding window": SLIDING_WINDOW_SUB_OPTIONS,
  Door: [
    "Single Shutter (Full Glass)",
    "Single Shutter (Half Glass + Half Panel)",
    "Single Shutter (Full ACP/Sheet)",
    "Double Shutter (Full Glass)",
    "Double Shutter (Half Glass + Half Panel)",
    "Sliding Door (2 Track)",
  ],
  "Openable window": [
    "Single Shutter (Side Hung)",
    "Double Shutter (Side Hung)",
    "Top Hung",
    "Casement with Grill",
  ],
  "Fixed window": [
    "Single Panel (Plain Glass)",
    "Single Panel (Toughened Glass)",
    "Multi-Panel / Mullion Fixed",
    "Fixed with Grill",
  ],
  Partition: [
    "Full Glass Partition",
    "Half Glass + Half ACP Partition",
    "Full ACP / Board Partition",
    "Office Cabin Partition with Door",
  ],
  Ventilator: [
    "Louvered / Exhaust Fan Provision",
    "Top Hung Glass",
    "Fixed Louvered",
    "With Mosquito Mesh",
  ],
};

export interface ParsedParticular {
  particular: string;
  subType: string;
  isCustomParticular: boolean;
  isCustomSubType: boolean;
}

const findStandardParticular = (
  value: string,
): StandardParticular | undefined => {
  const normalized = value.trim().toLowerCase();
  return STANDARD_PARTICULARS.find(
    (option) => option.toLowerCase() === normalized,
  );
};

/**
 * Checks whether a particular label matches one of the predefined fabrication options.
 */
export const isStandardParticular = (value: string): boolean =>
  findStandardParticular(value) !== undefined;

/**
 * Returns predefined configuration options for a given standard particular.
 */
export const getSubParticularOptions = (
  particular: string,
): readonly string[] => {
  const match = findStandardParticular(particular);
  return match ? PARTICULAR_SUB_OPTIONS[match] : [];
};

/**
 * Combines a particular and optional sub-type into a single displayable item name.
 */
export const formatParticularName = (
  particular: string,
  subType?: string,
): string => {
  const cleanParticular = particular.trim();
  if (!cleanParticular) {
    return "";
  }

  const cleanSubType = (subType ?? "").trim();
  return cleanSubType
    ? `${cleanParticular} (${cleanSubType})`
    : cleanParticular;
};

/**
 * Parses a combined item name back into particular and sub-type components.
 */
export const parseParticularName = (fullName: string): ParsedParticular => {
  const trimmed = fullName.trim();
  if (!trimmed) {
    return {
      particular: "",
      subType: "",
      isCustomParticular: false,
      isCustomSubType: false,
    };
  }

  const exactMatch = findStandardParticular(trimmed);
  if (exactMatch) {
    return {
      particular: exactMatch,
      subType: "",
      isCustomParticular: false,
      isCustomSubType: false,
    };
  }

  const lower = trimmed.toLowerCase();
  for (const std of STANDARD_PARTICULARS) {
    const prefix = `${std.toLowerCase()} (`;
    if (lower.startsWith(prefix) && trimmed.endsWith(")")) {
      const rawSub = trimmed.slice(prefix.length, -1).trim();
      const subMatch = PARTICULAR_SUB_OPTIONS[std].find(
        (opt) => opt.toLowerCase() === rawSub.toLowerCase(),
      );
      return {
        particular: std,
        subType: subMatch ?? rawSub,
        isCustomParticular: false,
        isCustomSubType: Boolean(rawSub && !subMatch),
      };
    }
  }

  return {
    particular: trimmed,
    subType: "",
    isCustomParticular: true,
    isCustomSubType: false,
  };
};
