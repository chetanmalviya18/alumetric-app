import { FormInput } from "@/components/ui/FormInput";
import { FormTextArea } from "@/components/ui/FormTextArea";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { BusinessSettings, SettingsService } from "@/services/settingService";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

export default function BusinessSettingsScreen() {
  const router = useRouter();

  // State
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<BusinessSettings>({
    businessName: "",
    address: "",
    gstin: "",
    invoicePrefix: "INV-",
    currency: "INR",
    darkMode: false,
  });

  // 1. Load Data on Mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await SettingsService.getSettings();
      setForm(data);
    } catch (e) {
      Alert.alert("Error", "Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  // 2. Save Handler
  const handleSave = async () => {
    setSaving(true);
    try {
      await SettingsService.saveSettings(form);
      Alert.alert("Success", "Settings saved successfully!");
    } catch (e) {
      Alert.alert("Error", "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  // Helper Component: Section Title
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
        >
          {/* --- Section 1: Business Information --- */}
          <SectionTitle icon="business" title="Business Information" />

          <View className="px-6 py-2">
            <FormInput
              label="Business Name"
              placeholder="e.g. Apex Aluminium"
              value={form.businessName}
              onChangeText={(t) => setForm({ ...form, businessName: t })}
            />

            <FormTextArea
              label="Office/Workshop Address"
              placeholder="Enter full address..."
              value={form.address}
              onChangeText={(t) => setForm({ ...form, address: t })}
            />

            <FormInput
              label="GSTIN"
              placeholder="00AAAAA0000A1Z5"
              autoCapitalize="characters"
              value={form.gstin}
              onChangeText={(t) => setForm({ ...form, gstin: t })}
            />
          </View>

          {/* --- Section 2: Invoicing Preferences --- */}
          <SectionTitle icon="receipt-long" title="Invoicing Preferences" />

          <View className="px-6 py-2">
            <View className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
              {/* Row 1: Prefix */}
              <View className="flex-row items-center justify-between p-4 border-b border-slate-200">
                <View>
                  <Text className="text-slate-900 font-semibold text-base">
                    Invoice Prefix
                  </Text>
                  <Text className="text-slate-400 text-xs">
                    Used for all new invoices
                  </Text>
                </View>
                <FormInput
                  label=""
                  className="w-24 text-right font-bold text-lg text-primary bg-transparent border-0 h-auto p-0"
                  value={form.invoicePrefix}
                  onChangeText={(t) => setForm({ ...form, invoicePrefix: t })}
                  maxLength={5}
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
              Aluminium Invoice Pro
            </Text>
            <Text className="text-slate-300 text-[10px] mt-1 uppercase tracking-tighter">
              v1.0.4 • Build 2023.10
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
