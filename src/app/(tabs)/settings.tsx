import { FormInput } from "@/core/components/FormInput";
import { FormTextArea } from "@/core/components/FormTextArea";
import { PrimaryButton } from "@/core/components/PrimaryButton";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import { AppError, BusinessSettings } from "@/core/domain";
import { MaterialIcons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const SectionTitle = ({
  icon,
  title,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
}) => (
  <View className="flex-row items-center px-4 pt-6 pb-2 gap-2">
    <MaterialIcons name={icon} size={16} color="#94a3b8" />
    <Text className="text-slate-500 text-xs font-bold tracking-widest uppercase">
      {title}
    </Text>
  </View>
);

export default function BusinessSettingsScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof BusinessSettings, string>>
  >({});
  const [form, setForm] = useState<BusinessSettings>({
    businessName: "",
    address: "",
    phone: "",
    email: "",
    gstin: "",
    invoicePrefix: "INV-",
    currency: "INR",
    bankDetails: "",
    darkMode: false,
  });

  useEffect(() => {
    let active = true;

    getContainer()
      .settingsService.getSettings()
      .then((data) => {
        if (active) {
          setForm(data);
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
      setForm(saved);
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

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2b3d4f" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScreenHeader title="Business Settings" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 100 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* --- Section 1: Business Information --- */}
          <SectionTitle icon="business" title="Business Information" />

          <View className="px-6 py-2">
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

          {/* --- Section 2: Invoicing Preferences --- */}
          <SectionTitle icon="receipt-long" title="Invoicing Preferences" />

          <View className="px-6 py-2">
            <View className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
              {/* Row 1: Prefix */}
              <View className="flex-row items-center justify-between p-4 border-b border-slate-200">
                <View className="flex-1 mr-3">
                  <Text className="text-slate-900 font-semibold text-base">
                    Invoice Prefix
                  </Text>
                  <Text className="text-slate-400 text-xs">
                    Used for all new invoices
                  </Text>
                  {fieldErrors.invoicePrefix && (
                    <Text className="text-red-500 text-xs mt-1">
                      {fieldErrors.invoicePrefix}
                    </Text>
                  )}
                </View>
                <FormInput
                  label=""
                  className="w-28 text-right font-bold text-lg text-primary bg-transparent border-0 h-auto p-0"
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

              {/* Row 2: Currency (Locked) */}
              <View className="flex-row items-center justify-between p-4 bg-white/50">
                <Text className="text-slate-900 font-semibold text-base">
                  Default Currency
                </Text>
                <View className="flex-row items-center gap-2">
                  <Text className="text-slate-500 font-bold">INR (₹)</Text>
                  <MaterialIcons name="lock" size={14} color="#94a3b8" />
                </View>
              </View>
            </View>
          </View>

          {/* --- Section 3: App Preferences --- */}
          <SectionTitle icon="settings" title="App Preferences" />

          <View className="px-6 py-2">
            <View className="flex-row items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl">
              <View className="flex-row items-center gap-3">
                <MaterialIcons name="dark-mode" size={24} color="#475569" />
                <Text className="text-slate-900 font-semibold text-base">
                  Dark Mode
                </Text>
              </View>
              <Switch
                value={form.darkMode}
                onValueChange={(val) => setForm({ ...form, darkMode: val })}
                trackColor={{ false: "#cbd5e1", true: "#2b3d4f" }}
                thumbColor="white"
              />
            </View>
          </View>

          {/* Version Info */}
          <View className="py-8 items-center">
            <Text className="text-slate-400 text-xs font-medium">
              AluMetric • Offline Edition
            </Text>
            <Text className="text-slate-300 text-[10px] mt-1 uppercase tracking-tighter">
              v1.0.0 • Local SQLite Storage
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* --- Footer Action --- */}
      <View className="p-4 bg-white border-t border-slate-100">
        <PrimaryButton
          title="Save Changes"
          icon="save"
          onPress={handleSave}
          isLoading={saving}
        />
      </View>
    </SafeAreaView>
  );
}
