import { MaterialIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

interface ClientCardProps {
  id: string;
  name: string;
  phone?: string | null;
  gstin?: string | null;
  onDelete?: (id: string, name: string) => void;
}

export const ClientCard = ({
  id,
  name,
  phone,
  gstin,
  onDelete,
}: ClientCardProps) => {
  return (
    <View className="bg-white p-5 rounded-xl border border-slate-100 shadow-md shadow-slate-200/60 mb-4 flex-row justify-between items-start">
      {/* Left Content */}
      <View className="flex-1 mr-4">
        {/* GSTIN Label */}
        {gstin ? (
          <Text className="text-[10px] font-bold tracking-widest text-primary/60 uppercase mb-1.5">
            GSTIN: {gstin}
          </Text>
        ) : (
          <Text className="text-[10px] font-bold tracking-widest text-slate-300 uppercase mb-1.5">
            NO GSTIN
          </Text>
        )}

        {/* Client Name */}
        <Text className="text-lg font-extrabold text-primary leading-tight mb-2">
          {name}
        </Text>

        {/* Phone Row */}
        <View className="flex-row items-center gap-2">
          <MaterialIcons name="call" size={14} color="#9ca3af" />
          <Text className="text-slate-500 text-sm font-semibold">
            {phone || "No phone number"}
          </Text>
        </View>
      </View>

      {/* Right Actions & Placeholder */}
      <View className="items-end gap-2">
        <View className="h-14 w-14 rounded-lg bg-slate-50 border border-slate-100 items-center justify-center overflow-hidden">
          <MaterialIcons name="business" size={28} color="#cbd5e1" />
        </View>
        {onDelete && (
          <TouchableOpacity
            onPress={() => onDelete(id, name)}
            hitSlop={8}
            className="p-1.5 rounded-lg bg-red-50"
          >
            <MaterialIcons name="delete-outline" size={18} color="#ef4444" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};
