import { ScalePressable } from "@/core/components/motion";
import { getContainer } from "@/core/container";
import { Client } from "@/core/domain";
import {
  COLORS,
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
} from "@/core/theme/colors";
import { ClientCard } from "@/features/clients/components/ClientCard";
import ClientsHeader from "@/features/clients/components/ClientsHeader";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function ClientsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fabBottom = Math.max(insets.bottom, 12) + 78;

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchClients = useCallback(async () => {
    try {
      const list = await getContainer().clientService.getAll();
      setClients(list);
    } catch (error) {
      console.error("Error fetching clients:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to load clients.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchClients();
    }, [fetchClients]),
  );

  const filteredClients = useMemo(() => {
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      return clients;
    }
    return clients.filter(
      (c) =>
        c.fullName.toLowerCase().includes(trimmed) ||
        (c.phoneNo ?? "").toLowerCase().includes(trimmed) ||
        (c.gstin ?? "").toLowerCase().includes(trimmed),
    );
  }, [clients, searchQuery]);

  const handleDeleteClient = (id: string, name: string) => {
    Alert.alert(
      "Remove Client",
      `Remove "${name}" from your active clients? Existing invoices will be preserved.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await getContainer().clientService.delete(id);
              await fetchClients();
            } catch (error) {
              Alert.alert(
                "Error",
                error instanceof Error
                  ? error.message
                  : "Failed to remove client.",
              );
            }
          },
        },
      ],
    );
  };

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
      <ClientsHeader searchQuery={searchQuery} onSearch={setSearchQuery} />

      {/* Main Content */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size={"large"} color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeInDown.duration(220).delay(
                Math.min(index, 7) * 35,
              )}
            >
              <ClientCard
                id={item.id}
                name={item.fullName}
                phone={item.phoneNo}
                gstin={item.gstin}
                onDelete={handleDeleteClient}
              />
            </Animated.View>
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 170 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchClients();
              }}
              colors={["#2b3d4f"]}
            />
          }
          ListEmptyComponent={
            <View className="items-center justify-center mt-20">
              <Ionicons name="people-outline" size={48} color="#94A3B8" />
              <Text className="text-[#5E6B7A] mt-4 font-medium text-[15px]">
                No customers found.
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button (FAB) */}
      <ScalePressable
        onPress={() => router.push("/client/create")}
        containerStyle={{ position: "absolute", right: 16, bottom: fabBottom }}
        style={{
          borderRadius: 999,
          overflow: "hidden",
          shadowColor: "#1e2b38",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.18,
          shadowRadius: 14,
          elevation: 6,
        }}
      >
        <LinearGradient
          colors={HERO_GRADIENT}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 999,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.28)",
            paddingHorizontal: 20,
            paddingVertical: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Ionicons name="person-add-outline" size={19} color="#FFFFFF" />
          <Text className="text-white font-semibold text-[15px]">
            Add Customer
          </Text>
        </LinearGradient>
      </ScalePressable>
      </SafeAreaView>
    </LinearGradient>
  );
}
