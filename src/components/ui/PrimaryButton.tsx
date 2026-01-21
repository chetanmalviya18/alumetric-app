import { MaterialIcons } from "@expo/vector-icons";
import { ActivityIndicator, Text, TouchableOpacity } from "react-native";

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
    <TouchableOpacity
      onPress={onPress}
      disabled={isLoading}
      activeOpacity={0.8}
      // Removed transition/hover classes to be safe
      className="w-full bg-primary py-4 rounded-xl shadow-md shadow-primary/30 flex-row items-center justify-center gap-2"
    >
      {isLoading ? (
        <ActivityIndicator color="white" />
      ) : (
        <>
          {icon && <MaterialIcons name={icon} size={20} color="white" />}
          <Text className="text-white font-bold text-base">{title}</Text>
        </>
      )}
    </TouchableOpacity>
  );
};
