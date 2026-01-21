import { InvoiceCard } from "@/components/invoices/InvoiceCard";
import { InvoiceHistoryHeader } from "@/components/invoices/InvoiceHistoryHeader";
import InvoiceService from "@/services/invoice.service";
import { Invoice } from "@/types";
import { MaterialIcons } from "@expo/vector-icons";
import dayjs from "dayjs";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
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

  // Data State
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterType>("All");

  const fetchInvoices = async () => {
    try {
      const response = await InvoiceService.getAll();
      const list = Array.isArray(response) ? response : response.data || [];
      // Sort by newest first
      setInvoices(list.reverse());
    } catch (error) {
      console.error("Fetch invoices error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchInvoices();
    }, []),
  );

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      // Step A: Filter by Status tab
      const matchesStatus =
        activeFilter === "All" ||
        (activeFilter === "Paid" && inv.status === "PAID") ||
        (activeFilter === "Unpaid" && inv.status === "UNPAID");

      if (!matchesStatus) return false;

      // Step B: Filter by Search Text
      if (!searchQuery) return true;

      const query = searchQuery.toLowerCase();
      const clientName = inv.client?.full_name?.toLowerCase() || "";
      const invoiceNo = inv.invoiceNo?.toLowerCase() || "";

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
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <InvoiceCard
              id={item.id}
              invoiceNo={item.invoiceNo}
              clientName={item.client?.full_name || "Unknown Client"}
              date={dayjs(item.createdAt).format("DD MMM YYYY")}
              amount={Number(item.grandTotal)}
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

      {/* Floating Action Button (FAB) - Matches Mockup */}
      <TouchableOpacity
        // onPress={() => router.push("/client/create")}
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
