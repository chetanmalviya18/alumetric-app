import { ScalePressable } from "@/core/components/motion";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface IosListRowProps {
  title: string;
  subtitle?: string;
  value?: string;
  valueClassName?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconBg?: string;
  avatarText?: string;
  rightElement?: React.ReactNode;
  showChevron?: boolean;
  showDivider?: boolean;
  onPress?: () => void;
  destructive?: boolean;
}

export const IosListRow = ({
  title,
  subtitle,
  value,
  valueClassName = "text-[14px] text-[#8E8E93]",
  icon,
  iconBg = "#2b3d4f",
  avatarText,
  rightElement,
  showChevron = false,
  showDivider = true,
  onPress,
  destructive = false,
}: IosListRowProps) => {
  const hasLeading = Boolean(icon || avatarText);

  const rowBody = (
    <View>
      <View className="px-4 py-3.5 flex-row items-center justify-between min-h-[52px]">
        <View className="flex-row items-center flex-1 pr-3 gap-3">
          {icon ? (
            <View
              style={{
                backgroundColor: iconBg,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.35)",
              }}
              className="h-[32px] w-[32px] items-center justify-center"
            >
              <Ionicons name={icon} size={17} color="#ffffff" />
            </View>
          ) : avatarText ? (
            <View className="h-9 w-9 rounded-full bg-[#E8EEF3] items-center justify-center">
              <Text className="text-[13px] font-bold text-[#2b3d4f]">
                {avatarText}
              </Text>
            </View>
          ) : null}

          <View className="flex-1">
            <Text
              numberOfLines={1}
              className={`text-[15px] font-semibold ${
                destructive ? "text-[#FF3B30]" : "text-[#0F172A]"
              }`}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                numberOfLines={1}
                className="text-[12px] text-[#5E6B7A] mt-0.5"
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>

        <View className="flex-row items-center gap-1.5">
          {value ? <Text className={valueClassName}>{value}</Text> : null}
          {rightElement ?? null}
          {showChevron && (
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          )}
        </View>
      </View>

      {showDivider && (
        <View
          style={{
            height: StyleSheet.hairlineWidth,
            backgroundColor: "rgba(43, 61, 79, 0.08)",
            marginLeft: hasLeading ? (avatarText ? 64 : 60) : 16,
          }}
        />
      )}
    </View>
  );

  if (onPress) {
    return (
      <ScalePressable onPress={onPress} scaleTo={0.985}>
        {rowBody}
      </ScalePressable>
    );
  }

  return rowBody;
};
