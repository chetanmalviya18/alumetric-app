import { COLORS, HERO_GRADIENT } from "@/core/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { View } from "react-native";

export interface AppLogoProps {
  size?: number;
  ringColor?: string;
}

/**
 * Canonical AluMetric brand emblem matching src/assets/icon.png across
 * splash, home header, and lock surfaces.
 */
export const AppLogo = ({
  size = 64,
  ringColor = "#FFFFFF",
}: AppLogoProps) => {
  const radius = Math.round(size * 0.25);
  const iconSize = Math.max(16, Math.round(size * 0.56));
  const dotSize = Math.max(12, Math.round(size * 0.24));
  const dotBorder = Math.max(2, Math.round(size * 0.06));
  const dotOffset = -Math.max(2, Math.round(size * 0.05));

  return (
    <View
      style={{
        width: size,
        height: size,
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <LinearGradient
        colors={[...HERO_GRADIENT]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: size,
          height: size,
          borderRadius: radius,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <MaterialIcons name="architecture" size={iconSize} color="#FFFFFF" />
      </LinearGradient>

      <View
        style={{
          position: "absolute",
          bottom: dotOffset,
          right: dotOffset,
          width: dotSize,
          height: dotSize,
          borderRadius: dotSize / 2,
          backgroundColor: COLORS.primary,
          borderWidth: dotBorder,
          borderColor: ringColor,
        }}
      />
    </View>
  );
};
