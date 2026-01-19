import { MaterialIcons } from "@expo/vector-icons";
import { Text, View } from "react-native";

export const HomeHeader = () => {
  return (
    // UPDATED LINE BELOW: Added 'shadow-sm', 'shadow-slate-200/50', and darkened the border
    <View className="px-6 py-4 border-b border-slate-100 flex-row items-center justify-between bg-slate sticky top-0 z-50 shadow-sm shadow-slate-200/60">
      {/* Left Side: Logo & App Name */}
      <View className="flex-row items-center gap-3">
        {/* --- App Logo (Icon) --- */}
        <View className="relative h-10 w-10 rounded-xl bg-primary items-center justify-center shadow-md shadow-slate-200">
          <MaterialIcons name="architecture" size={24} color="white" />

          {/* --- THE MISSING DOT --- */}
          <View className="absolute -bottom-1 -right-1 h-4 w-4 bg-primary rounded-full border-[3px] border-white" />
        </View>

        {/* App Name */}
        <View>
          <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Smart Billing
          </Text>
          <Text className="text-primary font-extrabold text-lg leading-5 tracking-tight">
            AluMetric Pro
          </Text>
        </View>
      </View>
    </View>
  );
};
