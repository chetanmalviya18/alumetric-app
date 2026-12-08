import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface Props {
  onRetry: () => void;
}

export const ServerUnavailable = ({ onRetry }: Props) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    await onRetry();
    setIsRetrying(false);
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-8">
      <View className="h-32 w-32 bg-orange-50 rounded-full items-center justify-center mb-8 border border-orange-100">
        <MaterialIcons name="dns" size={64} color="#f97316" />
      </View>

      <Text className="text-2xl font-extrabold text-primary mb-3 text-center">
        Server Unavailable
      </Text>

      <Text className="text-slate-500 text-center text-base mb-10 leading-6">
        We are having trouble connecting to the server. It might be under
        maintenance.
      </Text>

      <TouchableOpacity
        onPress={handleRetry}
        disabled={isRetrying}
        className="w-full bg-primary py-4 rounded-xl shadow-lg shadow-primary/30 flex-row items-center justify-center gap-3"
      >
        {isRetrying ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text className="text-white font-bold text-base">
            Retry Connection
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};
