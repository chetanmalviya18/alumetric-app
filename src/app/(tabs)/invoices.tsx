import { ScalePressable } from "@/core/components/motion";
import { getContainer } from "@/core/container";
import { Invoice } from "@/core/domain";
import {
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_PILL,
} from "@/core/theme/colors";
import { InvoiceCard } from "@/features/invoices/components/InvoiceCard";
import {
  InvoiceFilterType,
  InvoiceHistoryHeader,
} from "@/features/invoices/components/InvoiceHistoryHeader";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";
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

const Invoices = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const fabBottom = Math.max(insets.bottom, 12) + 78;

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<InvoiceFilterType>("All");

  const fetchInvoices = useCallback(async () => {
    try {
      const list = await getContainer().invoiceService.getAll();
      setInvoices(list);
    } catch (error) {
      console.error("Fetch invoices error:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to load documents.",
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
      const docType = inv.docType ?? "INVOICE";
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Invoices" && docType === "INVOICE") ||
        (activeFilter === "Quotes" && docType === "QUOTE") ||
        (activeFilter === "Paid" &&
          docType === "INVOICE" &&
          inv.status === "PAID") ||
        (activeFilter === "Unpaid" &&
          docType === "INVOICE" &&
          inv.status === "UNPAID");

      if (!matchesFilter) return false;
      if (!query) return true;

      const clientName = inv.client?.fullName?.toLowerCase() || "";
      const invoiceNo = inv.invoiceNo.toLowerCase();

      return clientName.includes(query) || invoiceNo.includes(query);
    });
  }, [invoices, activeFilter, searchQuery]);

  const isQuoteTab = activeFilter === "Quotes";
  const isAllTab = activeFilter === "All";

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
      <InvoiceHistoryHeader
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
      />

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2b3d4f" />
        </View>
      ) : (
        <FlatList
          data={filteredInvoices}
          keyExtractor={(item) => item.id}
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeInDown.duration(220).delay(
                Math.min(index, 7) * 35,
              )}
            >
              <InvoiceCard
                id={item.id}
                invoiceNo={item.invoiceNo}
                docType={item.docType}
                clientName={item.client?.fullName || "Customer"}
                date={dayjs(item.createdAt).format("DD MMM YYYY")}
                amount={item.grandTotal}
                status={item.status}
              />
            </Animated.View>
          )}
          contentContainerStyle={{ padding: 16, paddingBottom: 170 }}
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
              <Ionicons name="receipt-outline" size={48} color="#94A3B8" />
              <Text className="text-[#5E6B7A] mt-4 font-medium text-[15px]">
                No {isQuoteTab ? "quotations" : "documents"} found.
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Separate Creation Actions */}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          right: 16,
          bottom: fabBottom,
          flexDirection: "row",
          gap: 10,
        }}
      >
        {isAllTab && (
          <ScalePressable
            onPress={() => router.push("/quote/create" as any)}
            style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
            className="rounded-full px-4 py-3.5 flex-row items-center gap-1.5"
          >
            <Ionicons
              name="document-text-outline"
              size={18}
              color="#2b3d4f"
            />
            <Text className="text-[#2b3d4f] font-semibold text-[14px]">
              New Quote
            </Text>
          </ScalePressable>
        )}

        <ScalePressable
          onPress={() =>
            router.push((isQuoteTab ? "/quote/create" : "/invoice/create") as any)
          }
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
              paddingHorizontal: 18,
              paddingVertical: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text className="text-white font-semibold text-[14px]">
              {isQuoteTab ? "New Quote" : "New Bill"}
            </Text>
          </LinearGradient>
        </ScalePressable>
      </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default Invoices;
