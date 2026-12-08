import { ViewStyle } from "react-native";

export const COLORS = {
  // Brand slate preserved strictly for original AluMetric logo & PDF template
  primary: "#2b3d4f",
  primaryDeep: "#0f172a",
  secondary: "#4a5d71",

  // iOS 26 Liquid Glass System Palette harmonized to brand #2b3d4f
  iosBg: "#EEF2F6",
  iosCard: "#FFFFFF",
  iosGlass: "rgba(255, 255, 255, 0.84)",
  iosGlassRim: "rgba(255, 255, 255, 0.96)",
  iosFill: "rgba(43, 61, 79, 0.08)",
  iosFillSecondary: "#F1F5F9",
  iosSeparator: "rgba(43, 61, 79, 0.08)",
  iosSeparatorStrong: "rgba(43, 61, 79, 0.14)",
  iosTint: "#2b3d4f",
  iosTintLight: "#E8EEF3",
  iosBlue: "#2b3d4f",
  iosGreen: "#34C759",
  iosRed: "#FF3B30",
  iosOrange: "#FF9500",
  iosIndigo: "#3A506B",
  iosTeal: "#4A6572",

  // Shared semantic aliases
  accent: "#2b3d4f",
  background: "#FFFFFF",
  canvas: "#EEF2F6",
  surface: "#FFFFFF",
  surfaceSubtle: "#EEF2F6",
  lineColor: "rgba(43, 61, 79, 0.08)",
  border: "rgba(43, 61, 79, 0.09)",
  borderStrong: "rgba(43, 61, 79, 0.16)",
  slate: "#8E8E93",
  textPrimary: "#0F172A",
  textSecondary: "#5E6B7A",
  textTertiary: "#8E8E93",
  textMuted: "#8E8E93",
  success: "#34C759",
  danger: "#FF3B30",
  warning: "#FF9500",
};

export const HERO_GRADIENT = ["#33485d", "#2b3d4f", "#1e2b38"] as const;
export const IOS_AMBIENT_GRADIENT = ["#E5ECF4", "#EDF2F7", "#F4F7FA"] as const;

export const CARD_SHADOW: ViewStyle = {
  shadowColor: "#1e2b38",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.06,
  shadowRadius: 12,
  elevation: 2,
};

export const IOS_CARD_SHADOW: ViewStyle = CARD_SHADOW;

export const IOS_GLASS_SURFACE: ViewStyle = {
  backgroundColor: "#FCFDFE",
  borderWidth: 1,
  borderColor: "#E8EEF3",
  shadowColor: "#1e2b38",
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.07,
  shadowRadius: 14,
  elevation: 3,
};

export const IOS_GLASS_PILL: ViewStyle = {
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E2E8F0",
  shadowColor: "#1e2b38",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.08,
  shadowRadius: 12,
  elevation: 4,
};

export const IOS_GLASS_DOCK: ViewStyle = {
  backgroundColor: "#FFFFFF",
  borderWidth: 1,
  borderColor: "#E2E8F0",
  shadowColor: "#0f172a",
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.1,
  shadowRadius: 18,
  elevation: 8,
};
