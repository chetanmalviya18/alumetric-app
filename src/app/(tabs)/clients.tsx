import { getContainer } from "@/core/container";
import { Client } from "@/core/domain";
import { COLORS } from "@/core/theme/colors";
import { ClientCard } from "@/features/clients/components/ClientCard";
import ClientsHeader from "@/features/clients/components/ClientsHeader";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ClientsScreen() {
  const router = useRouter();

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
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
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
          renderItem={({ item }) => (
            <ClientCard
              id={item.id}
              name={item.fullName}
              phone={item.phoneNo}
              gstin={item.gstin}
              onDelete={handleDeleteClient}
            />
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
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
              <MaterialIcons name="person-off" size={48} color={"#cbd5e1"} />
              <Text className="text-slate-400 mt-4 font-medium">
                No clients found.
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        onPress={() => router.push("/client/create")}
        activeOpacity={0.9}
        className="absolute bottom-6 right-6 flex-row items-center gap-3 bg-primary px-6 py-4 rounded-full shadow-xl shadow-primary/40"
      >
        <MaterialIcons name="person-add" size={24} color={"white"} />
        <Text className="text-white font-extrabold text-sm uppercase tracking-wider">
          Add Client
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
