import { FormInput } from "@/core/components/FormInput";
import { PrimaryButton } from "@/core/components/PrimaryButton";
import ScreenHeader from "@/core/components/ScreenHeader";
import { getContainer } from "@/core/container";
import { AppError } from "@/core/domain";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CreateClientScreen() {
  const router = useRouter();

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
    <SafeAreaView className="flex-1 bg-white" edges={["top"]}>
      <ScreenHeader title="Add Client" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          className="flex-1 px-6 pt-6"
          contentContainerStyle={{ paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Identity Section */}
          <Text className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
            Client Identity
          </Text>

          <FormInput
            label="Client Name"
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

          <View className="h-px bg-slate-100 my-6" />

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
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Footer Button */}
      <View className="p-6 border-t border-slate-50 bg-white shadow-lg shadow-slate-100">
        <PrimaryButton
          title="Save Client"
          icon="person-add"
          onPress={handleSave}
          isLoading={loading}
        />
      </View>
    </SafeAreaView>
  );
}
