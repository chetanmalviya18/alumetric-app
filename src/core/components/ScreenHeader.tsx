import { ScalePressable } from "@/core/components/motion";
import { COLORS, IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, View } from "react-native";

interface ScreenHeaderProps {
  title: string;
  backLabel?: string;
  rightElement?: React.ReactNode;
}

const ScreenHeader = ({
  title,
  backLabel = "Back",
  rightElement,
}: ScreenHeaderProps) => {
  const router = useRouter();
  return (
    <View className="flex-row items-center justify-between px-4 py-2.5">
      <ScalePressable
        onPress={() => router.back()}
        hitSlop={8}
        style={IOS_GLASS_PILL}
        className="flex-row items-center pl-2.5 pr-3.5 py-2 rounded-full"
      >
        <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
        <Text className="text-[14px] font-semibold text-[#2b3d4f] ml-0.5">
          {backLabel}
        </Text>
      </ScalePressable>

      <Text
        numberOfLines={1}
        className="text-[17px] font-bold text-[#0F172A] flex-1 text-center px-2"
      >
        {title}
      </Text>

      <View className="min-w-[76px] items-end">{rightElement ?? null}</View>
    </View>
  );
};

export default ScreenHeader;
