import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";

interface ClientCardProps {
  id: string;
  name: string;
  phone: string | undefined;
  gstin?: string;
}

export const ClientCard = ({ id, name, phone, gstin }: ClientCardProps) => {
  const router = useRouter();

  return (
    <TouchableOpacity
      // onPress={() => router.push(`/client/${id}`)}
      activeOpacity={0.7}
      className="bg-white p-5 rounded-xl border border-slate-100 shadow-md shadow-slate-200/60 mb-4 flex-row justify-between items-start"
    >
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
          <Text className="text-slate-500 text-sm font-semibold">{phone}</Text>
        </View>
      </View>

      {/* Right Image Placeholder */}
      <View className="h-16 w-16 rounded-lg bg-slate-50 border border-slate-100 items-center justify-center overflow-hidden">
        <MaterialIcons name="business" size={32} color="#cbd5e1" />
      </View>
    </TouchableOpacity>
  );
};
