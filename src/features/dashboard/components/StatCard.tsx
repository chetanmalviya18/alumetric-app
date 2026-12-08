import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface StatCardProps {
  label: string;
  amount: string;
  subtext: string;
  type: "success" | "danger";
}

export const StatCard = ({ label, amount, subtext, type }: StatCardProps) => {
  const isSuccess = type === "success";
  const color = isSuccess ? "#34C759" : "#FF3B30";
  const icon: keyof typeof Ionicons.glyphMap = isSuccess
    ? "checkmark-circle"
    : "time";
  const textColor = isSuccess ? "text-[#248A3D]" : "text-[#FF3B30]";

  return (
    <View
      style={IOS_GLASS_SURFACE}
      className="flex-1 p-4 rounded-3xl"
    >
      <View className="flex-row items-center gap-1.5 mb-1.5">
        <Ionicons name={icon} size={16} color={color} />
        <Text className="text-[13px] font-medium text-[#5E6B7A]">{label}</Text>
      </View>
      <Text className={`text-[18px] font-bold ${textColor}`}>{amount}</Text>
      <Text className="text-[12px] text-[#8E8E93] mt-0.5">{subtext}</Text>
    </View>
  );
};
