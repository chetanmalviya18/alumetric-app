import {
  IosSearchBar,
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import { AnimatedProgressBar, ScalePressable } from "@/core/components/motion";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import {
  COLOR_OPTIONS,
  DimensionUnit,
  formatDimension,
  optimizeBarNesting,
  parseDimensionToInches,
  SectionNestingSummary,
  ShopCatalogItem,
  ShopCatalogKind,
  ShopStockPiece,
  TYPOLOGY_CATALOG,
} from "@/core/domain";
import {
  COLORS,
  HERO_GRADIENT,
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_PILL,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type MaterialsTab = "stock" | "catalog" | "sandbox";
type StockFilter = "all" | "bars" | "offcuts";

const MATERIALS_TAB_OPTIONS: readonly IosSegmentOption<MaterialsTab>[] = [
  { key: "stock", label: "Shop Stock" },
  { key: "catalog", label: "Colors & Cuts" },
  { key: "sandbox", label: "Bar Plan" },
];

interface SandboxCutRow {
  id: string;
  lengthText: string;
  qtyText: string;
}

export default function MaterialsHubScreen() {
  const [activeTab, setActiveTab] = useState<MaterialsTab>("stock");
  const [unit, setUnit] = useState<DimensionUnit>("inch");
  const [loading, setLoading] = useState(true);

  // Shop Stock state
  const [stockPieces, setStockPieces] = useState<ShopStockPiece[]>([]);
  const [stockSearch, setStockSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockSection, setStockSection] = useState("18mm 2-Track Outer");
  const [stockCompany, setStockCompany] = useState("Standard");
  const [stockColor, setStockColor] = useState<string>(COLOR_OPTIONS[0]);
  const [stockLengthText, setStockLengthText] = useState("192");
  const [stockQtyText, setStockQtyText] = useState("1");
  const [stockIsOffcut, setStockIsOffcut] = useState(false);
  const [stockNote, setStockNote] = useState("");

  // Catalog state
  const [catalogItems, setCatalogItems] = useState<ShopCatalogItem[]>([]);
  const [catalogKind, setCatalogKind] = useState<ShopCatalogKind>("COLOR");
  const [catalogName, setCatalogName] = useState("");
  const [insetTypologySlug, setInsetTypologySlug] = useState("sliding_18mm_2t");
  const [insetFrameDeduct, setInsetFrameDeduct] = useState("1.5");
  const [insetGlassWidthDeduct, setInsetGlassWidthDeduct] = useState("2.25");
  const [insetGlassHeightDeduct, setInsetGlassHeightDeduct] = useState("2.5");
  const [insetOuterName, setInsetOuterName] = useState("18mm 2-Track Outer");

  // Nesting Sandbox state
  const [sandboxSection, setSandboxSection] = useState("18mm 2-Track Outer");
  const sandboxColor: string = COLOR_OPTIONS[0];
  const [sandboxStockLenFt, setSandboxStockLenFt] = useState("16");
  const [sandboxKerfMm, setSandboxKerfMm] = useState("4");
  const [sandboxMatchStock, setSandboxMatchStock] = useState(true);
  const [sandboxCuts, setSandboxCuts] = useState<SandboxCutRow[]>([
    { id: "c1", lengthText: "60", qtyText: "4" },
    { id: "c2", lengthText: "48", qtyText: "4" },
  ]);

  const loadData = useCallback(async () => {
    try {
      const container = getContainer();
      const [settings, stock, catalog] = await Promise.all([
        container.settingsService.getSettings(),
        container.shopStockService.getAll(),
        container.catalogService.getAll(),
      ]);
      if (settings.dimensionUnit) setUnit(settings.dimensionUnit);
      if (settings.defaultStockLengthFt) {
        setSandboxStockLenFt(String(settings.defaultStockLengthFt));
      }
      if (settings.sawKerfMm !== undefined) {
        setSandboxKerfMm(String(settings.sawKerfMm));
      }
      setStockPieces(stock);
      setCatalogItems(catalog);
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to load materials.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const container = getContainer();
    Promise.all([
      container.settingsService.getSettings(),
      container.shopStockService.getAll(),
      container.catalogService.getAll(),
    ])
      .then(([settings, stock, catalog]) => {
        if (!active) return;
        if (settings.dimensionUnit) setUnit(settings.dimensionUnit);
        if (settings.defaultStockLengthFt) {
          setSandboxStockLenFt(String(settings.defaultStockLengthFt));
        }
        if (settings.sawKerfMm !== undefined) {
          setSandboxKerfMm(String(settings.sawKerfMm));
        }
        setStockPieces(stock);
        setCatalogItems(catalog);
      })
      .catch((error) => {
        if (!active) return;
        Alert.alert(
          "Error",
          error instanceof Error ? error.message : "Failed to load materials.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectInsetTypology = (slug: string) => {
    setInsetTypologySlug(slug);
    const base = TYPOLOGY_CATALOG.find((t) => t.slug === slug);
    if (!base) return;
    const existing = catalogItems.find(
      (i) => i.kind === "INSET" && i.slug === slug,
    );
    if (existing) {
      try {
        const cfg = JSON.parse(existing.configJson) as Record<string, unknown>;
        setInsetFrameDeduct(
          String(cfg.frameDeductionInches ?? base.insets.frameDeductionInches),
        );
        setInsetGlassWidthDeduct(
          String(
            cfg.glassWidthDeductionInches ??
              base.insets.glassWidthDeductionInches,
          ),
        );
        setInsetGlassHeightDeduct(
          String(
            cfg.glassHeightDeductionInches ??
              base.insets.glassHeightDeductionInches,
          ),
        );
        setInsetOuterName(
          String(cfg.outerSectionName ?? base.insets.outerSectionName),
        );
        return;
      } catch {
        // Fallback to base
      }
    }
    setInsetFrameDeduct(String(base.insets.frameDeductionInches));
    setInsetGlassWidthDeduct(String(base.insets.glassWidthDeductionInches));
    setInsetGlassHeightDeduct(String(base.insets.glassHeightDeductionInches));
    setInsetOuterName(base.insets.outerSectionName);
  };

  const filteredStock = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    return stockPieces.filter((p) => {
      if (stockFilter === "bars" && p.isOffcut) return false;
      if (stockFilter === "offcuts" && !p.isOffcut) return false;
      if (!q) return true;
      return (
        p.sectionName.toLowerCase().includes(q) ||
        p.finishColor.toLowerCase().includes(q) ||
        p.companyName.toLowerCase().includes(q)
      );
    });
  }, [stockPieces, stockSearch, stockFilter]);

  const handleAddStock = async () => {
    const lenIn = parseDimensionToInches(stockLengthText, "inch") ?? 0;
    const qty = parseInt(stockQtyText, 10) || 1;
    try {
      const created = await getContainer().shopStockService.addPiece({
        sectionName: stockSection,
        companyName: stockCompany,
        finishColor: stockColor,
        lengthInches: lenIn,
        quantity: qty,
        isOffcut: stockIsOffcut,
        sourceNote: stockNote,
      });
      setStockPieces((prev) => [created, ...prev]);
      setStockModalOpen(false);
      setStockNote("");
    } catch (error) {
      Alert.alert(
        "Validation Error",
        error instanceof Error ? error.message : "Could not add stock piece.",
      );
    }
  };

  const handleAdjustStockQty = async (piece: ShopStockPiece, delta: number) => {
    const nextQty = piece.quantity + delta;
    try {
      if (nextQty <= 0) {
        await getContainer().shopStockService.deletePiece(piece.id);
        setStockPieces((prev) => prev.filter((x) => x.id !== piece.id));
      } else {
        const updated = await getContainer().shopStockService.updatePiece(
          piece.id,
          { quantity: nextQty },
        );
        setStockPieces((prev) =>
          prev.map((x) => (x.id === updated.id ? updated : x)),
        );
      }
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to update quantity.",
      );
    }
  };

  const handleSaveCatalog = async () => {
    try {
      if (catalogKind === "INSET") {
        const typ = TYPOLOGY_CATALOG.find((t) => t.slug === insetTypologySlug);
        const saved = await getContainer().catalogService.saveCustomItem({
          kind: "INSET",
          slug: insetTypologySlug,
          name: typ?.shortTitle ?? insetTypologySlug,
          configJson: JSON.stringify({
            frameDeductionInches: parseFloat(insetFrameDeduct) || 1.5,
            glassWidthDeductionInches: parseFloat(insetGlassWidthDeduct) || 2.25,
            glassHeightDeductionInches:
              parseFloat(insetGlassHeightDeduct) || 2.5,
            outerSectionName: insetOuterName.trim() || "Outer Section",
          }),
        });
        setCatalogItems((prev) => [
          saved,
          ...prev.filter((x) => x.id !== saved.id),
        ]);
        Alert.alert("Saved", "Custom cutting deduction saved.");
        return;
      }

      const saved = await getContainer().catalogService.saveCustomItem({
        kind: catalogKind,
        slug: catalogName
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_"),
        name: catalogName,
      });
      setCatalogItems((prev) => [
        saved,
        ...prev.filter((x) => x.id !== saved.id),
      ]);
      setCatalogName("");
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to save catalog item.",
      );
    }
  };

  const handleDeleteCatalog = async (id: string) => {
    try {
      await getContainer().catalogService.deleteCustomItem(id);
      setCatalogItems((prev) => prev.filter((x) => x.id !== id));
    } catch {
      Alert.alert("Error", "Could not delete catalog item.");
    }
  };

  const sandboxResult: SectionNestingSummary | null = useMemo(() => {
    const reqs = sandboxCuts
      .map((row) => ({
        sectionName: sandboxSection.trim() || "Section",
        finishColor: sandboxColor,
        lengthInches: parseDimensionToInches(row.lengthText, "inch") ?? 0,
        quantity: parseInt(row.qtyText, 10) || 0,
      }))
      .filter((r) => r.lengthInches > 0 && r.quantity > 0);
    if (reqs.length === 0) return null;

    const stockLenIn = (parseFloat(sandboxStockLenFt) || 16) * 12;
    const kerfMm = parseFloat(sandboxKerfMm) || 4;
    const res = optimizeBarNesting(reqs, {
      stockLengthInches: stockLenIn,
      kerfMm,
      availableStock: sandboxMatchStock ? stockPieces : [],
    });
    return res[0] ?? null;
  }, [
    sandboxCuts,
    sandboxSection,
    sandboxColor,
    sandboxStockLenFt,
    sandboxKerfMm,
    sandboxMatchStock,
    stockPieces,
  ]);

  const handlePostSandboxOffcuts = async () => {
    if (!sandboxResult || sandboxResult.reusableOffcuts.length === 0) {
      Alert.alert(
        "No Leftover Pieces",
        'No usable leftover pieces (12" or more) to save.',
      );
      return;
    }
    try {
      const saved = await getContainer().shopStockService.postOffcuts(
        sandboxResult.reusableOffcuts,
        "Nesting Sandbox",
      );
      await loadData();
      Alert.alert(
        "Leftover Pieces Saved",
        `Added/updated ${saved.length} leftover piece(s) to Shop Stock.`,
      );
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to post offcuts.",
      );
    }
  };

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScreenHeader title="Materials & Shop Stock" />

        {/* Liquid Glass Segmented Tabs */}
        <View className="px-4 pt-1 pb-3">
          <IosSegmentedControl
            options={MATERIALS_TAB_OPTIONS}
            selectedKey={activeTab}
            onChange={setActiveTab}
          />
        </View>

        {loading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : activeTab === "stock" ? (
          <ScrollView
            className="flex-1 px-4 pt-1"
            contentContainerStyle={{ paddingBottom: 48 }}
          >
            <View className="flex-row gap-2 mb-3 items-center">
              <View className="flex-1">
                <IosSearchBar
                  value={stockSearch}
                  onChangeText={setStockSearch}
                  placeholder="Search section, color, or brand..."
                />
              </View>
              <ScalePressable
                onPress={() => setStockModalOpen(true)}
                className="bg-[#2b3d4f] px-4 rounded-full items-center justify-center flex-row gap-1 h-11"
              >
                <Ionicons name="add" size={18} color="#FFFFFF" />
                <Text className="text-white text-[13px] font-semibold">Add</Text>
              </ScalePressable>
            </View>

            <View className="flex-row gap-2 mb-4">
              {(
                [
                  { key: "all", label: "All" },
                  { key: "bars", label: "Full Bars" },
                  { key: "offcuts", label: "Leftover Pieces" },
                ] as { key: StockFilter; label: string }[]
              ).map((f) => {
                const active = stockFilter === f.key;
                return (
                  <TouchableOpacity
                    key={f.key}
                    onPress={() => setStockFilter(f.key)}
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
                    className="px-3.5 py-1.5 rounded-full"
                  >
                    <Text
                      className={`text-[12px] font-semibold ${
                        active ? "text-white" : "text-[#0F172A]"
                      }`}
                    >
                      {f.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {filteredStock.length === 0 ? (
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-6 items-center"
              >
                <Ionicons name="cube-outline" size={34} color="#94A3B8" />
                <Text className="text-[15px] font-bold text-[#0F172A] mt-2">
                  No stock pieces recorded
                </Text>
                <Text className="text-[12px] text-[#5E6B7A] text-center mt-1">
                  Add full aluminium bars or leftover pieces so your cutting
                  plans reuse shop stock automatically.
                </Text>
              </View>
            ) : (
              filteredStock.map((piece) => (
                <View
                  key={piece.id}
                  style={IOS_GLASS_SURFACE}
                  className="rounded-3xl p-4 mb-3 flex-row items-center justify-between"
                >
                  <View className="flex-1 pr-3">
                    <View className="flex-row items-center gap-2">
                      <Text className="text-[14px] font-bold text-[#0F172A]">
                        {piece.sectionName}
                      </Text>
                      {piece.isOffcut && (
                        <View className="bg-[#FFF4E5] px-2 py-0.5 rounded-full">
                          <Text className="text-[10px] font-bold text-[#B25E00]">
                            LEFTOVER
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                      {piece.companyName} • {piece.finishColor} •{" "}
                      {formatDimension(piece.lengthInches, unit)}
                    </Text>
                  </View>

                  <View className="flex-row items-center gap-2">
                    <TouchableOpacity
                      onPress={() => handleAdjustStockQty(piece, -1)}
                      className="h-9 w-9 rounded-full bg-[#F1F5F9] items-center justify-center"
                    >
                      <Ionicons name="remove" size={16} color={COLORS.primary} />
                    </TouchableOpacity>
                    <Text className="text-[14px] font-extrabold text-[#0F172A] min-w-[24px] text-center">
                      {piece.quantity}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleAdjustStockQty(piece, 1)}
                      className="h-9 w-9 rounded-full bg-[#E8EEF3] items-center justify-center"
                    >
                      <Ionicons name="add" size={16} color={COLORS.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        ) : activeTab === "catalog" ? (
          <ScrollView
            className="flex-1 px-4 pt-1"
            contentContainerStyle={{ paddingBottom: 48 }}
          >
            <View className="flex-row gap-2 mb-4 flex-wrap">
              {(
                ["COLOR", "COMPANY", "CATEGORY", "INSET"] as ShopCatalogKind[]
              ).map((k) => {
                const active = catalogKind === k;
                return (
                  <TouchableOpacity
                    key={k}
                    onPress={() => setCatalogKind(k)}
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
                    className="px-3.5 py-1.5 rounded-full"
                  >
                    <Text
                      className={`text-[12px] font-semibold ${
                        active ? "text-white" : "text-[#0F172A]"
                      }`}
                    >
                      {k}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {catalogKind === "INSET" ? (
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 mb-4 gap-3"
              >
                <Text className="text-[12px] font-semibold text-[#5E6B7A] uppercase tracking-wide">
                  Custom Section Deductions (Inches)
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View className="flex-row gap-2">
                    {TYPOLOGY_CATALOG.map((t) => {
                      const active = insetTypologySlug === t.slug;
                      return (
                        <TouchableOpacity
                          key={t.slug}
                          onPress={() => handleSelectInsetTypology(t.slug)}
                          style={{
                            backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                          }}
                          className="px-3.5 py-2 rounded-full"
                        >
                          <Text
                            className={`text-[12px] font-semibold ${
                              active ? "text-white" : "text-[#0F172A]"
                            }`}
                          >
                            {t.shortTitle}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>

                <TextInput
                  className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] text-[#0F172A]"
                  placeholder="Outer Section Name"
                  placeholderTextColor="#94A3B8"
                  value={insetOuterName}
                  onChangeText={setInsetOuterName}
                />
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <Text className="text-[10px] font-semibold text-[#5E6B7A] mb-1">
                      Frame Deduct (in)
                    </Text>
                    <TextInput
                      className="bg-[#F1F5F9] rounded-2xl px-3 h-10 text-[14px] font-bold text-[#0F172A]"
                      keyboardType="numeric"
                      value={insetFrameDeduct}
                      onChangeText={setInsetFrameDeduct}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-semibold text-[#5E6B7A] mb-1">
                      Glass W Deduct
                    </Text>
                    <TextInput
                      className="bg-[#F1F5F9] rounded-2xl px-3 h-10 text-[14px] font-bold text-[#0F172A]"
                      keyboardType="numeric"
                      value={insetGlassWidthDeduct}
                      onChangeText={setInsetGlassWidthDeduct}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-semibold text-[#5E6B7A] mb-1">
                      Glass H Deduct
                    </Text>
                    <TextInput
                      className="bg-[#F1F5F9] rounded-2xl px-3 h-10 text-[14px] font-bold text-[#0F172A]"
                      keyboardType="numeric"
                      value={insetGlassHeightDeduct}
                      onChangeText={setInsetGlassHeightDeduct}
                    />
                  </View>
                </View>
                <TouchableOpacity
                  onPress={handleSaveCatalog}
                  className="bg-[#2b3d4f] py-3.5 rounded-full items-center"
                >
                  <Text className="text-white text-[13px] font-semibold">
                    Save Cutting Deduction
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="flex-row gap-2 mb-4">
                <TextInput
                  style={IOS_GLASS_PILL}
                  className="flex-1 rounded-full px-4 h-11 text-[14px] text-[#0F172A]"
                  placeholder={`New ${catalogKind.toLowerCase()} name...`}
                  placeholderTextColor="#94A3B8"
                  value={catalogName}
                  onChangeText={setCatalogName}
                />
                <TouchableOpacity
                  onPress={handleSaveCatalog}
                  className="bg-[#2b3d4f] px-5 rounded-full items-center justify-center h-11"
                >
                  <Text className="text-white text-[13px] font-semibold">
                    Save
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {catalogItems
              .filter((i) => i.kind === catalogKind)
              .map((item) => (
                <View
                  key={item.id}
                  style={IOS_GLASS_SURFACE}
                  className="rounded-3xl p-4 mb-2.5 flex-row items-center justify-between"
                >
                  <View>
                    <Text className="text-[14px] font-bold text-[#0F172A]">
                      {item.name}
                    </Text>
                    <Text className="text-[11px] text-[#5E6B7A]">
                      {item.slug}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteCatalog(item.id)}
                    className="p-2 rounded-full bg-[#FFEBEA]"
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color="#FF3B30"
                    />
                  </TouchableOpacity>
                </View>
              ))}
          </ScrollView>
        ) : (
          <ScrollView
            className="flex-1 px-4 pt-1"
            contentContainerStyle={{ paddingBottom: 48 }}
          >
            <View
              style={IOS_GLASS_SURFACE}
              className="rounded-3xl p-4 mb-4 gap-3"
            >
              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] font-bold text-[#0F172A]"
                placeholder="Section Name (for stock matching)"
                placeholderTextColor="#94A3B8"
                value={sandboxSection}
                onChangeText={setSandboxSection}
              />
              <View className="flex-row gap-2">
                <View className="flex-1">
                  <Text className="text-[10px] font-semibold text-[#5E6B7A] mb-1">
                    Bar Length (ft)
                  </Text>
                  <TextInput
                    className="bg-[#F1F5F9] rounded-2xl px-3 h-10 text-[14px] font-bold text-[#0F172A]"
                    keyboardType="numeric"
                    value={sandboxStockLenFt}
                    onChangeText={setSandboxStockLenFt}
                  />
                </View>
                <View className="flex-1">
                  <Text className="text-[10px] font-semibold text-[#5E6B7A] mb-1">
                    Blade Cut Loss (mm)
                  </Text>
                  <TextInput
                    className="bg-[#F1F5F9] rounded-2xl px-3 h-10 text-[14px] font-bold text-[#0F172A]"
                    keyboardType="numeric"
                    value={sandboxKerfMm}
                    onChangeText={setSandboxKerfMm}
                  />
                </View>
              </View>
              <View className="flex-row items-center justify-between">
                <Text className="text-[13px] font-semibold text-[#0F172A]">
                  Use Shop Stock First
                </Text>
                <Switch
                  value={sandboxMatchStock}
                  onValueChange={setSandboxMatchStock}
                  trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {sandboxCuts.map((row, idx) => (
                <View key={row.id} className="flex-row gap-2 items-center">
                  <TextInput
                    className="flex-1 bg-[#F1F5F9] rounded-2xl px-3.5 h-10 text-[14px] font-bold text-[#0F172A]"
                    placeholder="Cut (inches)"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={row.lengthText}
                    onChangeText={(v) =>
                      setSandboxCuts((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, lengthText: v } : r,
                        ),
                      )
                    }
                  />
                  <TextInput
                    className="w-20 bg-[#F1F5F9] rounded-2xl px-3 h-10 text-[14px] font-bold text-[#0F172A]"
                    placeholder="Qty"
                    placeholderTextColor="#94A3B8"
                    keyboardType="numeric"
                    value={row.qtyText}
                    onChangeText={(v) =>
                      setSandboxCuts((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, qtyText: v } : r,
                        ),
                      )
                    }
                  />
                  <TouchableOpacity
                    onPress={() =>
                      setSandboxCuts((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="h-8 w-8 rounded-full bg-[#F1F5F9] items-center justify-center"
                  >
                    <Ionicons name="close" size={16} color="#5E6B7A" />
                  </TouchableOpacity>
                </View>
              ))}

              <TouchableOpacity
                onPress={() =>
                  setSandboxCuts((prev) => [
                    ...prev,
                    { id: `c-${Date.now()}`, lengthText: "", qtyText: "1" },
                  ])
                }
                style={{ borderStyle: "dashed" }}
                className="border border-[#CBD5E1] py-2.5 rounded-full items-center"
              >
                <Text className="text-[12px] font-bold text-[#2b3d4f]">
                  + Add Cut Row
                </Text>
              </TouchableOpacity>
            </View>

            {sandboxResult && (
              <Animated.View
                entering={FadeInDown.duration(200)}
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl p-4 gap-2.5"
              >
                <View className="flex-row justify-between items-center">
                  <Text className="text-[14px] font-bold text-[#0F172A]">
                    New Bars: {sandboxResult.newBarsToPurchase} | Stock Used:{" "}
                    {sandboxResult.inventoryBarsUsed}
                  </Text>
                  <Text className="text-[12px] font-bold text-[#248A3D]">
                    {sandboxResult.utilizationPercent}% used
                  </Text>
                </View>
                <AnimatedProgressBar
                  percent={sandboxResult.utilizationPercent}
                  height={6}
                  fillColor="#34C759"
                  trackColor="#E2E8F0"
                />

                {sandboxResult.barPlans.map((bar) => (
                  <View
                    key={bar.barIndex}
                    className="bg-[#F1F5F9] rounded-2xl p-3"
                  >
                    <Text className="text-[12px] font-bold text-[#0F172A]">
                      Bar #{bar.barIndex} (
                      {bar.source === "INVENTORY" ? "Stock" : "New"} •{" "}
                      {formatDimension(bar.stockLengthInches, unit)})
                    </Text>
                    <Text className="text-[12px] text-[#5E6B7A] mt-0.5">
                      {bar.segments
                        .map((s) => formatDimension(s.cutLengthInches, unit))
                        .join(" + ")}
                    </Text>
                  </View>
                ))}

                {sandboxResult.reusableOffcuts.length > 0 && (
                  <ScalePressable
                    onPress={handlePostSandboxOffcuts}
                    containerClassName="mt-2"
                    className="bg-[#2b3d4f] py-3.5 rounded-full items-center"
                  >
                    <Text className="text-white text-[13px] font-semibold">
                      Save {sandboxResult.reusableOffcuts.length} Leftover
                      Piece(s) to Stock
                    </Text>
                  </ScalePressable>
                )}
              </Animated.View>
            )}
          </ScrollView>
        )}

        {/* Add Stock Modal */}
        <Modal visible={stockModalOpen} animationType="slide" transparent>
          <View className="flex-1 bg-black/40 justify-end">
            <View className="bg-white rounded-t-3xl p-6 gap-3">
              <View className="flex-row justify-between items-center mb-1">
                <Text className="text-[19px] font-bold text-[#0F172A]">
                  Add Bar or Leftover Piece
                </Text>
                <TouchableOpacity
                  onPress={() => setStockModalOpen(false)}
                  className="h-8 w-8 rounded-full bg-[#F1F5F9] items-center justify-center"
                >
                  <Ionicons name="close" size={18} color="#2b3d4f" />
                </TouchableOpacity>
              </View>
              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] font-bold text-[#0F172A]"
                placeholder="Section Name"
                placeholderTextColor="#94A3B8"
                value={stockSection}
                onChangeText={setStockSection}
              />
              <View className="flex-row gap-2">
                <TextInput
                  className="flex-1 bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] text-[#0F172A]"
                  placeholder="Company / Brand"
                  placeholderTextColor="#94A3B8"
                  value={stockCompany}
                  onChangeText={setStockCompany}
                />
                <TextInput
                  className="flex-1 bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] text-[#0F172A]"
                  placeholder="Finish Color"
                  placeholderTextColor="#94A3B8"
                  value={stockColor}
                  onChangeText={setStockColor}
                />
              </View>
              <View className="flex-row gap-2">
                <TextInput
                  className="flex-1 bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] font-bold text-[#0F172A]"
                  placeholder="Length (inches)"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={stockLengthText}
                  onChangeText={setStockLengthText}
                />
                <TextInput
                  className="w-24 bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] font-bold text-[#0F172A]"
                  placeholder="Qty"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  value={stockQtyText}
                  onChangeText={setStockQtyText}
                />
              </View>
              <View className="flex-row items-center justify-between py-1">
                <Text className="text-[13px] font-semibold text-[#0F172A]">
                  This is a Leftover Piece
                </Text>
                <Switch
                  value={stockIsOffcut}
                  onValueChange={setStockIsOffcut}
                  trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                  thumbColor="#FFFFFF"
                />
              </View>
              <TextInput
                className="bg-[#F1F5F9] rounded-2xl px-3.5 h-11 text-[14px] text-[#0F172A]"
                placeholder="Source note (optional)"
                placeholderTextColor="#94A3B8"
                value={stockNote}
                onChangeText={setStockNote}
              />
              <ScalePressable
                onPress={handleAddStock}
                containerClassName="mt-2"
                style={{
                  borderRadius: 999,
                  overflow: "hidden",
                }}
              >
                <LinearGradient
                  colors={HERO_GRADIENT}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={{
                    paddingVertical: 14,
                    alignItems: "center",
                    borderRadius: 999,
                    borderWidth: 1,
                    borderColor: "rgba(255, 255, 255, 0.24)",
                  }}
                >
                  <Text className="text-white font-semibold text-[15px]">
                    Save Stock
                  </Text>
                </LinearGradient>
              </ScalePressable>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </LinearGradient>
  );
}
