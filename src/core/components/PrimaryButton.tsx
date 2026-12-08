import { ScalePressable } from "@/core/components/motion";
import { MaterialIcons } from "@expo/vector-icons";
import { ActivityIndicator, Text } from "react-native";

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  icon?: keyof typeof MaterialIcons.glyphMap;
  isLoading?: boolean;
}

export const PrimaryButton = ({
  title,
  onPress,
  icon,
  isLoading,
}: PrimaryButtonProps) => {
  return (
    <ScalePressable
      onPress={onPress}
      disabled={isLoading}
      elevated
      className="w-full bg-primary py-4 px-6 rounded-full flex-row items-center justify-center gap-2"
    >
      {isLoading ? (
        <ActivityIndicator color="white" />
      ) : (
        <>
          {icon && <MaterialIcons name={icon} size={20} color="white" />}
          <Text className="text-white font-bold text-base">{title}</Text>
        </>
      )}
    </ScalePressable>
  );
};
