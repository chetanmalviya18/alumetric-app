import {
  AnimatedProgressBar,
  ScalePressable,
} from "@/core/components/motion";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import { DimensionUnit, formatDimension } from "@/core/domain";
import {
  COLORS,
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_DOCK,
  IOS_GLASS_PILL,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { ProjectMaterialPlan } from "@/features/materials/services/MaterialPlanService";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function ProjectMaterialPlanScreen() {
  const insets = useSafeAreaInsets();
  const { invoiceId, clientId, title } = useLocalSearchParams<{
    invoiceId?: string;
    clientId?: string;
    title?: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [postingOffcuts, setPostingOffcuts] = useState(false);
  const [matchShopStock, setMatchShopStock] = useState(true);
  const [matchFinishColor, setMatchFinishColor] = useState(true);
  const [unit, setUnit] = useState<DimensionUnit>("inch");
  const [plan, setPlan] = useState<ProjectMaterialPlan | null>(null);

  useEffect(() => {
    let active = true;
    const container = getContainer();

    container.settingsService
      .getSettings()
      .then(async (settings) => {
        if (!active) return;
        if (settings.dimensionUnit) setUnit(settings.dimensionUnit);

        if (invoiceId) {
          const res = await container.materialPlanService.buildPlanForInvoice(
            invoiceId,
            { matchShopStock, matchFinishColor },
          );
          if (active) setPlan(res);
        } else if (clientId) {
          const res = await container.materialPlanService.buildPlanForClient(
            clientId,
            { matchShopStock, matchFinishColor },
          );
          if (active) setPlan(res);
        } else {
          if (active) setPlan(null);
        }
      })
      .catch((error) => {
        if (!active) return;
        Alert.alert(
          "Error",
          error instanceof Error
            ? error.message
            : "Failed to compute material plan.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [invoiceId, clientId, matchShopStock, matchFinishColor]);

  const docTitle = title || (invoiceId ? "Document Cut Plan" : "Client Material Plan");

  const allOffcuts =
    plan?.barPlans.flatMap((b) => b.reusableOffcuts) ?? [];

  const handlePostOffcuts = async () => {
    if (allOffcuts.length === 0) {
      Alert.alert(
        "No Leftover Pieces",
        'No usable leftover pieces (12" or more) found.',
      );
      return;
    }
    setPostingOffcuts(true);
    try {
      const saved = await getContainer().shopStockService.postOffcuts(
        allOffcuts,
        docTitle,
      );
      Alert.alert(
        "Shop Stock Updated",
        `Saved ${saved.length} leftover piece(s) to Shop Stock.`,
      );
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Could not post offcuts.",
      );
    } finally {
      setPostingOffcuts(false);
    }
  };

  const handleExportPdf = async () => {
    if (!plan) return;
    setExporting(true);
    try {
      await getContainer().pdfService.sharePurchasePlanPdf(
        docTitle,
        {
          summary: plan.summary,
          barPlans: plan.barPlans,
          acpPlan: plan.acpPlan,
          jaliPlan: plan.jaliPlan,
        },
        unit,
      );
    } catch (error) {
      Alert.alert(
        "Export Failed",
        error instanceof Error ? error.message : "Could not export Purchase Plan PDF.",
      );
    } finally {
      setExporting(false);
    }
  };

  const totalNewBars =
    plan?.barPlans.reduce((s, b) => s + b.newBarsToPurchase, 0) ?? 0;
  const totalStockBars =
    plan?.barPlans.reduce((s, b) => s + b.inventoryBarsUsed, 0) ?? 0;

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScreenHeader title="Material Plan" />

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : !plan || plan.summary.totalUnits === 0 ? (
          <View className="flex-1 items-center justify-center px-6">
            <Ionicons name="cube-outline" size={40} color="#94A3B8" />
            <Text className="text-[15px] font-semibold text-[#5E6B7A] mt-3">
              No items found to plan material
            </Text>
          </View>
        ) : (
          <ScrollView
            className="flex-1 px-4 pt-3"
            contentContainerStyle={{ paddingBottom: 130 }}
          >
            {/* Summary KPI Row */}
            <Animated.View
              entering={FadeInDown.duration(220)}
              className="flex-row gap-2.5 mb-4"
            >
              <LinearGradient
                colors={HERO_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  flex: 1,
                  borderRadius: 24,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.22)",
                }}
              >
                <Text className="text-[10px] font-bold uppercase text-slate-200">
                  New Bars to Buy
                </Text>
                <Text className="text-[22px] font-extrabold text-white mt-1">
                  {totalNewBars}
                </Text>
              </LinearGradient>
              <View
                style={IOS_GLASS_SURFACE}
                className="flex-1 rounded-3xl p-3.5"
              >
                <Text className="text-[10px] font-semibold uppercase text-[#5E6B7A]">
                  From Shop Stock
                </Text>
                <Text className="text-[22px] font-extrabold text-[#0F172A] mt-1">
                  {totalStockBars}
                </Text>
              </View>
              <View
                style={IOS_GLASS_SURFACE}
                className="flex-1 rounded-3xl p-3.5"
              >
                <Text className="text-[10px] font-semibold uppercase text-[#5E6B7A]">
                  Sealant
                </Text>
                <Text className="text-[22px] font-extrabold text-[#2b3d4f] mt-1">
                  {plan.summary.totalSealantRunningFeet.toFixed(0)} ft
                </Text>
              </View>
            </Animated.View>

            {/* Matching Toggles */}
            <View
              style={IOS_GLASS_SURFACE}
              className="rounded-3xl p-4 mb-4 gap-2.5"
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-[14px] font-semibold text-[#0F172A]">
                  Use Shop Stock First
                </Text>
                <Switch
                  value={matchShopStock}
                  onValueChange={setMatchShopStock}
                  trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                  thumbColor="#FFFFFF"
                />
              </View>
              {matchShopStock && (
                <View
                  style={{
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: "rgba(43, 61, 79, 0.08)",
                  }}
                  className="flex-row items-center justify-between pt-2.5"
                >
                  <Text className="text-[14px] font-semibold text-[#0F172A]">
                    Only Same Color Stock
                  </Text>
                  <Switch
                    value={matchFinishColor}
                    onValueChange={setMatchFinishColor}
                    trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              )}
            </View>

            {/* Aluminium Bar Cutting Plan */}
            <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] px-1 mb-2">
              Bar Cutting Plan
            </Text>
            {plan.barPlans.map((sec, idx) => (
              <View
                key={`${sec.sectionName}-${idx}`}
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-3"
              >
                <View className="flex-row justify-between items-center mb-2">
                  <View className="flex-1 pr-2">
                    <Text className="text-[14px] font-bold text-[#0F172A]">
                      {sec.sectionName}
                    </Text>
                    <Text className="text-[11px] text-[#5E6B7A]">
                      Finish: {sec.finishColor} • Bar:{" "}
                      {formatDimension(sec.stockLengthInches, unit)}
                    </Text>
                  </View>
                  <Text className="text-[12px] font-bold text-[#248A3D]">
                    Buy {sec.newBarsToPurchase} • {sec.utilizationPercent}%
                  </Text>
                </View>
                <View className="mb-2.5">
                  <AnimatedProgressBar
                    percent={sec.utilizationPercent}
                    height={5}
                    fillColor="#34C759"
                    trackColor="#E2E8F0"
                  />
                </View>

                {sec.barPlans.map((bar) => (
                  <View
                    key={bar.barIndex}
                    className="bg-[#F1F5F9] rounded-2xl p-3 mb-2"
                  >
                    <Text className="text-[12px] font-bold text-[#0F172A]">
                      Bar #{bar.barIndex} (
                      {bar.source === "INVENTORY" ? "Shop Stock" : "New Bar"})
                    </Text>
                    <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                      Cuts:{" "}
                      {bar.segments
                        .map((s) => formatDimension(s.cutLengthInches, unit))
                        .join(" + ")}
                    </Text>
                    <Text className="text-[11px] text-[#8E8E93] mt-0.5">
                      Waste: {formatDimension(bar.wasteInches, unit)}
                      {bar.reusableOffcutInches > 0
                        ? ` • Leftover: ${formatDimension(bar.reusableOffcutInches, unit)}`
                        : ""}
                    </Text>
                  </View>
                ))}
              </View>
            ))}

            {/* ACP & Mesh */}
            {(plan.acpPlan.sheetsRequired > 0 ||
              plan.jaliPlan.rollsRequired > 0) && (
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-3 gap-1.5"
              >
                <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
                  ACP Sheets &amp; Mesh Rolls
                </Text>
                {plan.acpPlan.sheetsRequired > 0 && (
                  <Text className="text-[13px] text-[#0F172A]">
                    ACP Sheets (4×8 ft):{" "}
                    <Text className="font-bold">
                      {plan.acpPlan.sheetsRequired} sheet(s)
                    </Text>{" "}
                    ({plan.acpPlan.utilizationPercent}% used)
                  </Text>
                )}
                {plan.jaliPlan.rollsRequired > 0 && (
                  <Text className="text-[13px] text-[#0F172A]">
                    Mosquito Mesh (4 ft roll):{" "}
                    <Text className="font-bold">
                      {plan.jaliPlan.totalLinearFeet} ft (
                      {plan.jaliPlan.rollsRequired} roll)
                    </Text>
                  </Text>
                )}
              </View>
            )}

            {/* Glass Cut Schedule */}
            {plan.summary.glassCuts.length > 0 && (
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-3"
              >
                <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                  Glass Cutting List
                </Text>
                {plan.summary.glassCuts.map((g, idx) => (
                  <View
                    key={`glass-${idx}`}
                    style={
                      idx < plan.summary.glassCuts.length - 1
                        ? {
                            borderBottomWidth: StyleSheet.hairlineWidth,
                            borderBottomColor: "rgba(43, 61, 79, 0.08)",
                          }
                        : undefined
                    }
                    className="flex-row justify-between py-2"
                  >
                    <Text className="text-[13px] text-[#0F172A]">
                      {g.label} (Qty {g.quantity})
                    </Text>
                    <Text className="text-[13px] font-bold text-[#2b3d4f]">
                      {formatDimension(g.widthInches, unit)} ×{" "}
                      {formatDimension(g.heightInches, unit)}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Hardware Checklist */}
            {plan.summary.hardwareItems.length > 0 && (
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl p-4">
                <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                  Hardware Checklist
                </Text>
                {plan.summary.hardwareItems.map((h, idx) => (
                  <View
                    key={`hw-${idx}`}
                    className="flex-row justify-between py-1.5"
                  >
                    <Text className="text-[13px] text-[#0F172A]">{h.name}</Text>
                    <Text className="text-[13px] font-bold text-[#2b3d4f]">
                      {h.quantity} {h.unit}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </ScrollView>
        )}

        {plan && plan.summary.totalUnits > 0 && (
          <View
            style={[
              IOS_GLASS_DOCK,
              {
                position: "absolute",
                left: 16,
                right: 16,
                bottom: Math.max(insets.bottom, 12),
                borderRadius: 32,
                padding: 10,
                flexDirection: "row",
                gap: 10,
              },
            ]}
          >
            <ScalePressable
              onPress={handlePostOffcuts}
              disabled={postingOffcuts || allOffcuts.length === 0}
              containerClassName="flex-1"
              style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
              className="h-[50px] rounded-full items-center justify-center px-3"
            >
              <Text className="text-[#2b3d4f] font-semibold text-[13px]">
                {postingOffcuts
                  ? "Saving..."
                  : `Save Leftovers (${allOffcuts.length})`}
              </Text>
            </ScalePressable>
            <ScalePressable
              onPress={handleExportPdf}
              disabled={exporting}
              containerClassName="flex-1"
              style={{
                borderRadius: 999,
                overflow: "hidden",
                shadowColor: "#1e2b38",
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.16,
                shadowRadius: 12,
                elevation: 5,
              }}
            >
              <LinearGradient
                colors={HERO_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  height: 50,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: "rgba(255, 255, 255, 0.24)",
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <Ionicons
                  name="document-text-outline"
                  size={18}
                  color="#FFFFFF"
                />
                <Text className="text-white font-semibold text-[13px]">
                  {exporting ? "Creating PDF..." : "Material Plan PDF"}
                </Text>
              </LinearGradient>
            </ScalePressable>
          </View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
