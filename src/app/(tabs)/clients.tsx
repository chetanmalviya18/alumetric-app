import { ClientCard } from "@/components/clients/ClientCard";
import ClientsHeader from "@/components/clients/ClientsHeader";
import ClientService from "@/services/client.service";
import { COLORS } from "@/theme/colors";
import { Client } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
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
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchClients = async () => {
    try {
      const res = await ClientService.getAll();
      const list = Array.isArray(res) ? res : res.data || [];
      setClients(list);
      setFilteredClients(list);
    } catch (error) {
      console.error("Error fetching clients:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchClients();
    }, []),
  );

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (!text) {
      setFilteredClients(clients);
      return;
    }
    const lowerText = text.toLowerCase();
    const filtered = clients.filter(
      (c) =>
        c.full_name.toLowerCase().includes(lowerText) ||
        (c.gstin && c.gstin.toLowerCase().includes(lowerText)),
    );
    setFilteredClients(filtered);
  };
  return (
    <SafeAreaView className="flex-1 bg-[#F2F2F2]" edges={["top"]}>
      <ClientsHeader searchQuery={searchQuery} onSearch={handleSearch} />

      {/* Main Content */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size={"large"} color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredClients}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <ClientCard
              id={item.id}
              name={item.full_name}
              phone={item.phone_no}
              gstin={item.gstin}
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
        // onPress= {() => router.push("/client/create")}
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
