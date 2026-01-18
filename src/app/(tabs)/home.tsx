import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Import Reusable Components
import { HomeHeader } from "@/components/dashboard/Header";
import { ReceivablesCard } from "@/components/dashboard/ReceivablesCard";
import { StatCard } from "@/components/dashboard/StatCard";
import { ManagementGrid } from "@/components/ui/ActionGrid";

export default function HomeScreen() {
  const router = useRouter();

  // Local state for now (Ready to be replaced by API)
  const [stats, setStats] = useState({
    total: "₹1,24,500",
    paid: "₹95,000",
    unpaid: "₹29,500",
    percentPaid: "76%",
  });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <HomeHeader />

      <ScrollView
        className="flex-1 px-6 pt-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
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
            total={stats.total}
            percentPaid={stats.percentPaid}
          />

          <View className="flex-row gap-4">
            <StatCard
              label="Paid"
              amount={stats.paid}
              subtext="12 Invoices"
              type="success"
            />
            <StatCard
              label="Unpaid"
              amount={stats.unpaid}
              subtext="4 Overdue"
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
