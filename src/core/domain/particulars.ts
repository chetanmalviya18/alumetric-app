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

/**
 * Checks whether a particular label matches one of the predefined fabrication options.
 */
export const isStandardParticular = (value: string): boolean => {
  const normalized = value.trim().toLowerCase();
  return STANDARD_PARTICULARS.some(
    (option) => option.toLowerCase() === normalized,
  );
};
