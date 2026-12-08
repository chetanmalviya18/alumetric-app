import { AppLogo } from "@/core/components/Logo";
import { ScalePressable } from "@/core/components/motion";
import { IOS_GLASS_PILL } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

export const HomeHeader = () => {
  const router = useRouter();

  return (
    <View className="px-4 pt-2 pb-3 flex-row items-center justify-between">
      {/* Canonical AluMetric Logo */}
      <View className="flex-row items-center gap-3">
        <AppLogo size={40} ringColor="#EDF2F7" />

        <View>
          <Text className="text-[#0F172A] font-extrabold text-[20px] leading-6 tracking-tight">
            AluMetric
          </Text>
          <Text className="text-[10px] font-bold text-[#5E6B7A] uppercase tracking-widest">
            Smart Billing
          </Text>
        </View>
      </View>

      <ScalePressable
        onPress={() => router.push("/calculator" as any)}
        style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
        className="h-10 px-3.5 rounded-full flex-row items-center gap-1.5"
      >
        <Ionicons name="calculator" size={16} color="#2b3d4f" />
        <Text className="text-[13px] font-semibold text-[#2b3d4f]">Calc</Text>
      </ScalePressable>
    </View>
  );
};
