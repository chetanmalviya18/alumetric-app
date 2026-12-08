import { ScalePressable } from "@/core/components/motion";
import { COLORS, IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

interface IosLargeHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  backLabel?: string;
  onBack?: () => void;
  rightElement?: React.ReactNode;
}

export const IosLargeHeader = ({
  title,
  subtitle,
  showBack = false,
  backLabel = "Back",
  onBack,
  rightElement,
}: IosLargeHeaderProps) => {
  const router = useRouter();

  return (
    <View className="px-4 pt-2 pb-3">
      {(showBack || rightElement) && (
        <View className="flex-row items-center justify-between min-h-[40px] mb-2">
          {showBack ? (
            <ScalePressable
              onPress={onBack ?? (() => router.back())}
              hitSlop={8}
              style={IOS_GLASS_PILL}
              className="flex-row items-center pl-2.5 pr-3.5 py-2 rounded-full"
            >
              <Ionicons
                name="chevron-back"
                size={20}
                color={COLORS.primary}
              />
              <Text className="text-[14px] font-semibold text-[#2b3d4f] ml-0.5">
                {backLabel}
              </Text>
            </ScalePressable>
          ) : (
            <View />
          )}
          {rightElement ? <View>{rightElement}</View> : <View />}
        </View>
      )}

      <Text
        numberOfLines={1}
        style={{ letterSpacing: -0.7 }}
        className="text-[31px] font-extrabold text-[#0F172A] leading-tight"
      >
        {title}
      </Text>
      {subtitle ? (
        <Text className="text-[13px] font-medium text-[#5E6B7A] mt-0.5">
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
};
