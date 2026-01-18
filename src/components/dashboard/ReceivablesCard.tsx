import { MaterialIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";

interface ReceivablesProps {
  total: string;
  percentPaid: string; // e.g., "76%"
}

export const ReceivablesCard = ({ total, percentPaid }: ReceivablesProps) => (
  <View className="bg-slate-50 p-6 rounded-xl border border-slate-100 shadow-sm">
    <View className="flex-row justify-between items-start">
      <View>
        <Text className="text-sm font-medium text-slate-500 mb-1">
          Total Receivables
        </Text>
        <Text className="text-3xl font-extrabold text-primary">{total}</Text>
      </View>
      <View className="bg-primary/10 p-2 rounded-lg">
        <MaterialIcons name="attach-money" size={24} color="#2b3d4f" />
      </View>
    </View>

    {/* Dynamic Progress Bar */}
    <View className="mt-4 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden flex-row">
      <View className="h-full bg-success" style={{ width: percentPaid }} />
      <View className="h-full bg-danger flex-1" />
    </View>
  </View>
);
