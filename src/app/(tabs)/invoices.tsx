import { getContainer } from "@/core/container";
import { Invoice } from "@/core/domain";
import { InvoiceCard } from "@/features/invoices/components/InvoiceCard";
import { InvoiceHistoryHeader } from "@/features/invoices/components/InvoiceHistoryHeader";
import { MaterialIcons } from "@expo/vector-icons";
import dayjs from "dayjs";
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

type FilterType = "All" | "Paid" | "Unpaid";

const Invoices = () => {
  const router = useRouter();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");

  const fetchInvoices = useCallback(async () => {
    try {
      const list = await getContainer().invoiceService.getAll();
      setInvoices(list);
    } catch (error) {
      console.error("Fetch invoices error:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to load invoices.",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchInvoices();
    }, [fetchInvoices]),
  );

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return invoices.filter((inv) => {
      const matchesStatus =
        activeFilter === "All" ||
        (activeFilter === "Paid" && inv.status === "PAID") ||
        (activeFilter === "Unpaid" && inv.status === "UNPAID");

      if (!matchesStatus) return false;
      if (!query) return true;

      const clientName = inv.client?.fullName?.toLowerCase() || "";
      const invoiceNo = inv.invoiceNo.toLowerCase();

      return clientName.includes(query) || invoiceNo.includes(query);
    });
  }, [invoices, activeFilter, searchQuery]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <InvoiceHistoryHeader
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {/* Main List */}
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2b3d4f" />
        </View>
      ) : (
        <FlatList
          data={filteredInvoices}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <InvoiceCard
              id={item.id}
              invoiceNo={item.invoiceNo}
              clientName={item.client?.fullName || "Unknown Client"}
              date={dayjs(item.createdAt).format("DD MMM YYYY")}
              amount={item.grandTotal}
              status={item.status}
            />
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchInvoices();
              }}
              colors={["#2b3d4f"]}
            />
          }
          ListEmptyComponent={
            <View className="items-center justify-center mt-20">
              <MaterialIcons name="receipt" size={48} color="#cbd5e1" />
              <Text className="text-slate-400 mt-4 font-medium">
                No invoices found.
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        onPress={() => router.push("/invoice/create")}
        activeOpacity={0.9}
        className="absolute bottom-6 right-6 flex-row items-center gap-3 bg-primary px-6 py-4 rounded-full shadow-xl shadow-primary/40"
      >
        <MaterialIcons name="description" size={24} color={"white"} />
        <Text className="text-white font-extrabold text-sm uppercase tracking-wider">
          New Invoice
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default Invoices;
