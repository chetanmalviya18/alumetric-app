import { FormInput } from "@/core/components/FormInput";
import { FormTextArea } from "@/core/components/FormTextArea";
import {
  IosGroupedSection,
  IosLargeHeader,
  IosListRow,
  IosPrimaryButton,
  IosSegmentedControl,
  IosSegmentOption,
} from "@/core/components/ios";
import { getContainer } from "@/core/container";
import { DEFAULT_BUSINESS_SETTINGS } from "@/core/database";
import {
  AppError,
  BEARING_OPTIONS,
  BusinessSettings,
  calculateAreaSqftFromInches,
  CustomShopPresets,
  DimensionUnit,
  GASKET_OPTIONS,
  GasketType,
  ITEM_TYPE_VISUAL_OPTIONS,
  ItemHardwareSpec,
  LOCK_OPTIONS,
  round2,
} from "@/core/domain";
import {
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import { LinearGradient } from "expo-linear-gradient";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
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
import { SafeAreaView } from "react-native-safe-area-context";

const SectionTitle = ({
  icon,
  title,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
}) => (
  <View className="flex-row items-center px-4 pt-5 pb-2 gap-2">
    <Ionicons name={icon} size={15} color="#5E6B7A" />
    <Text className="text-[#5E6B7A] text-[12px] font-semibold tracking-wide uppercase">
      {title}
    </Text>
  </View>
);

const SQUARE_UP_OPTIONS = [0, 3, 6, 12] as const;

interface CustomChipManagerProps {
  label: string;
  placeholder: string;
  items: readonly string[];
  onAdd: (value: string) => void;
  onRemove: (index: number) => void;
}

const CustomChipManager = ({
  label,
  placeholder,
  items,
  onAdd,
  onRemove,
}: CustomChipManagerProps) => {
  const [draft, setDraft] = useState("");

  const handleAdd = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.some((i) => i.toLowerCase() === clean.toLowerCase())) {
      onAdd(clean);
    }
    setDraft("");
  };

  return (
    <View className="gap-2">
      <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
        {label}
      </Text>
      <View className="flex-row gap-2">
        <TextInput
          className="flex-1 bg-[#F1F5F9] rounded-2xl px-3.5 h-10 text-[13px] text-[#0F172A]"
          placeholder={placeholder}
          placeholderTextColor="#94A3B8"
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={handleAdd}
        />
        <TouchableOpacity
          onPress={handleAdd}
          className="bg-[#2b3d4f] px-4 rounded-full items-center justify-center"
        >
          <Text className="text-white text-[12px] font-bold">Add</Text>
        </TouchableOpacity>
      </View>
      {items.length > 0 && (
        <View className="flex-row flex-wrap gap-2 mt-0.5">
          {items.map((item, idx) => (
            <TouchableOpacity
              key={`${item}-${idx}`}
              onPress={() => onRemove(idx)}
              className="flex-row items-center gap-1.5 bg-[#E8EEF3] px-3 py-1.5 rounded-full"
            >
              <Text className="text-[12px] font-semibold text-[#2b3d4f]">
                {item}
              </Text>
              <Ionicons name="close-circle" size={14} color="#64748B" />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const SIZE_UNIT_OPTIONS: readonly IosSegmentOption<DimensionUnit>[] = [
  { key: "inch", label: "INCH" },
  { key: "feet", label: "FEET" },
  { key: "mm", label: "MM" },
];

export default function BusinessSettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [backingUp, setBackingUp] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [customRoundOpen, setCustomRoundOpen] = useState(false);
  const [testWidthText, setTestWidthText] = useState("49");
  const [testHeightText, setTestHeightText] = useState("52");
  const [ratesOpen, setRatesOpen] = useState(false);
  const [customListsOpen, setCustomListsOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof BusinessSettings, string>>
  >({});
  const [form, setForm] = useState<BusinessSettings>({
    ...DEFAULT_BUSINESS_SETTINGS,
  });

  useEffect(() => {
    let active = true;

    getContainer()
      .settingsService.getSettings()
      .then((data) => {
        if (active) {
          setForm({ ...DEFAULT_BUSINESS_SETTINGS, ...data });
        }
      })
      .catch((error) => {
        if (active) {
          Alert.alert(
            "Error",
            error instanceof Error ? error.message : "Failed to load settings.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    setFieldErrors({});
    setSaving(true);
    try {
      const saved = await getContainer().settingsService.saveSettings(form);
      setForm({ ...DEFAULT_BUSINESS_SETTINGS, ...saved });
      Alert.alert("Success", "Settings saved locally!");
    } catch (error) {
      if (error instanceof AppError) {
        if (error.field) {
          setFieldErrors({ [error.field]: error.message });
        }
        Alert.alert("Validation Error", error.message);
      } else {
        Alert.alert("Error", "Failed to save changes.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = async () => {
    setBackingUp(true);
    try {
      const { fileName, json } =
        await getContainer().backupService.createBackupPayload();
      const target = new File(Paths.cache, fileName);
      if (!target.parentDirectory.exists) {
        target.parentDirectory.create({ intermediates: true, idempotent: true });
      }
      if (target.exists) {
        target.delete();
      }
      await target.write(json, { encoding: "utf8" });

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(target.uri, {
          mimeType: "application/json",
          dialogTitle: "Export AluMetric Offline Backup",
        });
      } else {
        Alert.alert("Backup Created", `Saved locally as ${fileName}`);
      }
    } catch (error) {
      Alert.alert(
        "Backup Failed",
        error instanceof Error ? error.message : "Could not export backup.",
      );
    } finally {
      setBackingUp(false);
    }
  };

  const handleRestoreBackup = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/plain", "*/*"],
        copyToCacheDirectory: true,
      });

      if (picked.canceled || !picked.assets || picked.assets.length === 0) {
        return;
      }

      const asset = picked.assets[0];
      const file = new File(asset.uri);
      const rawJson = await file.text();

      Alert.alert(
        "Restore Offline Backup",
        `Restore data from "${asset.name}"? This will replace your current local records.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Restore",
            style: "destructive",
            onPress: async () => {
              setRestoring(true);
              try {
                const bundle =
                  await getContainer().backupService.restoreFromJson(rawJson);
                setForm({
                  ...DEFAULT_BUSINESS_SETTINGS,
                  ...bundle.data.businessSettings,
                });
                Alert.alert(
                  "Restored",
                  `Restored ${bundle.data.clients.length} client(s) and ${bundle.data.invoices.length} document(s).`,
                );
              } catch (err) {
                Alert.alert(
                  "Restore Failed",
                  err instanceof Error
                    ? err.message
                    : "Invalid backup file.",
                );
              } finally {
                setRestoring(false);
              }
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert(
        "Picker Error",
        error instanceof Error ? error.message : "Could not open backup file.",
      );
    }
  };

  const currentStep = form.squareUpStepInches ?? 0;
  const isPresetStep = (SQUARE_UP_OPTIONS as readonly number[]).includes(
    currentStep,
  );
  const showCustomRoundInput = customRoundOpen || !isPresetStep;
  const testW = Math.max(1, parseFloat(testWidthText) || 49);
  const testH = Math.max(1, parseFloat(testHeightText) || 52);
  const sampleArea = calculateAreaSqftFromInches(
    testW,
    testH,
    form.minBillableSqft ?? 0,
    currentStep,
  );

  const rateOverrideCount = Object.keys(form.defaultRatesByType ?? {}).length;
  const customOptionCount =
    (form.customPresets?.itemTypes?.length ?? 0) +
    (form.customPresets?.colors?.length ?? 0) +
    (form.customPresets?.glassTypes?.length ?? 0) +
    (form.customPresets?.pipeDetails?.length ?? 0);

  const presets: CustomShopPresets = form.customPresets ?? {};
  const defaultHw: Partial<ItemHardwareSpec> = presets.defaultHardware ?? {};

  const updateCustomPresetList = (
    key: "itemTypes" | "colors" | "glassTypes" | "pipeDetails",
    nextList: string[],
  ) => {
    setForm({
      ...form,
      customPresets: {
        ...presets,
        [key]: nextList,
      },
    });
  };

  const updateDefaultHardware = (patch: Partial<ItemHardwareSpec>) => {
    setForm({
      ...form,
      customPresets: {
        ...presets,
        defaultHardware: {
          ...defaultHw,
          ...patch,
        },
      },
    });
  };

  if (loading) {
    return (
      <LinearGradient
        colors={IOS_AMBIENT_GRADIENT}
        style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      >
        <ActivityIndicator size="large" color="#2b3d4f" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <IosLargeHeader title="Settings" />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 130 }}
            keyboardShouldPersistTaps="handled"
          >
            {/* --- Section 1: Business Information --- */}
            <SectionTitle
              icon="business-outline"
              title="Business Information"
            />

            <View className="px-4">
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl p-4">
                <FormInput
                  label="Business Name"
                  placeholder="e.g. Jai Ambaji Aluminium"
                  value={form.businessName}
                  error={fieldErrors.businessName}
                  onChangeText={(t) => {
                    setForm({ ...form, businessName: t });
                    if (fieldErrors.businessName) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        businessName: undefined,
                      }));
                    }
                  }}
                />

                <FormTextArea
                  label="Office/Workshop Address"
                  placeholder="Enter full address..."
                  value={form.address}
                  onChangeText={(t) => setForm({ ...form, address: t })}
                />

                <FormInput
                  label="Phone Number"
                  placeholder="+91 98765 43210"
                  isOptional
                  keyboardType="phone-pad"
                  value={form.phone}
                  onChangeText={(t) => setForm({ ...form, phone: t })}
                />

                <FormInput
                  label="Email"
                  placeholder="business@example.com"
                  isOptional
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={form.email}
                  error={fieldErrors.email}
                  onChangeText={(t) => {
                    setForm({ ...form, email: t });
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                />

                <FormInput
                  label="GSTIN"
                  placeholder="00AAAAA0000A1Z5"
                  isOptional
                  autoCapitalize="characters"
                  maxLength={15}
                  value={form.gstin}
                  error={fieldErrors.gstin}
                  onChangeText={(t) => {
                    setForm({ ...form, gstin: t.toUpperCase() });
                    if (fieldErrors.gstin) {
                      setFieldErrors((prev) => ({ ...prev, gstin: undefined }));
                    }
                  }}
                />

                <FormTextArea
                  label="Bank Details (Optional)"
                  placeholder="e.g. HDFC Bank | A/C: 50100424567890 | IFSC: HDFC0000123"
                  value={form.bankDetails}
                  onChangeText={(t) => setForm({ ...form, bankDetails: t })}
                />
              </View>
            </View>

            {/* --- Section 2: Invoicing & Quotation Preferences --- */}
            <SectionTitle
              icon="receipt-outline"
              title="Invoicing & Quotation Defaults"
            />

            <View className="px-4">
              <View
                style={IOS_GLASS_SURFACE}
                className="rounded-3xl overflow-hidden"
              >
                <View
                  style={{
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: "rgba(43, 61, 79, 0.08)",
                  }}
                  className="flex-row items-center justify-between p-4"
                >
                  <View className="flex-1 mr-3">
                    <Text className="text-[#0F172A] font-semibold text-[15px]">
                      Invoice Prefix
                    </Text>
                    <Text className="text-[#5E6B7A] text-[12px]">
                      Used for new invoices
                    </Text>
                    {fieldErrors.invoicePrefix && (
                      <Text className="text-[#FF3B30] text-[12px] mt-1">
                        {fieldErrors.invoicePrefix}
                      </Text>
                    )}
                  </View>
                  <FormInput
                    label=""
                    className="w-28 text-right font-bold text-lg text-[#2b3d4f] bg-transparent border-0 h-auto p-0"
                    value={form.invoicePrefix}
                    autoCapitalize="characters"
                    onChangeText={(t) => {
                      setForm({ ...form, invoicePrefix: t.toUpperCase() });
                      if (fieldErrors.invoicePrefix) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          invoicePrefix: undefined,
                        }));
                      }
                    }}
                    maxLength={10}
                  />
                </View>

                <View
                  style={{
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: "rgba(43, 61, 79, 0.08)",
                  }}
                  className="flex-row items-center justify-between p-4"
                >
                  <View className="flex-1 mr-3">
                    <Text className="text-[#0F172A] font-semibold text-[15px]">
                      Quotation Prefix
                    </Text>
                    <Text className="text-[#5E6B7A] text-[12px]">
                      Used for new estimates / quotes
                    </Text>
                  </View>
                  <FormInput
                    label=""
                    className="w-28 text-right font-bold text-lg text-[#2b3d4f] bg-transparent border-0 h-auto p-0"
                    value={form.quotePrefix ?? "QT-"}
                    autoCapitalize="characters"
                    onChangeText={(t) =>
                      setForm({ ...form, quotePrefix: t.toUpperCase() })
                    }
                    maxLength={10}
                  />
                </View>

                <View
                  style={{
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: "rgba(43, 61, 79, 0.08)",
                  }}
                  className="p-4"
                >
                  <FormTextArea
                    label="Default Quotation / Invoice Terms"
                    placeholder="Optional default terms..."
                    value={form.defaultTerms ?? ""}
                    onChangeText={(t) => setForm({ ...form, defaultTerms: t })}
                  />
                </View>

                <View className="flex-row items-center justify-between p-4">
                  <Text className="text-[#0F172A] font-semibold text-[15px]">
                    Default Currency
                  </Text>
                  <View className="flex-row items-center gap-2">
                    <Text className="text-[#5E6B7A] font-bold">INR (₹)</Text>
                    <Ionicons
                      name="lock-closed-outline"
                      size={14}
                      color="#94A3B8"
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* --- Section 3: Shop Size & Bar Settings --- */}
            <SectionTitle
              icon="resize-outline"
              title="Shop Size & Bar Settings"
            />

            <View className="px-4">
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl p-4 gap-4">
                <View>
                  <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-2">
                    Default Size Unit
                  </Text>
                  <IosSegmentedControl
                    options={SIZE_UNIT_OPTIONS}
                    selectedKey={form.dimensionUnit ?? "inch"}
                    onChange={(u) => setForm({ ...form, dimensionUnit: u })}
                  />
                </View>

                <View>
                  <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-1">
                    Size Round-Up Step
                  </Text>
                  <Text className="text-[11px] text-[#8E8E93] mb-2.5">
                    Rounds each side up before converting to ft (e.g. 6&quot; =
                    half-ft, 12&quot; = full-ft)
                  </Text>
                  <View className="flex-row gap-2">
                    {SQUARE_UP_OPTIONS.map((step) => {
                      const active = !customRoundOpen && currentStep === step;
                      const label =
                        step === 0
                          ? "Off"
                          : step === 6
                            ? '6" (0.5ft)'
                            : step === 12
                              ? '12" (1ft)'
                              : `${step}"`;
                      return (
                        <TouchableOpacity
                          key={step}
                          onPress={() => {
                            setCustomRoundOpen(false);
                            setForm({ ...form, squareUpStepInches: step });
                          }}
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
                          className="flex-1 py-2.5 rounded-full items-center"
                        >
                          <Text
                            className={`text-[11px] font-bold ${
                              active ? "text-white" : "text-[#0F172A]"
                            }`}
                          >
                            {label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                    <TouchableOpacity
                      onPress={() => setCustomRoundOpen(true)}
                      style={
                        showCustomRoundInput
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
                      className="flex-1 py-2.5 rounded-full items-center"
                    >
                      <Text
                        className={`text-[11px] font-bold ${
                          showCustomRoundInput ? "text-white" : "text-[#0F172A]"
                        }`}
                      >
                        Custom
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {showCustomRoundInput && (
                    <View className="mt-3">
                      <FormInput
                        label="Custom Round-Up Step (inches)"
                        keyboardType="numeric"
                        placeholder="e.g. 4, 6, 9 or 12"
                        value={currentStep > 0 ? String(currentStep) : ""}
                        onChangeText={(t) =>
                          setForm({
                            ...form,
                            squareUpStepInches: Math.max(
                              0,
                              Math.round(parseFloat(t) || 0),
                            ),
                          })
                        }
                      />
                    </View>
                  )}

                  <View className="bg-[#F1F5F9] rounded-2xl p-3 mt-3 gap-2">
                    <View className="flex-row items-center justify-between gap-2">
                      <Text className="text-[11px] font-semibold text-[#5E6B7A]">
                        Test Size (inches):
                      </Text>
                      <View className="flex-row items-center gap-1.5">
                        <TextInput
                          className="w-12 bg-white rounded-lg px-2 py-1 text-center text-[12px] font-bold text-[#0F172A]"
                          keyboardType="numeric"
                          value={testWidthText}
                          onChangeText={setTestWidthText}
                          placeholder="49"
                        />
                        <Text className="text-[12px] font-bold text-[#5E6B7A]">
                          ×
                        </Text>
                        <TextInput
                          className="w-12 bg-white rounded-lg px-2 py-1 text-center text-[12px] font-bold text-[#0F172A]"
                          keyboardType="numeric"
                          value={testHeightText}
                          onChangeText={setTestHeightText}
                          placeholder="52"
                        />
                      </View>
                    </View>
                    <Text className="text-[12px] font-bold text-[#2b3d4f]">
                      Result: {round2(sampleArea.billableWidthInches / 12)} ft ×{" "}
                      {round2(sampleArea.billableHeightInches / 12)} ft (
                      {sampleArea.billableWidthInches}&quot; ×{" "}
                      {sampleArea.billableHeightInches}&quot;) ={" "}
                      {sampleArea.billableSqft.toFixed(2)} sq.ft
                    </Text>
                  </View>
                </View>

                <View className="flex-row gap-3">
                  <View className="flex-1">
                    <FormInput
                      label="Min Billing Sq.Ft"
                      keyboardType="numeric"
                      value={String(form.minBillableSqft ?? 0)}
                      onChangeText={(t) =>
                        setForm({
                          ...form,
                          minBillableSqft: parseFloat(t) || 0,
                        })
                      }
                    />
                  </View>
                  <View className="flex-1">
                    <FormInput
                      label="Standard Bar (ft)"
                      keyboardType="numeric"
                      value={String(form.defaultStockLengthFt ?? 16)}
                      onChangeText={(t) =>
                        setForm({
                          ...form,
                          defaultStockLengthFt: parseFloat(t) || 16,
                        })
                      }
                    />
                  </View>
                  <View className="flex-1">
                    <FormInput
                      label="Blade Loss (mm)"
                      keyboardType="numeric"
                      value={String(form.sawKerfMm ?? 4)}
                      onChangeText={(t) =>
                        setForm({ ...form, sawKerfMm: parseFloat(t) || 0 })
                      }
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* --- Section 3B: Custom Default Rates (Collapsible) --- */}
            <View className="px-4 pt-5">
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl overflow-hidden">
                <TouchableOpacity
                  onPress={() => setRatesOpen((prev) => !prev)}
                  className="flex-row items-center justify-between p-4"
                >
                  <View className="flex-row items-center gap-3 flex-1 pr-2">
                    <View className="h-9 w-9 rounded-full bg-[#E8EEF3] items-center justify-center">
                      <Ionicons name="pricetag-outline" size={18} color="#2b3d4f" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[15px] font-bold text-[#0F172A]">
                        Custom Default Rates
                      </Text>
                      <Text className="text-[12px] text-[#5E6B7A]">
                        {form.defaultRatePerSqft || rateOverrideCount > 0
                          ? `Default ₹${form.defaultRatePerSqft || 0}/ft • ${rateOverrideCount} type override(s)`
                          : "Optional — tap to prefill ₹/sq.ft rates"}
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name={ratesOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {ratesOpen && (
                  <View
                    style={{
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: "rgba(43, 61, 79, 0.08)",
                    }}
                    className="p-4 gap-3.5"
                  >
                <FormInput
                  label="Global Default Rate (₹ / sq.ft)"
                  keyboardType="numeric"
                  placeholder="0 (leave empty to type every time)"
                  value={
                    form.defaultRatePerSqft && form.defaultRatePerSqft > 0
                      ? String(form.defaultRatePerSqft)
                      : ""
                  }
                  onChangeText={(t) =>
                    setForm({
                      ...form,
                      defaultRatePerSqft: Math.max(0, parseFloat(t) || 0),
                    })
                  }
                />

                <Text className="text-[11px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                  Rate Overrides by Work Type (Optional)
                </Text>
                <View className="gap-2.5">
                  {ITEM_TYPE_VISUAL_OPTIONS.map((opt) => {
                    const currentVal =
                      form.defaultRatesByType?.[opt.value] ?? 0;
                    return (
                      <View
                        key={opt.value}
                        className="flex-row items-center justify-between bg-[#F1F5F9] rounded-2xl px-3.5 py-2"
                      >
                        <Text className="text-[13px] font-semibold text-[#0F172A] flex-1 pr-3">
                          {opt.label}
                        </Text>
                        <TextInput
                          className="w-24 bg-white rounded-xl px-3 py-1.5 text-right text-[14px] font-bold text-[#2b3d4f]"
                          keyboardType="numeric"
                          placeholder="₹/sqft"
                          placeholderTextColor="#94A3B8"
                          value={currentVal > 0 ? String(currentVal) : ""}
                          onChangeText={(t) => {
                            const nextNum = Math.max(0, parseFloat(t) || 0);
                            const nextMap = { ...(form.defaultRatesByType ?? {}) };
                            if (nextNum > 0) {
                              nextMap[opt.value] = nextNum;
                            } else {
                              delete nextMap[opt.value];
                            }
                            setForm({ ...form, defaultRatesByType: nextMap });
                          }}
                        />
                      </View>
                    );
                  })}
                </View>
                  </View>
                )}
              </View>
            </View>

            {/* --- Section 3C: Custom Everything (Collapsible) --- */}
            <View className="px-4 pt-4">
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl overflow-hidden">
                <TouchableOpacity
                  onPress={() => setCustomListsOpen((prev) => !prev)}
                  className="flex-row items-center justify-between p-4"
                >
                  <View className="flex-row items-center gap-3 flex-1 pr-2">
                    <View className="h-9 w-9 rounded-full bg-[#E8EEF3] items-center justify-center">
                      <Ionicons name="options-outline" size={18} color="#2b3d4f" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-[15px] font-bold text-[#0F172A]">
                        Custom Lists &amp; Hardware
                      </Text>
                      <Text className="text-[12px] text-[#5E6B7A]">
                        {customOptionCount > 0
                          ? `${customOptionCount} custom option(s) saved`
                          : "Optional — custom work types, colors, glass & defaults"}
                      </Text>
                    </View>
                  </View>
                  <Ionicons
                    name={customListsOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {customListsOpen && (
                  <View
                    style={{
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: "rgba(43, 61, 79, 0.08)",
                    }}
                    className="p-4 gap-4"
                  >
                <CustomChipManager
                  label="Custom Work Types"
                  placeholder="e.g. Balcony Railing, Pergola"
                  items={presets.itemTypes ?? []}
                  onAdd={(val) =>
                    updateCustomPresetList("itemTypes", [
                      ...(presets.itemTypes ?? []),
                      val,
                    ])
                  }
                  onRemove={(idx) =>
                    updateCustomPresetList(
                      "itemTypes",
                      (presets.itemTypes ?? []).filter((_, i) => i !== idx),
                    )
                  }
                />

                <CustomChipManager
                  label="Custom Colors / Finishes"
                  placeholder="e.g. Bronze, Golden Oak"
                  items={presets.colors ?? []}
                  onAdd={(val) =>
                    updateCustomPresetList("colors", [
                      ...(presets.colors ?? []),
                      val,
                    ])
                  }
                  onRemove={(idx) =>
                    updateCustomPresetList(
                      "colors",
                      (presets.colors ?? []).filter((_, i) => i !== idx),
                    )
                  }
                />

                <CustomChipManager
                  label="Custom Glass Types"
                  placeholder="e.g. 12mm Acoustic Glass"
                  items={presets.glassTypes ?? []}
                  onAdd={(val) =>
                    updateCustomPresetList("glassTypes", [
                      ...(presets.glassTypes ?? []),
                      val,
                    ])
                  }
                  onRemove={(idx) =>
                    updateCustomPresetList(
                      "glassTypes",
                      (presets.glassTypes ?? []).filter((_, i) => i !== idx),
                    )
                  }
                />

                <CustomChipManager
                  label="Custom Pipe / Section Sizes"
                  placeholder="e.g. 75mm Heavy Section"
                  items={presets.pipeDetails ?? []}
                  onAdd={(val) =>
                    updateCustomPresetList("pipeDetails", [
                      ...(presets.pipeDetails ?? []),
                      val,
                    ])
                  }
                  onRemove={(idx) =>
                    updateCustomPresetList(
                      "pipeDetails",
                      (presets.pipeDetails ?? []).filter((_, i) => i !== idx),
                    )
                  }
                />

                <View
                  style={{
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: "rgba(43, 61, 79, 0.1)",
                  }}
                  className="pt-3 gap-3"
                >
                  <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A]">
                    Default Hardware &amp; Seals
                  </Text>

                  <View className="gap-1.5">
                    <Text className="text-[11px] font-semibold text-[#5E6B7A]">
                      Default Roller / Bearing
                    </Text>
                    <View className="flex-row flex-wrap gap-1.5">
                      {BEARING_OPTIONS.map((opt) => {
                        const active =
                          (defaultHw.bearing ?? "Standard Bearing") === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            onPress={() =>
                              updateDefaultHardware({ bearing: opt })
                            }
                            style={{
                              backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                            }}
                            className="px-3 py-1.5 rounded-full"
                          >
                            <Text
                              className={`text-[11px] font-semibold ${
                                active ? "text-white" : "text-[#0F172A]"
                              }`}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View className="gap-1.5">
                    <Text className="text-[11px] font-semibold text-[#5E6B7A]">
                      Default Lock
                    </Text>
                    <View className="flex-row flex-wrap gap-1.5">
                      {LOCK_OPTIONS.map((opt) => {
                        const active = (defaultHw.lock ?? "Star Lock") === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            onPress={() => updateDefaultHardware({ lock: opt })}
                            style={{
                              backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                            }}
                            className="px-3 py-1.5 rounded-full"
                          >
                            <Text
                              className={`text-[11px] font-semibold ${
                                active ? "text-white" : "text-[#0F172A]"
                              }`}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View className="gap-1.5">
                    <Text className="text-[11px] font-semibold text-[#5E6B7A]">
                      Default Gasket
                    </Text>
                    <View className="flex-row flex-wrap gap-1.5">
                      {GASKET_OPTIONS.map((opt: GasketType) => {
                        const active = (defaultHw.gasket ?? "EPDM") === opt;
                        return (
                          <TouchableOpacity
                            key={opt}
                            onPress={() =>
                              updateDefaultHardware({ gasket: opt })
                            }
                            style={{
                              backgroundColor: active ? "#2b3d4f" : "#F1F5F9",
                            }}
                            className="px-3 py-1.5 rounded-full"
                          >
                            <Text
                              className={`text-[11px] font-semibold ${
                                active ? "text-white" : "text-[#0F172A]"
                              }`}
                            >
                              {opt}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View className="flex-row items-center justify-between pt-1">
                    <Text className="text-[13px] font-semibold text-[#0F172A]">
                      Wool Pile Default
                    </Text>
                    <Switch
                      value={defaultHw.woolPile ?? true}
                      onValueChange={(val) =>
                        updateDefaultHardware({ woolPile: val })
                      }
                      trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                      thumbColor="#FFFFFF"
                    />
                  </View>

                  <FormInput
                    label="Default Screws per Unit"
                    keyboardType="numeric"
                    value={String(defaultHw.screwCount ?? 0)}
                    onChangeText={(t) =>
                      updateDefaultHardware({
                        screwCount: Math.max(0, Math.floor(parseFloat(t) || 0)),
                      })
                    }
                  />
                </View>
                  </View>
                )}
              </View>
            </View>

            {/* --- Section 4: Phone Backup & Restore --- */}
            <SectionTitle
              icon="cloud-outline"
              title="Phone Backup & Restore"
            />

            <View className="px-4">
              <View style={IOS_GLASS_SURFACE} className="rounded-3xl p-4 gap-3">
                <Text className="text-[13px] text-[#5E6B7A]">
                  Save all customers, quotes, bills, payments, stock, and custom
                  items to a file on your phone, or restore from a saved backup.
                </Text>
                <View className="flex-row gap-2.5">
                  <View className="flex-1">
                    <IosPrimaryButton
                      title={backingUp ? "Exporting..." : "Export Backup"}
                      icon="cloud-upload-outline"
                      onPress={handleExportBackup}
                      disabled={backingUp}
                      loading={backingUp}
                      variant="primary"
                      compact
                    />
                  </View>
                  <View className="flex-1">
                    <IosPrimaryButton
                      title={restoring ? "Restoring..." : "Restore Backup"}
                      icon="cloud-download-outline"
                      onPress={handleRestoreBackup}
                      disabled={restoring}
                      loading={restoring}
                      variant="secondary"
                      compact
                    />
                  </View>
                </View>
              </View>
            </View>

            {/* --- Section 5: Security & App Preferences --- */}
            <View className="px-4 pt-5">
              <IosGroupedSection header="Security & App Preferences">
                <IosListRow
                  title="Fingerprint / PIN Lock"
                  subtitle="Ask for unlock when opening app"
                  icon="finger-print-outline"
                  iconBg="#2b3d4f"
                  rightElement={
                    <Switch
                      value={Boolean(form.appLockEnabled)}
                      onValueChange={(val) =>
                        setForm({ ...form, appLockEnabled: val })
                      }
                      trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                      thumbColor="#FFFFFF"
                    />
                  }
                />
                <IosListRow
                  title="Dark Mode"
                  icon="moon-outline"
                  iconBg="#3A506B"
                  showDivider={false}
                  rightElement={
                    <Switch
                      value={form.darkMode}
                      onValueChange={(val) =>
                        setForm({ ...form, darkMode: val })
                      }
                      trackColor={{ false: "#E2E8F0", true: "#34C759" }}
                      thumbColor="#FFFFFF"
                    />
                  }
                />
              </IosGroupedSection>
            </View>

            {/* Save Changes inside scroll so floating tab bar never covers it */}
            <View className="px-4 pt-5">
              <IosPrimaryButton
                title="Save Changes"
                icon="checkmark-circle-outline"
                onPress={handleSave}
                loading={saving}
                variant="primary"
              />
            </View>

            {/* Version Info */}
            <View className="py-6 items-center">
              <Text className="text-[#5E6B7A] text-[12px] font-medium">
                AluMetric • Offline Edition
              </Text>
              <Text className="text-[#8E8E93] text-[10px] mt-1 uppercase tracking-tighter">
                v1.0.0 • Local SQLite Storage
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
