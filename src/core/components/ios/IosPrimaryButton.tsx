import { ScalePressable } from "@/core/components/motion";
import { HERO_GRADIENT, IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

interface IosPrimaryButtonProps {
  title: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  variant?: "primary" | "secondary" | "destructive";
  compact?: boolean;
}

export const IosPrimaryButton = ({
  title,
  onPress,
  icon,
  loading = false,
  disabled = false,
  variant = "primary",
  compact = false,
}: IosPrimaryButtonProps) => {
  const isPrimary = variant === "primary";
  const isDestructive = variant === "destructive";
  const isSecondary = variant === "secondary";

  const textClass =
    isPrimary || isDestructive ? "text-white" : "text-[#2b3d4f]";
  const iconColor = isPrimary || isDestructive ? "#FFFFFF" : "#2b3d4f";

  const content = loading ? (
    <ActivityIndicator
      color={isPrimary || isDestructive ? "#FFFFFF" : "#2b3d4f"}
      size="small"
    />
  ) : (
    <>
      {icon ? (
        <Ionicons name={icon} size={compact ? 17 : 20} color={iconColor} />
      ) : null}
      <Text
        className={`${textClass} font-semibold ${
          compact ? "text-[13px]" : "text-[16px]"
        }`}
      >
        {title}
      </Text>
    </>
  );

  if (isPrimary) {
    return (
      <ScalePressable
        onPress={onPress}
        disabled={disabled || loading}
        style={{
          borderRadius: 999,
          overflow: "hidden",
          shadowColor: "#1e2b38",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.18,
          shadowRadius: 14,
          elevation: 5,
        }}
      >
        <LinearGradient
          colors={HERO_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            height: compact ? undefined : 52,
            paddingVertical: compact ? 10 : undefined,
            paddingHorizontal: compact ? 16 : 24,
            borderRadius: 999,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.24)",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {content}
        </LinearGradient>
      </ScalePressable>
    );
  }

  return (
    <ScalePressable
      onPress={onPress}
      disabled={disabled || loading}
      style={
        isSecondary
          ? [IOS_GLASS_PILL, { borderRadius: 999 }]
          : {
              backgroundColor: "#FF3B30",
              borderRadius: 999,
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.25)",
            }
      }
      className={`${
        compact ? "py-2.5 px-4" : "h-[52px] px-6"
      } flex-row items-center justify-center gap-2`}
    >
      <View className="flex-row items-center justify-center gap-2">
        {content}
      </View>
    </ScalePressable>
  );
};
