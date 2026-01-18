import { MaterialIcons } from "@expo/vector-icons";
import { Text, TouchableOpacity, View } from "react-native";

export const HomeHeader = () => (
  <View className="px-6 py-4 border-b border-slate-50 flex-row items-center justify-between bg-white/95">
    <View className="flex-row items-center gap-3">
      <View className="h-10 w-10 rounded-full bg-primary items-center justify-center shadow-md shadow-slate-200">
        <Text className="text-white font-bold text-lg">M</Text>
      </View>
      <View>
        <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Workspace
        </Text>
        <Text className="text-primary font-extrabold text-lg leading-5">
          Mahaveer Aluminium
        </Text>
      </View>
    </View>
    <TouchableOpacity className="h-10 w-10 rounded-full bg-slate-50 border border-slate-100 items-center justify-center">
      <MaterialIcons name="notifications-none" size={22} color="#475569" />
    </TouchableOpacity>
  </View>
);
