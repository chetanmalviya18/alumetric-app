import {
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import {
  COLORS,
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { OfflineBusinessReport } from "@/features/reports/services/ReportsService";
import { Ionicons } from "@expo/vector-icons";
import dayjs from "dayjs";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Rect, Text as SvgText } from "react-native-svg";

type DateRangeKey = "all" | "month" | "quarter" | "year";

const RANGE_OPTIONS: readonly IosSegmentOption<DateRangeKey>[] = [
  { key: "all", label: "All Time" },
  { key: "month", label: "This Month" },
  { key: "quarter", label: "3 Months" },
  { key: "year", label: "This Year" },
];

export default function ReportsScreen() {
  const [range, setRange] = useState<DateRangeKey>("all");
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<OfflineBusinessReport | null>(null);

  const fromIso = useMemo(() => {
    if (range === "month") return dayjs().startOf("month").toISOString();
    if (range === "quarter")
      return dayjs().subtract(3, "month").startOf("month").toISOString();
    if (range === "year") return dayjs().startOf("year").toISOString();
    return undefined;
  }, [range]);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getContainer().reportsService.getOfflineReport({
        fromIso,
      });
      setReport(data);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to load reports.",
      );
    } finally {
      setLoading(false);
    }
  }, [fromIso]);

  useFocusEffect(
    useCallback(() => {
      loadReport();
    }, [loadReport]),
  );

  const recentMonths = useMemo(
    () => (report?.monthlyRevenue ?? []).slice(-6),
    [report],
  );
  const maxBarValue = useMemo(
    () =>
      Math.max(
        1,
        ...recentMonths.map((m) => m.invoicedTotal),
      ),
    [recentMonths],
  );

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScreenHeader title="Shop Reports" />

        <ScrollView
          className="flex-1 px-4 pt-2"
          contentContainerStyle={{ paddingBottom: 44 }}
        >
          {/* Date Range Filter */}
          <View className="mb-4">
            <IosSegmentedControl
              options={RANGE_OPTIONS}
              selectedKey={range}
              onChange={setRange}
              scrollable
              compact
            />
          </View>

          {loading || !report ? (
            <View className="py-16 items-center">
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          ) : (
            <Animated.View key={range} entering={FadeInDown.duration(220)}>
              {/* KPI Cards */}
              <View className="flex-row gap-3 mb-3">
                <LinearGradient
                  colors={HERO_GRADIENT}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    flex: 1,
                    borderRadius: 24,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.22)",
                  }}
                >
                  <Text className="text-[11px] font-bold uppercase text-slate-200">
                    Invoiced ({report.invoiceCount})
                  </Text>
                  <Text className="text-[19px] font-extrabold text-white mt-1">
                    ₹{report.totalInvoicedVolume.toLocaleString("en-IN")}
                  </Text>
                </LinearGradient>
                <View
                  style={IOS_GLASS_SURFACE}
                  className="flex-1 rounded-3xl p-4"
                >
                  <Text className="text-[11px] font-semibold uppercase text-[#5E6B7A]">
                    Quoted ({report.quoteCount})
                  </Text>
                  <Text className="text-[19px] font-extrabold text-[#0F172A] mt-1">
                    ₹{report.totalQuotedVolume.toLocaleString("en-IN")}
                  </Text>
                </View>
              </View>

              <View className="flex-row gap-3 mb-4">
                <View
                  style={IOS_GLASS_SURFACE}
                  className="flex-1 rounded-3xl p-4"
                >
                  <Text className="text-[11px] font-semibold uppercase text-[#248A3D]">
                    Paid Bills
                  </Text>
                  <Text className="text-[17px] font-extrabold text-[#248A3D] mt-1">
                    ₹{report.paidInvoiceTotal.toLocaleString("en-IN")}
                  </Text>
                </View>
                <View
                  style={IOS_GLASS_SURFACE}
                  className="flex-1 rounded-3xl p-4"
                >
                  <Text className="text-[11px] font-semibold uppercase text-[#FF3B30]">
                    Unpaid Bills
                  </Text>
                  <Text className="text-[17px] font-extrabold text-[#FF3B30] mt-1">
                    ₹{report.pendingInvoiceTotal.toLocaleString("en-IN")}
                  </Text>
                </View>
              </View>

              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-4 flex-row justify-between items-center"
              >
                <View className="flex-row items-center gap-2.5">
                  <View className="h-8 w-8 rounded-full bg-[#E8EEF3] items-center justify-center">
                    <Ionicons
                      name="cash-outline"
                      size={17}
                      color={COLORS.primary}
                    />
                  </View>
                  <Text className="text-[14px] font-semibold text-[#0F172A]">
                    Payments Received
                  </Text>
                </View>
                <Text className="text-[16px] font-extrabold text-[#2b3d4f]">
                  ₹{report.recordedPaymentsTotal.toLocaleString("en-IN")}
                </Text>
              </View>

              {/* Monthly Bar Chart */}
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-4"
              >
                <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-3">
                  Monthly Sales
                </Text>
                {recentMonths.length === 0 ? (
                  <Text className="text-[13px] text-[#8E8E93] text-center py-6">
                    No invoice data in selected period.
                  </Text>
                ) : (
                  <View className="items-center">
                    <Svg width={300} height={150} viewBox="0 0 300 150">
                      {recentMonths.map((m, idx) => {
                        const colWidth = 300 / recentMonths.length;
                        const barW = Math.min(28, colWidth * 0.55);
                        const barH = Math.max(
                          4,
                          (m.invoicedTotal / maxBarValue) * 95,
                        );
                        const x = idx * colWidth + (colWidth - barW) / 2;
                        const y = 115 - barH;
                        return (
                          <React.Fragment key={m.monthKey}>
                            <Rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx={6}
                              fill="#2b3d4f"
                            />
                            <SvgText
                              x={x + barW / 2}
                              y={135}
                              fontSize={9}
                              fill="#5E6B7A"
                              fontWeight="bold"
                              textAnchor="middle"
                            >
                              {m.monthKey.slice(2)}
                            </SvgText>
                          </React.Fragment>
                        );
                      })}
                    </Svg>
                  </View>
                )}
              </View>

              {/* Top Categories */}
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl p-4">
                <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                  Most Ordered Items
                </Text>
                {report.topCategories.length === 0 ? (
                  <Text className="text-[13px] text-[#8E8E93] py-4 text-center">
                    No items billed yet.
                  </Text>
                ) : (
                  report.topCategories.slice(0, 8).map((cat, idx, arr) => (
                    <View
                      key={cat.category}
                      style={
                        idx < arr.length - 1
                          ? {
                              borderBottomWidth: StyleSheet.hairlineWidth,
                              borderBottomColor: "rgba(43, 61, 79, 0.08)",
                            }
                          : undefined
                      }
                      className="flex-row justify-between py-2.5"
                    >
                      <View className="flex-1 pr-2">
                        <Text className="text-[13px] font-bold text-[#0F172A]">
                          {cat.category}
                        </Text>
                        <Text className="text-[11px] text-[#5E6B7A]">
                          {cat.count} unit(s)
                        </Text>
                      </View>
                      <Text className="text-[13px] font-extrabold text-[#2b3d4f]">
                        ₹{cat.totalAmount.toLocaleString("en-IN")}
                      </Text>
                    </View>
                  ))
                )}
              </View>
            </Animated.View>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}
