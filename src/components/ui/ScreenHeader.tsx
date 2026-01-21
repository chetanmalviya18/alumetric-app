import { COLORS } from "@/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

interface ScreenHeaderProps {
  title: string;
}

const ScreenHeader = ({ title }: ScreenHeaderProps) => {
  const router = useRouter();
  return (
    <View className="flex-row items-center justify-between p-4 border-b border-slate-100 bg-white/95 sticky top-0 z-10">
      <TouchableOpacity
        onPress={() => router.back()}
        className="h-10 w-10 items-center justify-center rounded-full active:bg-slate-50"
      >
        <MaterialIcons name="arrow-back-ios" size={20} color={COLORS.primary} />
      </TouchableOpacity>
      <Text className="text-lg font-bold text-primary flex-1 text-center mr-10">
        {title}
      </Text>
    </View>
  );
};

export default ScreenHeader;
