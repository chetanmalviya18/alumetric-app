import { FormInput } from "@/core/components/FormInput";
import { IosPrimaryButton } from "@/core/components/ios";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import { AppError } from "@/core/domain";
import {
  IOS_AMBIENT_GRADIENT,
  IOS_GLASS_DOCK,
  IOS_GLASS_SURFACE,
} from "@/core/theme/colors";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

export default function CreateClientScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    phoneNo?: string;
    gstin?: string;
  }>({});
  const [form, setForm] = useState({
    name: "",
    phone: "",
    gstin: "",
  });

  const handleSave = async () => {
    setFieldErrors({});
    setLoading(true);
    try {
      const trimmedPhone = form.phone.trim();
      await getContainer().clientService.create({
        fullName: form.name,
        phoneNo: trimmedPhone ? `+91 ${trimmedPhone}` : null,
        gstin: form.gstin.trim() || null,
      });

      Alert.alert("Success", "Client added successfully!", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      if (error instanceof AppError) {
        if (
          error.field === "fullName" ||
          error.field === "phoneNo" ||
          error.field === "gstin"
        ) {
          setFieldErrors({ [error.field]: error.message });
        }
        Alert.alert("Validation Error", error.message);
      } else {
        console.error(error);
        Alert.alert("Error", "Failed to create client locally.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={IOS_AMBIENT_GRADIENT} style={{ flex: 1 }}>
      <SafeAreaView className="flex-1" edges={["top"]}>
        <ScreenHeader title="Add Customer" />

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          className="flex-1"
        >
          <ScrollView
            className="flex-1 px-4 pt-3"
            contentContainerStyle={{ paddingBottom: 140 }}
            keyboardShouldPersistTaps="handled"
          >
            <View
              style={IOS_GLASS_SURFACE}
              className="rounded-3xl p-4"
            >
              <Text className="text-[12px] font-semibold uppercase tracking-wide text-[#5E6B7A] mb-4">
                Customer Details
              </Text>

            <FormInput
              label="Customer Name"
              placeholder="e.g. Rajesh Kumar"
              value={form.name}
              error={fieldErrors.fullName}
              onChangeText={(t) => {
                setForm({ ...form, name: t });
                if (fieldErrors.fullName) {
                  setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                }
              }}
            />

            <FormInput
              label="Phone Number"
              placeholder="00000 00000"
              isOptional
              keyboardType="number-pad"
              maxLength={10}
              prefix="+91"
              value={form.phone}
              error={fieldErrors.phoneNo}
              onChangeText={(t) => {
                setForm({ ...form, phone: t.replace(/\D/g, "") });
                if (fieldErrors.phoneNo) {
                  setFieldErrors((prev) => ({ ...prev, phoneNo: undefined }));
                }
              }}
            />

            <View
              style={{
                height: StyleSheet.hairlineWidth,
                backgroundColor: "rgba(43, 61, 79, 0.08)",
              }}
              className="my-4"
            />

            <FormInput
              label="GSTIN"
              placeholder="22AAAAA0000A1Z5"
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

        {/* Floating Glass Footer Dock */}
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
            },
          ]}
        >
          <IosPrimaryButton
            title="Save Customer"
            icon="person-add-outline"
            onPress={handleSave}
            loading={loading}
            variant="primary"
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
