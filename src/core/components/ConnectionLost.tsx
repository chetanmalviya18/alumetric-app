import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface ConnectionLostProps {
  onRetry: () => void; // Function to run when they click "Try Again"
}

export const ConnectionLost = ({ onRetry }: ConnectionLostProps) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    // Simulate a delay or wait for the actual retry function to finish
    await Promise.all([
      onRetry(),
      new Promise((resolve) => setTimeout(resolve, 1000)), // Min 1s visual feedback
    ]);
    setIsRetrying(false);
  };

  return (
    <View className="flex-1 items-center justify-center bg-white px-8">
      {/* Icon Circle */}
      <View className="h-32 w-32 bg-slate-50 rounded-full items-center justify-center mb-8 border border-slate-100">
        <MaterialIcons name="wifi-off" size={64} color="#94a3b8" />
      </View>

      {/* Text Content */}
      <Text className="text-2xl font-extrabold text-primary mb-3 text-center">
        Connection Lost
      </Text>

      <Text className="text-slate-500 text-center text-base mb-10 leading-6">
        It looks like you are offline. Please check your internet connection and
        try again.
      </Text>

      {/* Retry Button */}
      <TouchableOpacity
        onPress={handleRetry}
        disabled={isRetrying}
        activeOpacity={0.8}
        className="w-full bg-primary py-4 rounded-xl shadow-lg shadow-primary/30 flex-row items-center justify-center gap-3"
      >
        {isRetrying ? (
          <>
            <ActivityIndicator color="white" size="small" />
            <Text className="text-white font-bold text-base">Checking...</Text>
          </>
        ) : (
          <>
            <MaterialIcons name="refresh" size={22} color="white" />
            <Text className="text-white font-bold text-base">Try Again</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
};
