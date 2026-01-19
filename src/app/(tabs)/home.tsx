import { MaterialIcons } from "@expo/vector-icons";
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
import { SafeAreaView } from "react-native-safe-area-context";

// Import Reusable Components
import { HomeHeader } from "@/components/dashboard/Header";
import { ReceivablesCard } from "@/components/dashboard/ReceivablesCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { ManagementGrid } from "@/components/ui/ActionGrid";
import DashBoardService from "@/services/dashboard.service";

export default function HomeScreen() {
  const router = useRouter();

  // 1. Loading & Refreshing States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  //2. Data State
  const [stats, setStats] = useState({
    totalReceivables: 0,
    paidTotal: 0,
    unpaidTotal: 0,
    paidCount: 0,
    unpaidCount: 0,
    percentPaid: "0%",
  });

  // 3. Fetch Function
  const fetchDashboardData = async () => {
    try {
      const data = await DashBoardService.getStats();
      setStats({
        totalReceivables: data.totalReceivable,
        paidTotal: data.paidTotal,
        unpaidTotal: data.unpaidTotal,
        paidCount: data.paidCount,
        unpaidCount: data.unpaidCount,
        percentPaid: data.percentPaid,
      });
    } catch (error) {
      console.error("Error fetching dashboard data from HomeScreen:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 4. Load data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, []),
  );

  // 5. Pull to Refresh logic
  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // Helper to format currency
  const formatMoney = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#2b3d4f" />
        <Text className="text-slate-400 mt-4 font-bold text-xs uppercase tracking-widest">
          Loading Business Data...
        </Text>
      </View>
    );
  }
  return (
    <SafeAreaView className="flex-1 bg-[#F2F2F2]">
      <HomeHeader />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2b3d4f"]}
          />
        }
      >
        {/* Primary Action */}
        <TouchableOpacity
          // onPress={() => router.push("/invoice/create")}
          activeOpacity={0.9}
          className="w-full bg-primary py-5 px-6 rounded-xl flex-row items-center justify-between shadow-lg shadow-primary/30 mb-8"
        >
          <View className="flex-row items-center gap-4">
            <View className="bg-white/10 p-2 rounded-lg">
              <MaterialIcons name="post-add" size={24} color="white" />
            </View>
            <Text className="text-white text-lg font-bold tracking-tight">
              Create New Invoice
            </Text>
          </View>
          <MaterialIcons
            name="arrow-forward-ios"
            size={16}
            color="rgba(255,255,255,0.5)"
          />
        </TouchableOpacity>

        {/* Overview Section */}
        <View className="flex-row items-baseline justify-between mb-4">
          <Text className="text-xl font-extrabold text-primary tracking-tight">
            Business Overview
          </Text>
          <Text className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
            July 2024
          </Text>
        </View>

        <View className="gap-4 mb-8">
          <ReceivablesCard
            total={formatMoney(stats.totalReceivables)}
            percentPaid={stats.percentPaid}
          />

          <View className="flex-row gap-4">
            <StatCard
              label="Paid"
              amount={formatMoney(stats.paidTotal)}
              subtext={`${stats.paidCount} Invoices`}
              type="success"
            />
            <StatCard
              label="Unpaid"
              amount={formatMoney(stats.unpaidTotal)}
              subtext={`${stats.unpaidCount} Pending`}
              type="danger"
            />
          </View>
        </View>

        {/* Management Grid */}
        <Text className="text-xl font-extrabold text-primary tracking-tight mb-4">
          Management
        </Text>
        <ManagementGrid />
      </ScrollView>
    </SafeAreaView>
  );
}
