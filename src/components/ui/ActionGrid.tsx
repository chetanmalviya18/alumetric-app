import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

interface ActionItemProps {
  label: string;
  subtext: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  route?: string;
}

const ActionCard = ({ label, subtext, icon, route }: ActionItemProps) => {
  const router = useRouter();
  return (
    <TouchableOpacity
      onPress={() => route && router.push(route as any)}
      className="w-[48%] bg-white p-6 rounded-xl border border-slate-100 shadow-sm shadow-slate-200/50 mb-4"
    >
      <View className="h-12 w-12 rounded-full bg-slate-50 items-center justify-center mb-4">
        <MaterialIcons name={icon} size={24} color="#2b3d4f" />
      </View>
      <Text className="font-bold text-slate-900 text-base">{label}</Text>
      <Text className="text-xs text-slate-500 font-medium">{subtext}</Text>
    </TouchableOpacity>
  );
};

export const ManagementGrid = () => (
  <View className="flex-row flex-wrap justify-between">
    <ActionCard
      label="All Invoices"
      subtext="History & Status"
      icon="receipt-long"
      route="/(tabs)/invoices"
    />
    <ActionCard
      label="Clients"
      subtext="Directory"
      icon="group"
      route="/(tabs)/clients"
    />
    <ActionCard label="Materials" subtext="Aluminium" icon="inventory-2" />
    <ActionCard label="Reports" subtext="Earnings" icon="bar-chart" />
  </View>
);
