import { MaterialIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface StatCardProps {
  label: string;
  amount: string;
  subtext: string;
  type: "success" | "danger"; // Green or Red
}

export const StatCard = ({ label, amount, subtext, type }: StatCardProps) => {
  const color = type === "success" ? "#4CAF50" : "#ef4444"; // Hex for green/red
  const icon = type === "success" ? "check-circle" : "pending-actions";
  const textColor = type === "success" ? "text-success" : "text-danger";

  return (
    <View className="flex-1 bg-white p-5 rounded-xl border border-slate-100 shadow-sm shadow-slate-200/50">
      <View className="flex-row items-center gap-2 mb-2">
        <MaterialIcons name={icon} size={16} color={color} />
        <Text className="text-sm font-semibold text-slate-500">{label}</Text>
      </View>
      <Text className={`text-xl font-extrabold ${textColor}`}>{amount}</Text>
      <Text className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
        {subtext}
      </Text>
    </View>
  );
};
