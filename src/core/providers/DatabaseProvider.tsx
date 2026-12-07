import { initializeDatabase } from "@/core/database";
import { COLORS } from "@/core/theme/colors";
import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

type DbStatus = "loading" | "ready" | "error";

export const DatabaseProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [status, setStatus] = useState<DbStatus>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    initializeDatabase()
      .then(() => {
        if (active) {
          setStatus("ready");
        }
      })
      .catch((error) => {
        if (active) {
          const message =
            error instanceof Error
              ? error.message
              : "Unable to initialize local database.";
          setErrorMessage(message);
          setStatus("error");
        }
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const handleRetry = () => {
    setStatus("loading");
    setErrorMessage(null);
    setAttempt((prev) => prev + 1);
  };

  if (status === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text className="text-slate-400 mt-4 font-bold text-xs uppercase tracking-widest">
          Initializing Local Storage...
        </Text>
      </View>
    );
  }

  if (status === "error") {
    return (
      <View className="flex-1 items-center justify-center bg-white px-8">
        <View className="h-24 w-24 bg-red-50 rounded-full items-center justify-center mb-6 border border-red-100">
          <MaterialIcons name="storage" size={48} color="#ef4444" />
        </View>
        <Text className="text-xl font-extrabold text-primary mb-2 text-center">
          Database Initialization Failed
        </Text>
        <Text className="text-slate-500 text-center text-sm mb-8">
          {errorMessage}
        </Text>
        <TouchableOpacity
          onPress={handleRetry}
          className="w-full bg-primary py-4 rounded-xl items-center justify-center"
        >
          <Text className="text-white font-bold text-base">Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <>{children}</>;
};
