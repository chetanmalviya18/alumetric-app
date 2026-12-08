import {
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import { ScalePressable } from "@/core/components/motion";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import {
  calculateItem,
  calculateTotalSqftSum,
  COLOR_OPTIONS,
  DimensionUnit,
  formatDimension,
  formatDimensionForInput,
  parseDimensionToInches,
  QuickCalculation,
  resolveDefaultRateForSelection,
  round2,
  TYPOLOGY_CATALOG,
  TypologyFamily,
} from "@/core/domain";
import {
  COLORS,
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_DOCK,
  IOS_GLASS_PILL,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { QuickCalculationOutput } from "@/features/calculator/services/QuickCalculatorService";
import { FabricationDiagram } from "@/features/drawing/FabricationDiagram";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type OutputTab = "cutlist" | "nesting" | "costing";

const UNIT_SEGMENTS: readonly IosSegmentOption<DimensionUnit>[] = [
  { key: "inch", label: "Inch" },
  { key: "feet", label: "Feet" },
  { key: "mm", label: "MM" },
];

const OUTPUT_TAB_SEGMENTS: readonly IosSegmentOption<OutputTab>[] = [
  { key: "cutlist", label: "Cutting Sizes" },
  { key: "nesting", label: "Bar Plan" },
  { key: "costing", label: "Cost Estimate" },
];

const FAMILY_FILTERS: { key: "all" | TypologyFamily; label: string }[] = [
  { key: "all", label: "All" },
  { key: "sliding", label: "Sliding" },
  { key: "casement", label: "Openable" },
  { key: "fixed", label: "Fixed" },
  { key: "door", label: "Doors" },
  { key: "partition", label: "Partitions" },
  { key: "ventilator", label: "Ventilators" },
];

const STOCK_LENGTH_OPTIONS = [12, 15, 16, 18, 20] as const;

export default function QuickCalculatorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [familyFilter, setFamilyFilter] = useState<"all" | TypologyFamily>("all");
  const [typologySlug, setTypologySlug] = useState("sliding_18mm_2t");
  const [unit, setUnit] = useState<DimensionUnit>("inch");
  const [widthText, setWidthText] = useState("60");
  const [heightText, setHeightText] = useState("48");
  const [qtyText, setQtyText] = useState("1");
  const [rateText, setRateText] = useState("350");
  const [finishColor, setFinishColor] = useState<string>(COLOR_OPTIONS[0]);
  const [includeGrill, setIncludeGrill] = useState(false);
  const [stockLengthFt, setStockLengthFt] = useState<number>(16);

  const [activeTab, setActiveTab] = useState<OutputTab>("cutlist");
  const [calcTitle, setCalcTitle] = useState("");
  const [result, setResult] = useState<QuickCalculationOutput | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [savedList, setSavedList] = useState<QuickCalculation[]>([]);

  useEffect(() => {
    let active = true;
    const container = getContainer();
    Promise.all([
      container.settingsService.getSettings(),
      container.quickCalculatorService.getSavedCalculations(),
    ])
      .then(([settings, saved]) => {
        if (!active) return;
        if (settings.dimensionUnit) {
          setUnit(settings.dimensionUnit);
        }
        if (settings.defaultStockLengthFt) {
          setStockLengthFt(settings.defaultStockLengthFt);
        }
        const defaultRate = resolveDefaultRateForSelection(settings);
        if (defaultRate > 0) {
          setRateText(String(defaultRate));
        }
        setSavedList(saved);
      })
      .catch((err) => {
        console.error("Failed to initialize calculator state:", err);
      });

    return () => {
      active = false;
    };
  }, []);

  const widthInches = useMemo(
    () => parseDimensionToInches(widthText, unit) ?? 0,
    [widthText, unit],
  );
  const heightInches = useMemo(
    () => parseDimensionToInches(heightText, unit) ?? 0,
    [heightText, unit],
  );
  const quantity = useMemo(() => {
    const parsed = parseInt(qtyText, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }, [qtyText]);
  const ratePerSqft = useMemo(() => {
    const parsed = parseFloat(rateText);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [rateText]);

  const filteredTypologies = useMemo(
    () =>
      familyFilter === "all"
        ? TYPOLOGY_CATALOG
        : TYPOLOGY_CATALOG.filter((t) => t.family === familyFilter),
    [familyFilter],
  );

  const activeTypology = useMemo(
    () =>
      TYPOLOGY_CATALOG.find((t) => t.slug === typologySlug) ??
      TYPOLOGY_CATALOG[0],
    [typologySlug],
  );

  useEffect(() => {
    let active = true;
    if (widthInches <= 0 || heightInches <= 0) {
      return () => {
        active = false;
      };
    }

    getContainer()
      .quickCalculatorService.calculate(
        {
          typologySlug,
          widthInches,
          heightInches,
          quantity,
          finishColor,
          includeGrill,
        },
        { stockLengthFt },
      )
      .then((out) => {
        if (active) {
          setResult(out);
          setCalculating(false);
        }
      })
      .catch(() => {
        if (active) {
          setResult(null);
          setCalculating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    typologySlug,
    widthInches,
    heightInches,
    quantity,
    finishColor,
    includeGrill,
    stockLengthFt,
  ]);

  const activeResult =
    widthInches > 0 && heightInches > 0 ? result : null;

  const handleUnitChange = (nextUnit: DimensionUnit) => {
    if (nextUnit === unit) return;
    if (widthInches > 0) {
      setWidthText(formatDimensionForInput(widthInches, nextUnit));
    }
    if (heightInches > 0) {
      setHeightText(formatDimensionForInput(heightInches, nextUnit));
    }
    setUnit(nextUnit);
  };

  const handleSaveSnapshot = async () => {
    if (widthInches <= 0 || heightInches <= 0) {
      Alert.alert("Invalid Dimensions", "Enter positive width and height.");
      return;
    }
    const title =
      calcTitle.trim() ||
      `${activeTypology.shortTitle} (${formatDimension(widthInches, unit)} × ${formatDimension(heightInches, unit)})`;
    try {
      const saved = await getContainer().quickCalculatorService.saveCalculation({
        title,
        typologySlug,
        widthInches,
        heightInches,
        quantity,
        configJson: JSON.stringify({ finishColor, includeGrill, ratePerSqft }),
      });
      setSavedList((prev) => [saved, ...prev]);
      setCalcTitle("");
      Alert.alert("Saved", `"${saved.title}" saved offline.`);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Could not save calculation.",
      );
    }
  };

  const handleLoadSaved = (item: QuickCalculation) => {
    setTypologySlug(item.typologySlug);
    setQtyText(String(item.quantity));
    setWidthText(formatDimensionForInput(item.widthInches, unit));
    setHeightText(formatDimensionForInput(item.heightInches, unit));
    try {
      const cfg = JSON.parse(item.configJson || "{}") as {
        finishColor?: string;
        includeGrill?: boolean;
        ratePerSqft?: number;
      };
      if (cfg.finishColor) setFinishColor(cfg.finishColor);
      if (typeof cfg.includeGrill === "boolean") setIncludeGrill(cfg.includeGrill);
      if (cfg.ratePerSqft) setRateText(String(cfg.ratePerSqft));
    } catch {
      // Ignore optional config parse error
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await getContainer().quickCalculatorService.deleteCalculation(id);
      setSavedList((prev) => prev.filter((x) => x.id !== id));
    } catch {
      Alert.alert("Error", "Failed to delete saved calculation.");
    }
  };

  const handleExportPdf = async () => {
    if (!activeResult) {
      Alert.alert("Missing Data", "Enter valid dimensions first.");
      return;
    }
    setExporting(true);
    try {
      await getContainer().pdfService.shareCutListPdf(
        calcTitle.trim() || activeTypology.title,
        activeResult.cutList,
        activeResult.barPlans,
        unit,
      );
    } catch (error) {
      Alert.alert(
        "Export Failed",
        error instanceof Error ? error.message : "Could not export cut-list PDF.",
      );
    } finally {
      setExporting(false);
    }
  };

  const handleSendToDocument = (
    pathname: "/invoice/create" | "/quote/create",
  ) => {
    if (widthInches <= 0 || heightInches <= 0) {
      Alert.alert("Invalid Dimensions", "Enter positive width and height.");
      return;
    }
    router.push({
      pathname,
      params: {
        prefillName: activeTypology.title,
        prefillTypology: activeTypology.slug,
        prefillWidth: String(round2(widthInches)),
        prefillHeight: String(round2(heightInches)),
        prefillQty: String(quantity),
        prefillRate: String(ratePerSqft || 350),
        prefillColor: finishColor,
        ...(activeResult
          ? { prefillSqft: String(activeResult.cutList.unitBillableSqft) }
          : {}),
      },
    } as any);
  };

  const totalBillableSqft = activeResult
    ? calculateTotalSqftSum([
        { totalSqft: activeResult.cutList.unitBillableSqft, quantity },
      ])
    : 0;

  const estimatedTotal = activeResult
    ? calculateItem({
        name: activeTypology.title,
        length: widthInches,
        width: heightInches,
        billableSqft: activeResult.cutList.unitBillableSqft,
        rate: ratePerSqft,
        quantity,
      }).total
    : 0;

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScreenHeader title="Quick Size & Cut Calc" />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            className="flex-1 px-4 pt-3"
            contentContainerStyle={{ paddingBottom: 130 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Saved Calculations Strip */}
            {savedList.length > 0 && (
              <View className="mb-5">
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] px-1 mb-2">
                  Saved Calculations ({savedList.length})
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">
                    {savedList.map((item) => (
                      <View
                        key={item.id}
                        style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
                        className="flex-row items-center rounded-full px-3.5 py-2 gap-2"
                      >
                        <TouchableOpacity onPress={() => handleLoadSaved(item)}>
                          <Text className="text-[12px] font-bold text-[#2b3d4f]">
                            {item.title}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDeleteSaved(item.id)}
                        >
                          <Ionicons
                            name="close-circle"
                            size={16}
                            color="#94A3B8"
                          />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </View>
            )}

            {/* Family Filter + Typology Picker */}
            <View className="mb-5">
              <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A] px-1 mb-2">
                1. Pick Design Type
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-3"
              >
                <View className="flex-row gap-2">
                  {FAMILY_FILTERS.map((fam) => {
                    const active = familyFilter === fam.key;
                    return (
                      <TouchableOpacity
                        key={fam.key}
                        onPress={() => setFamilyFilter(fam.key)}
                        style={
                          active
                            ? {
                                backgroundColor: "#2b3d4f",
                                borderColor: "#2b3d4f",
                                borderWidth: 1,
                              }
                            : {
                                backgroundColor: "#FFFFFF",
                                borderColor: "#E2E8F0",
                                borderWidth: 1,
                              }
                        }
                        className="px-4 py-2 rounded-full"
                      >
                        <Text
                          className={`text-[12px] font-semibold ${
                            active ? "text-white" : "text-[#0F172A]"
                          }`}
                        >
                          {fam.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View className="flex-row gap-2.5">
                  {filteredTypologies.map((typ) => {
                    const selected = typ.slug === typologySlug;
                    return (
                      <TouchableOpacity
                        key={typ.slug}
                        onPress={() => setTypologySlug(typ.slug)}
                        style={
                          selected
                            ? {
                                backgroundColor: "#E8EEF3",
                                borderColor: "#2b3d4f",
                                borderWidth: 2,
                              }
                            : {
                                backgroundColor: "#FCFDFE",
                                borderColor: "#E2E8F0",
                                borderWidth: 1,
                              }
                        }
                        className="px-4 py-3 rounded-2xl min-w-[148px]"
                      >
                        <Text className="text-[10px] font-bold uppercase text-[#5E6B7A]">
                          {typ.seriesLabel}
                        </Text>
                        <Text
                          className={`text-[13px] font-bold mt-0.5 ${
                            selected ? "text-[#2b3d4f]" : "text-[#0F172A]"
                          }`}
                        >
                          {typ.shortTitle}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            </View>

            {/* Dimensions & Unit Card */}
            <View
              style={IOS_GLASS_SURFACE}
              className="rounded-3xl p-4 mb-5"
            >
              <View className="flex-row items-center justify-between mb-3 gap-2">
                <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                  2. Dimensions &amp; Finish
                </Text>
                <View className="w-44">
                  <IosSegmentedControl
                    options={UNIT_SEGMENTS}
                    selectedKey={unit}
                    onChange={handleUnitChange}
                    compact
                  />
                </View>
              </View>

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-[10px] font-semibold uppercase text-[#5E6B7A] mb-1">
                    Width ({unit === "inch" ? "in / frac" : unit})
                  </Text>
                  <TextInput
                    className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[16px] font-bold text-[#0F172A]"
                    placeholder={unit === "inch" ? "e.g. 60 1/2" : "0"}
                    placeholderTextColor="#94A3B8"
                    keyboardType={unit === "inch" ? "default" : "numeric"}
                    value={widthText}
                    onChangeText={setWidthText}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-semibold uppercase text-[#5E6B7A] mb-1">
                    Height ({unit === "inch" ? "in / frac" : unit})
                  </Text>
                  <TextInput
                    className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[16px] font-bold text-[#0F172A]"
                    placeholder={unit === "inch" ? "e.g. 48 1/4" : "0"}
                    placeholderTextColor="#94A3B8"
                    keyboardType={unit === "inch" ? "default" : "numeric"}
                    value={heightText}
                    onChangeText={setHeightText}
                  />
                </View>
              </View>

              <View className="flex-row gap-3 mb-3">
                <View className="flex-1">
                  <Text className="text-[10px] font-semibold uppercase text-[#5E6B7A] mb-1">
                    Quantity
                  </Text>
                  <TextInput
                    className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[16px] font-bold text-[#0F172A]"
                    keyboardType="numeric"
                    value={qtyText}
                    onChangeText={setQtyText}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-semibold uppercase text-[#5E6B7A] mb-1">
                    Rate / Sqft (₹)
                  </Text>
                  <TextInput
                    className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[16px] font-bold text-[#0F172A]"
                    keyboardType="numeric"
                    value={rateText}
                    onChangeText={setRateText}
                  />
                </View>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-3"
              >
                <View className="flex-row gap-2">
                  {COLOR_OPTIONS.map((c) => {
                    const active = finishColor === c;
                    return (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setFinishColor(c)}
                        style={
                          active
                            ? {
                                backgroundColor: "#2b3d4f",
                                borderColor: "#2b3d4f",
                                borderWidth: 1,
                              }
                            : {
                                backgroundColor: "#F1F5F9",
                                borderColor: "#E2E8F0",
                                borderWidth: 1,
                              }
                        }
                        className="px-3.5 py-1.5 rounded-full"
                      >
                        <Text
                          className={`text-[12px] font-semibold ${
                            active ? "text-white" : "text-[#0F172A]"
                          }`}
                        >
                          {c}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>

              {activeTypology.family === "sliding" && (
                <View
                  style={{
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: "rgba(43, 61, 79, 0.08)",
                  }}
                  className="flex-row items-center justify-between pt-2.5"
                >
                  <Text className="text-[13px] font-semibold text-[#0F172A]">
                    Include Safety Grill
                  </Text>
                  <Switch
                    value={includeGrill}
                    onValueChange={setIncludeGrill}
                    trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                    thumbColor="#FFFFFF"
                  />
                </View>
              )}
            </View>

            {/* Live Parametric SVG Elevation */}
            <View
              style={IOS_GLASS_SURFACE}
              className="rounded-3xl p-4 mb-5 items-center"
            >
              <View className="w-full flex-row items-center justify-between mb-2">
                <Text className="text-[13px] font-bold text-[#0F172A]">
                  {activeTypology.title}
                </Text>
                <View className="px-2.5 py-1 rounded-full bg-[#E8EEF3]">
                  <Text className="text-[11px] font-bold text-[#2b3d4f]">
                    {activeResult
                      ? `${activeResult.cutList.billableSqft.toFixed(2)} sqft`
                      : "--"}
                  </Text>
                </View>
              </View>
              <FabricationDiagram
                typologySlug={typologySlug}
                widthInches={widthInches}
                heightInches={heightInches}
                widthLabel={formatDimension(widthInches, unit)}
                heightLabel={formatDimension(heightInches, unit)}
                includeGrill={includeGrill}
                displayWidth={260}
                displayHeight={195}
              />
            </View>

            {/* Optional Save Label */}
            <View className="flex-row gap-2 mb-4">
              <TextInput
                style={IOS_GLASS_PILL}
                className="flex-1 rounded-full px-4 h-11 text-[13px] font-medium text-[#0F172A]"
                placeholder="Label to save (e.g. Master Bedroom Window)"
                placeholderTextColor="#94A3B8"
                value={calcTitle}
                onChangeText={setCalcTitle}
              />
              <ScalePressable
                onPress={handleSaveSnapshot}
                className="bg-[#2b3d4f] px-4 rounded-full items-center justify-center flex-row gap-1.5 h-11"
              >
                <Ionicons name="bookmark-outline" size={17} color="#FFFFFF" />
                <Text className="text-white text-[13px] font-semibold">
                  Save
                </Text>
              </ScalePressable>
            </View>

            {/* Output Tabs */}
            <View className="mb-4">
              <IosSegmentedControl
                options={OUTPUT_TAB_SEGMENTS}
                selectedKey={activeTab}
                onChange={setActiveTab}
              />
            </View>

            {calculating && !activeResult ? (
              <ActivityIndicator size="small" color={COLORS.primary} />
            ) : !activeResult ? (
              <Text className="text-center text-[#5E6B7A] text-[13px] py-6">
                Enter width and height above to see cutting sizes and bar plan.
              </Text>
            ) : activeTab === "cutlist" ? (
              <Animated.View
                key="calc-out-cutlist"
                entering={FadeInDown.duration(180)}
                className="gap-4"
              >
                <View
                  style={IOS_GLASS_SURFACE}
                  className="rounded-3xl p-4"
                >
                  <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                    Aluminium Section Cuts
                  </Text>
                  {activeResult.cutList.aluminiumCuts.map((c, idx) => (
                    <View
                      key={`${c.sectionName}-${idx}`}
                      style={
                        idx < activeResult.cutList.aluminiumCuts.length - 1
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
                          {c.sectionName}
                        </Text>
                        <Text className="text-[11px] text-[#5E6B7A]">
                          {c.role} • {c.finishColor}
                        </Text>
                      </View>
                      <View className="items-end">
                        <Text className="text-[13px] font-bold text-[#2b3d4f]">
                          {formatDimension(c.lengthInches, unit)}
                        </Text>
                        <Text className="text-[11px] text-[#5E6B7A]">
                          Qty: {c.quantity}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                {(activeResult.cutList.glassCuts.length > 0 ||
                  activeResult.cutList.panelCuts.length > 0) && (
                  <View
                    style={IOS_GLASS_SURFACE}
                    className="rounded-3xl p-4"
                  >
                    <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                      Glass, ACP &amp; Mesh Cuts
                    </Text>
                    {activeResult.cutList.glassCuts.map((g, idx) => (
                      <View
                        key={`g-${idx}`}
                        style={{
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: "rgba(43, 61, 79, 0.08)",
                        }}
                        className="flex-row justify-between py-2.5"
                      >
                        <Text className="text-[13px] font-bold text-[#0F172A]">
                          {g.label} (Qty {g.quantity})
                        </Text>
                        <Text className="text-[13px] font-bold text-[#2b3d4f]">
                          {formatDimension(g.widthInches, unit)} ×{" "}
                          {formatDimension(g.heightInches, unit)}
                        </Text>
                      </View>
                    ))}
                    {activeResult.cutList.panelCuts.map((p, idx) => (
                      <View
                        key={`p-${idx}`}
                        style={{
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: "rgba(43, 61, 79, 0.08)",
                        }}
                        className="flex-row justify-between py-2.5"
                      >
                        <Text className="text-[13px] font-bold text-[#0F172A]">
                          {p.material}: {p.label} (Qty {p.quantity})
                        </Text>
                        <Text className="text-[13px] font-bold text-[#2b3d4f]">
                          {formatDimension(p.widthInches, unit)} ×{" "}
                          {formatDimension(p.heightInches, unit)}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}

                <View
                  style={IOS_GLASS_SURFACE}
                  className="rounded-3xl p-4"
                >
                  <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                    Hardware &amp; Sealant
                  </Text>
                  {activeResult.cutList.hardwareItems.map((hw, idx) => (
                    <View
                      key={`hw-${idx}`}
                      className="flex-row justify-between py-1.5"
                    >
                      <Text className="text-[13px] text-[#0F172A]">
                        {hw.name}
                      </Text>
                      <Text className="text-[13px] font-bold text-[#2b3d4f]">
                        {hw.quantity} {hw.unit}
                      </Text>
                    </View>
                  ))}
                  <View
                    style={{
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: "rgba(43, 61, 79, 0.08)",
                    }}
                    className="flex-row justify-between pt-2.5 mt-1.5"
                  >
                    <Text className="text-[13px] text-[#0F172A]">
                      Silicone / Sealant Perimeter
                    </Text>
                    <Text className="text-[13px] font-bold text-[#2b3d4f]">
                      {activeResult.cutList.sealantRunningFeet.toFixed(2)} rft
                    </Text>
                  </View>
                </View>
              </Animated.View>
            ) : activeTab === "nesting" ? (
              <Animated.View
                key="calc-out-nesting"
                entering={FadeInDown.duration(180)}
                className="gap-3"
              >
                <View
                  style={IOS_GLASS_SURFACE}
                  className="flex-row items-center justify-between rounded-3xl px-4 py-3"
                >
                  <Text className="text-[12px] font-semibold text-[#5E6B7A]">
                    Stock Bar Length
                  </Text>
                  <View className="flex-row gap-1.5">
                    {STOCK_LENGTH_OPTIONS.map((len) => {
                      const active = stockLengthFt === len;
                      return (
                        <TouchableOpacity
                          key={len}
                          onPress={() => setStockLengthFt(len)}
                          style={{
                            backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                          }}
                          className="px-2.5 py-1.5 rounded-full"
                        >
                          <Text
                            className={`text-[11px] font-bold ${
                              active ? "text-white" : "text-[#0F172A]"
                            }`}
                          >
                            {len} ft
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {activeResult.barPlans.map((sec, idx) => (
                  <View
                    key={`${sec.sectionName}-${idx}`}
                    style={IOS_GLASS_SURFACE}
                    className="rounded-3xl p-4"
                  >
                    <View className="flex-row justify-between items-center mb-2">
                      <Text className="text-[13px] font-bold text-[#0F172A] flex-1 pr-2">
                        {sec.sectionName}
                      </Text>
                      <Text className="text-[12px] font-bold text-[#248A3D]">
                        {sec.newBarsToPurchase} bar(s) • {sec.utilizationPercent}
                        %
                      </Text>
                    </View>
                    {sec.barPlans.map((bar) => (
                      <View
                        key={bar.barIndex}
                        className="bg-[#F1F5F9] rounded-2xl p-3 mb-2"
                      >
                        <Text className="text-[12px] font-bold text-[#0F172A] mb-1">
                          Bar #{bar.barIndex} (
                          {formatDimension(bar.stockLengthInches, unit)})
                        </Text>
                        <Text className="text-[12px] text-[#5E6B7A]">
                          Cuts:{" "}
                          {bar.segments
                            .map((s) => formatDimension(s.cutLengthInches, unit))
                            .join(" + ")}
                        </Text>
                        <Text className="text-[11px] text-[#8E8E93] mt-0.5">
                          Waste: {formatDimension(bar.wasteInches, unit)}
                          {bar.reusableOffcutInches > 0
                            ? ` • Leftover Piece: ${formatDimension(bar.reusableOffcutInches, unit)}`
                            : ""}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
              </Animated.View>
            ) : (
              <Animated.View
                key="calc-out-costing"
                entering={FadeInDown.duration(180)}
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 gap-2.5"
              >
                <View className="flex-row justify-between">
                  <Text className="text-[13px] text-[#5E6B7A]">Raw Area</Text>
                  <Text className="text-[13px] font-bold text-[#0F172A]">
                    {activeResult.cutList.rawSqft.toFixed(2)} sqft
                  </Text>
                </View>
                {(Math.abs(
                  activeResult.cutList.billableWidthInches -
                    activeResult.cutList.widthInches,
                ) > 0.01 ||
                  Math.abs(
                    activeResult.cutList.billableHeightInches -
                      activeResult.cutList.heightInches,
                  ) > 0.01) && (
                  <View className="flex-row justify-between">
                    <Text className="text-[13px] text-[#5E6B7A]">
                      Rounded Size (ft)
                    </Text>
                    <Text className="text-[13px] font-bold text-[#2b3d4f]">
                      {round2(activeResult.cutList.billableWidthInches / 12)} ft ×{" "}
                      {round2(activeResult.cutList.billableHeightInches / 12)} ft (
                      {activeResult.cutList.billableWidthInches}&quot; ×{" "}
                      {activeResult.cutList.billableHeightInches}&quot;)
                    </Text>
                  </View>
                )}
                <View className="flex-row justify-between">
                  <Text className="text-[13px] text-[#5E6B7A]">
                    Billing Sq.Ft ({quantity > 1 ? `${activeResult.cutList.unitBillableSqft.toFixed(2)} × ${quantity}` : "after rounding"})
                  </Text>
                  <Text className="text-[13px] font-bold text-[#2b3d4f]">
                    {totalBillableSqft.toFixed(2)} sqft
                  </Text>
                </View>
                <View className="flex-row justify-between">
                  <Text className="text-[13px] text-[#5E6B7A]">
                    Rate per Sqft
                  </Text>
                  <Text className="text-[13px] font-bold text-[#0F172A]">
                    ₹{ratePerSqft.toLocaleString("en-IN")}
                  </Text>
                </View>
                <View
                  style={{
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: "rgba(43, 61, 79, 0.08)",
                  }}
                  className="flex-row justify-between pt-2.5"
                >
                  <Text className="text-[15px] font-bold text-[#0F172A]">
                    Approx. Amount
                  </Text>
                  <Text className="text-[17px] font-extrabold text-[#2b3d4f]">
                    ₹{estimatedTotal.toLocaleString("en-IN")}
                  </Text>
                </View>
              </Animated.View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Floating Liquid Glass Bottom Action Bar */}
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
              gap: 8,
            },
          ]}
        >
          <ScalePressable
            onPress={handleExportPdf}
            disabled={exporting || !activeResult}
            containerClassName="flex-1"
            style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
            className="h-[48px] rounded-full flex-row items-center justify-center gap-1.5 px-2.5"
          >
            <Ionicons name="share-outline" size={17} color="#2b3d4f" />
            <Text className="text-[#2b3d4f] font-semibold text-[12px]">
              {exporting ? "PDF..." : "PDF"}
            </Text>
          </ScalePressable>
          <ScalePressable
            onPress={() => handleSendToDocument("/quote/create")}
            disabled={!activeResult}
            containerClassName="flex-1"
            style={[IOS_GLASS_PILL, { borderRadius: 999 }]}
            className="h-[48px] rounded-full flex-row items-center justify-center gap-1.5 px-2.5"
          >
            <Ionicons
              name="document-text-outline"
              size={17}
              color="#2b3d4f"
            />
            <Text className="text-[#2b3d4f] font-semibold text-[12px]">
              + Quote
            </Text>
          </ScalePressable>
          <ScalePressable
            onPress={() => handleSendToDocument("/invoice/create")}
            disabled={!activeResult}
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
                height: 48,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.24)",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                paddingHorizontal: 10,
              }}
            >
              <Ionicons name="add-circle-outline" size={17} color="#FFFFFF" />
              <Text className="text-white font-semibold text-[12px]">
                + Invoice
              </Text>
            </LinearGradient>
          </ScalePressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
