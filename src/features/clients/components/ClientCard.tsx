import { ScalePressable } from "@/core/components/motion";
import { IOS_GLASS_SURFACE } from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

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
  const router = useRouter();
  const initial = name.trim().charAt(0).toUpperCase() || "C";

  return (
    <ScalePressable
      onPress={() =>
        router.push({ pathname: "/client/[id]", params: { id } })
      }
      scaleTo={0.98}
      containerClassName="mb-3"
      style={IOS_GLASS_SURFACE}
      className="p-4 rounded-3xl flex-row items-center justify-between gap-3"
    >
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <View className="h-11 w-11 rounded-full bg-[#E8EEF3] items-center justify-center">
          <Text className="text-[15px] font-bold text-[#2b3d4f]">{initial}</Text>
        </View>
        <View className="flex-1">
          <Text
            numberOfLines={1}
            className="text-[15px] font-bold text-[#0F172A]"
          >
            {name}
          </Text>
          <Text numberOfLines={1} className="text-[12px] text-[#5E6B7A] mt-0.5">
            {phone || "No phone"}
            {gstin ? ` • ${gstin}` : ""}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-2">
        {onDelete && (
          <ScalePressable
            onPress={() => onDelete(id, name)}
            scaleTo={0.9}
            hitSlop={8}
            className="p-2 rounded-full bg-[#FFEBEA]"
          >
            <Ionicons name="trash-outline" size={17} color="#FF3B30" />
          </ScalePressable>
        )}
        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
      </View>
    </ScalePressable>
  );
};
