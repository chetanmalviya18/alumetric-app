import {
  IosGroupedSection,
  IosListRow,
  IosPrimaryButton,
} from "@/core/components/ios";
import { getContainer } from "@/core/container";
import { DashboardStats, Invoice } from "@/core/domain";
import { IOS_AMBIENT_GRADIENT } from "@/core/theme/colors";
import { ManagementGrid } from "@/features/dashboard/components/ActionGrid";
import { HomeHeader } from "@/features/dashboard/components/Header";
import { ReceivablesCard } from "@/features/dashboard/components/ReceivablesCard";
import dayjs from "dayjs";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [recentDocs, setRecentDocs] = useState<Invoice[]>([]);

  const [stats, setStats] = useState<DashboardStats>({
    totalVolume: 0,
    totalReceivable: 0,
    paidTotal: 0,
    unpaidTotal: 0,
    paidCount: 0,
    unpaidCount: 0,
    percentPaid: "0%",
  });

  const fetchDashboardData = useCallback(async () => {
    try {
      const container = getContainer();
      const [data, docs] = await Promise.all([
        container.dashboardService.getStats(),
        container.invoiceService.getAll(),
      ]);
      setStats(data);
      setRecentDocs(docs.slice(0, 4));
    } catch (error) {
      console.error("Error fetching dashboard data from HomeScreen:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [fetchDashboardData]),
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const formatMoney = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;
  const currentMonthLabel = dayjs().format("MMMM YYYY");

  if (loading) {
    return (
      <LinearGradient
        colors={IOS_AMBIENT_GRADIENT}
        style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
      >
        <ActivityIndicator size="large" color="#2b3d4f" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <HomeHeader />

        <ScrollView
          className="flex-1 px-4 pt-2"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#2b3d4f"
              colors={["#2b3d4f"]}
            />
          }
        >
          {/* Summary Hero Card */}
          <Animated.View entering={FadeInDown.duration(240)} className="mb-4">
            <View className="flex-row items-center justify-between px-4 mb-2">
              <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                Overview
              </Text>
              <Text className="text-[12px] font-medium text-[#5E6B7A]">
                {currentMonthLabel}
              </Text>
            </View>
            <ReceivablesCard
              total={formatMoney(stats.totalReceivable)}
              percentPaid={stats.percentPaid}
              totalVolume={formatMoney(stats.totalVolume)}
              paidAmount={formatMoney(stats.paidTotal)}
              paidSubtext={`${stats.paidCount} bills`}
              unpaidAmount={formatMoney(stats.unpaidTotal)}
              unpaidSubtext={`${stats.unpaidCount} pending`}
            />
          </Animated.View>

        {/* Separate Invoice & Quotation Primary Actions */}
        <Animated.View
          entering={FadeInDown.duration(240).delay(40)}
          className="mb-6 flex-row gap-3"
        >
          <View className="flex-1">
            <IosPrimaryButton
              title="New Invoice"
              icon="receipt-outline"
              onPress={() => router.push("/invoice/create")}
              variant="primary"
              compact
            />
          </View>
          <View className="flex-1">
            <IosPrimaryButton
              title="New Quote"
              icon="document-text-outline"
              onPress={() => router.push("/quote/create" as any)}
              variant="secondary"
              compact
            />
          </View>
        </Animated.View>

        {/* Workshop Grouped Menu */}
        <Animated.View
          entering={FadeInDown.duration(240).delay(80)}
          className="mb-6"
        >
          <ManagementGrid />
        </Animated.View>

        {/* Recent Bills Inset-Grouped List */}
        {recentDocs.length > 0 && (
          <Animated.View entering={FadeInDown.duration(240).delay(120)}>
            <IosGroupedSection
              header="Recent Bills"
              rightHeader={
                <TouchableOpacity
                  onPress={() => router.push("/(tabs)/invoices")}
                >
                  <Text className="text-[13px] font-semibold text-[#2b3d4f]">
                    See All
                  </Text>
                </TouchableOpacity>
              }
            >
              {recentDocs.map((doc, idx) => {
                const customerName = doc.client?.fullName || "Customer";
                const initial =
                  customerName.trim().charAt(0).toUpperCase() || "C";
                const isQuote = doc.docType === "QUOTE";
                const isPaid = doc.status === "PAID";
                const isLast = idx === recentDocs.length - 1;

                return (
                  <IosListRow
                    key={doc.id}
                    avatarText={initial}
                    title={customerName}
                    subtitle={`${doc.invoiceNo} • ${dayjs(doc.createdAt).format(
                      "DD MMM",
                    )}`}
                    rightElement={
                      <View className="items-end mr-1">
                        <Text className="text-[15px] font-semibold text-[#0F172A]">
                          {formatMoney(doc.grandTotal)}
                        </Text>
                        <Text
                          className={`text-[11px] font-semibold ${
                            isQuote
                              ? "text-[#8E8E93]"
                              : isPaid
                                ? "text-[#248A3D]"
                                : "text-[#FF3B30]"
                          }`}
                        >
                          {isQuote ? "Quote" : isPaid ? "Paid" : "Unpaid"}
                        </Text>
                      </View>
                    }
                    showChevron
                    showDivider={!isLast}
                    onPress={() => router.push(`/invoice/${doc.id}`)}
                  />
                );
              })}
            </IosGroupedSection>
          </Animated.View>
        )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
